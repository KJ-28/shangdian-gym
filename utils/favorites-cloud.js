/**
 * 收藏云同步（无登录界面，openid 由云函数上下文提供）
 *
 * 设计原则：
 * 1. 本地缓存是主数据源 —— 点击收藏立即生效，离线也能用；
 * 2. 首次同步 sync = 并集（迁移旧设备收藏），之后 replace = 以本地为准
 *    （否则取消收藏会被云端旧数据合并回来，导致取消失效）；
 * 3. 云失败不影响本地使用，全程静默无提示；
 * 4. 纯逻辑与 wx 调用分离，便于测试。
 */
const favorites = require('./favorites.js');

const FUNCTION_NAME = 'favorites';

/** 是否具备云同步条件 */
function canSync(wxObj) {
  return !!(wxObj && wxObj.cloud && typeof wxObj.cloud.callFunction === 'function');
}

/**
 * 调用收藏云函数，永不 reject
 * @returns {Promise<{ok:boolean, ids?:Array, reason?:string}>}
 */
function callCloud(wxObj, action, ids) {
  if (!canSync(wxObj)) {
    return Promise.resolve({ ok: false, reason: 'no_cloud' });
  }
  const data = { action };
  if (action === 'sync' || action === 'replace') data.ids = ids || [];
  try {
    return new Promise((resolve) => {
      wxObj.cloud.callFunction({
        name: FUNCTION_NAME,
        data,
        success(res) {
          const result = res && res.result;
          if (result && result.ok && Array.isArray(result.ids)) {
            resolve({ ok: true, ids: result.ids });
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

/** 首次同步用并集，之后用本地覆盖云端 */
function actionFor(storage) {
  return favorites.isSynced(storage) ? 'replace' : 'sync';
}

/**
 * 页面 onShow 同步：首次并集迁移，之后本地覆盖云端；结果写回本地
 * @returns {Promise<{ok:boolean, ids:Array, changed:boolean}>}
 */
function syncFavorites(wxObj) {
  const local = favorites.getFavorites(wxObj);
  const action = actionFor(wxObj);
  return callCloud(wxObj, action, local).then((res) => {
    if (!res.ok) {
      return { ok: false, ids: local, changed: false };
    }
    // replace 时云端返回的就是本地列表；sync 时返回并集
    const merged = favorites.mergeIds(local, action === 'sync' ? res.ids : []);
    const changed = merged.length !== local.length ||
      merged.some((id, i) => id !== local[i]);
    if (changed) favorites.setFavorites(wxObj, merged);
    favorites.markSynced(wxObj);
    return { ok: true, ids: merged, changed };
  });
}

/**
 * 收藏变更后主动推送本地列表到云端（覆盖）
 * 未首次同步时先标记已同步，避免后续又做并集合并
 * @returns {Promise<{ok:boolean}>}
 */
function pushFavorites(wxObj) {
  const local = favorites.getFavorites(wxObj);
  return callCloud(wxObj, 'replace', local).then((res) => {
    if (res.ok) favorites.markSynced(wxObj);
    return { ok: res.ok };
  });
}

module.exports = {
  FUNCTION_NAME,
  canSync,
  callCloud,
  actionFor,
  syncFavorites,
  pushFavorites
};
