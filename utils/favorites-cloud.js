/**
 * 收藏云同步：每个收藏项是一次独立操作（set favorite=true/false），
 * 不再用整表 replace。请求按队列串行，响应以 opId 精确确认。
 */
const favorites = require('./favorites.js');

const FUNCTION_NAME = 'favorites';
const MAX_SYNC_STEPS = favorites.MAX_IDS * 2;

// 单 JS 运行时内的全局串行队列：所有页面共用，避免 onShow 与点击推送交错。
let syncTail = Promise.resolve();

function canSync(wxObj) {
  return !!(wxObj && wxObj.cloud && typeof wxObj.cloud.callFunction === 'function');
}

/**
 * 调用云函数，始终收敛为 {ok, ids?, reason?}，不向外 reject。
 * action=get 必须返回 ids；action=set 只要求 ok:true。
 */
function callCloud(wxObj, action, payload) {
  if (!canSync(wxObj)) {
    return Promise.resolve({ ok: false, reason: 'no_cloud' });
  }
  const data = Object.assign({ action }, payload || {});
  try {
    return new Promise((resolve) => {
      wxObj.cloud.callFunction({
        name: FUNCTION_NAME,
        data,
        success(res) {
          const result = res && res.result;
          const hasIds = action !== 'get' || (result && Array.isArray(result.ids));
          if (result && result.ok === true && hasIds) {
            resolve({ ok: true, ids: Array.isArray(result.ids) ? result.ids : undefined });
          } else {
            resolve({ ok: false, reason: (result && result.reason) || 'bad_result' });
          }
        },
        fail(err) {
          resolve({ ok: false, reason: (err && err.errMsg) || 'call_fail' });
        }
      });
    });
  } catch (e) {
    return Promise.resolve({ ok: false, reason: 'exception' });
  }
}

function failed(wxObj, reason) {
  return { ok: false, ids: favorites.getFavorites(wxObj), changed: false, reason };
}

/**
 * 单次同步：迁移旧本地数据 → 先拉取云端并叠加未确认操作 → 串行清空待同步队列。
 * 先拉后推可让旧版 ids[] 文档先完成迁移，也避免在途响应回滚新的本地操作。
 */
async function syncOnce(wxObj) {
  const migrated = favorites.ensureMigrated(wxObj);
  if (!migrated.ok) return failed(wxObj, migrated.reason);

  const pulled = await callCloud(wxObj, 'get', {});
  if (!pulled.ok) return failed(wxObj, pulled.reason);
  const applied = favorites.applyRemoteIds(wxObj, pulled.ids);
  if (!applied.ok) return failed(wxObj, applied.reason);

  for (let step = 0; step < MAX_SYNC_STEPS; step += 1) {
    const read = favorites.readState(wxObj);
    if (!read.ok) return failed(wxObj, read.reason);
    const op = read.state.pending[0];
    if (!op) break;

    const pushed = await callCloud(wxObj, 'set', { id: op.id, favorite: op.favorite });
    if (!pushed.ok) return failed(wxObj, pushed.reason);

    const acked = favorites.acknowledgeOp(wxObj, op.opId);
    if (!acked.ok) return failed(wxObj, acked.reason);
    if (step === MAX_SYNC_STEPS - 1) return failed(wxObj, 'queue_not_drained');
  }

  const finalState = favorites.readState(wxObj);
  if (!finalState.ok) return failed(wxObj, finalState.reason);
  return {
    ok: true,
    ids: finalState.state.ids,
    changed: applied.changed,
    reason: ''
  };
}

function runExclusive(task) {
  const run = syncTail.then(task, task);
  syncTail = run.then(() => undefined, () => undefined);
  return run;
}

/**
 * 入队同步。即使上一次还没返回，本次调用也会排在后面执行，
 * 因而能读到上一次执行期间新增的待同步操作。
 */
function syncFavorites(wxObj) {
  return runExclusive(() => syncOnce(wxObj)).catch(() => failed(wxObj, 'unexpected_error'));
}

/** 收藏变更后立即请求一次同步；操作本身已在 toggleFavorite 时持久化排队。 */
function pushFavorites(wxObj) {
  return syncFavorites(wxObj);
}

module.exports = {
  FUNCTION_NAME,
  canSync,
  callCloud,
  syncFavorites,
  pushFavorites
};
