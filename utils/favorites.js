/**
 * 本地收藏与待同步队列。
 *
 * 存储结构（KEY）：
 *   { version: 2, ids: string[], pending: [{ opId, id, favorite }], migrated: boolean }
 *
 * 旧版本把 KEY 直接存成 string[]，读取时会自动兼容并标记为待迁移。
 * 每次切换只写一次 KEY，避免“收藏已写入、待同步队列没写入”的半成功状态。
 */
const KEY = 'shangdian_gym_favorites';
const STATE_VERSION = 2;
const MAX_IDS = 500;
const MAX_OP_ID_LENGTH = 96;

let opCounter = 0;

function makeOpId() {
  opCounter = (opCounter + 1) % 1000000;
  return `op-${Date.now().toString(36)}-${opCounter.toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

/**
 * 并集合并：换设备时保留所有收藏，避免新旧设备互相覆盖。
 * 过滤空值、非字符串与重复项，并限制上限。
 */
function mergeIds(local, remote) {
  const out = [];
  const seen = Object.create(null);
  for (const id of (local || []).concat(remote || [])) {
    if (typeof id !== 'string' || !id || seen[id]) continue;
    seen[id] = true;
    out.push(id);
    if (out.length >= MAX_IDS) break;
  }
  return out;
}

function normalizePending(raw) {
  const out = [];
  const seen = Object.create(null);
  if (!Array.isArray(raw)) return out;
  for (const op of raw) {
    if (!op || typeof op !== 'object') continue;
    if (typeof op.opId !== 'string' || !op.opId || op.opId.length > MAX_OP_ID_LENGTH) continue;
    if (typeof op.id !== 'string' || !op.id) continue;
    if (typeof op.favorite !== 'boolean') continue;
    if (seen[op.opId]) continue;
    seen[op.opId] = true;
    out.push({ opId: op.opId, id: op.id, favorite: op.favorite });
    if (out.length >= MAX_IDS) break;
  }
  return out;
}

function emptyState() {
  return { version: STATE_VERSION, ids: [], pending: [], migrated: false };
}

/**
 * 严格读取状态：区分“确实为空”与“存储损坏/读取异常”。
 * 后者绝不能被当成空收藏去覆盖云端。
 */
function readState(storage) {
  try {
    const raw = storage.getStorageSync(KEY);
    if (raw === '' || raw === undefined || raw === null) {
      return { ok: true, legacy: false, state: emptyState() };
    }
    if (Array.isArray(raw)) {
      return {
        ok: true,
        legacy: true,
        state: { version: STATE_VERSION, ids: mergeIds(raw, []), pending: [], migrated: false }
      };
    }
    if (raw && typeof raw === 'object' && raw.version === STATE_VERSION && Array.isArray(raw.ids)) {
      return {
        ok: true,
        legacy: false,
        state: {
          version: STATE_VERSION,
          ids: mergeIds(raw.ids, []),
          pending: normalizePending(raw.pending),
          migrated: raw.migrated === true
        }
      };
    }
    return { ok: false, reason: 'storage_corrupt', state: emptyState() };
  } catch (e) {
    return { ok: false, reason: 'storage_read_failed', state: emptyState() };
  }
}

function saveState(storage, state) {
  const clean = {
    version: STATE_VERSION,
    ids: mergeIds(state.ids || [], []),
    pending: normalizePending(state.pending),
    migrated: state.migrated === true
  };
  try {
    storage.setStorageSync(KEY, clean);
    return true;
  } catch (e) {
    return false;
  }
}

/** UI 读取入口：存储异常时按空收藏展示，不抛错。 */
function getFavorites(storage) {
  const read = readState(storage);
  return read.ok ? read.state.ids : [];
}

function getPending(storage) {
  const read = readState(storage);
  return read.ok ? read.state.pending : [];
}

function isFavorite(storage, id) {
  return getFavorites(storage).indexOf(id) !== -1;
}

/**
 * 切换收藏。只有本地状态与待同步操作一起写入成功时才返回 ok:true。
 * @returns {{ok:boolean, isFav:boolean, reason?:string}}
 */
function toggleFavorite(storage, id) {
  if (typeof id !== 'string' || !id) {
    return { ok: false, isFav: false, reason: 'invalid_id' };
  }
  const read = readState(storage);
  if (!read.ok) {
    return { ok: false, isFav: false, reason: read.reason };
  }
  const state = read.state;
  const idx = state.ids.indexOf(id);
  const wasFav = idx !== -1;
  if (!wasFav && state.ids.length >= MAX_IDS) {
    return { ok: false, isFav: false, reason: 'favorites_full' };
  }
  const ids = state.ids.slice();
  if (wasFav) ids.splice(idx, 1);
  else ids.push(id);
  const isFav = !wasFav;

  // 同一器械尚未发送的旧操作会被最新状态取代；在途操作由 opId 精确确认。
  const pending = state.pending.filter((op) => op.id !== id);
  pending.push({ opId: makeOpId(), id, favorite: isFav });

  const ok = saveState(storage, { version: STATE_VERSION, ids, pending, migrated: state.migrated });
  if (!ok) {
    return { ok: false, isFav: wasFav, reason: 'storage_write_failed' };
  }
  return { ok: true, isFav };
}

/**
 * 首次升级到 v2 时，把旧版本地收藏排入“新增”队列，保证不丢旧数据。
 * 写入失败时不改动内存状态，下次同步会重试。
 */
function ensureMigrated(storage) {
  const read = readState(storage);
  if (!read.ok) return { ok: false, reason: read.reason, state: read.state };
  if (read.state.migrated) return { ok: true, state: read.state };

  const pending = read.state.pending.slice();
  for (const id of read.state.ids) {
    if (!pending.some((op) => op.id === id)) {
      pending.push({ opId: `migrate-${id}`, id, favorite: true });
      if (pending.length >= MAX_IDS) break;
    }
  }
  const next = {
    version: STATE_VERSION,
    ids: read.state.ids,
    pending,
    migrated: true
  };
  if (!saveState(storage, next)) {
    return { ok: false, reason: 'storage_write_failed', state: read.state };
  }
  return { ok: true, state: next };
}

/** 服务端确认某个操作已生效后，只移除这个 opId。 */
function acknowledgeOp(storage, opId) {
  const read = readState(storage);
  if (!read.ok) return { ok: false, reason: read.reason, state: read.state };
  const pending = read.state.pending.filter((op) => op.opId !== opId);
  if (pending.length === read.state.pending.length) {
    return { ok: true, state: read.state };
  }
  const next = Object.assign({}, read.state, { pending });
  if (!saveState(storage, next)) {
    return { ok: false, reason: 'storage_write_failed', state: read.state };
  }
  return { ok: true, state: next };
}

/**
 * 应用云端快照：先以服务端为准，再叠加本地尚未确认的操作。
 * 这样网络响应再晚，也不会回滚用户刚刚完成的收藏/取消收藏。
 */
function applyRemoteIds(storage, remoteIds) {
  const read = readState(storage);
  if (!read.ok) return { ok: false, changed: false, ids: [], reason: read.reason };
  let ids = mergeIds(remoteIds, []);
  for (const op of read.state.pending) {
    if (op.favorite) {
      if (ids.indexOf(op.id) === -1) ids.push(op.id);
    } else {
      ids = ids.filter((id) => id !== op.id);
    }
  }
  ids = mergeIds(ids, []);
  const changed = ids.length !== read.state.ids.length ||
    ids.some((id, i) => id !== read.state.ids[i]);
  if (!changed) return { ok: true, changed: false, ids };

  const next = Object.assign({}, read.state, { ids });
  if (!saveState(storage, next)) {
    return { ok: false, changed: false, ids: read.state.ids, reason: 'storage_write_failed' };
  }
  return { ok: true, changed: true, ids };
}

/** 兼容旧调用：写入完整收藏列表，同时保留待同步队列与迁移标记。 */
function setFavorites(storage, ids) {
  const read = readState(storage);
  if (!read.ok) return false;
  return saveState(storage, Object.assign({}, read.state, { ids: mergeIds(ids, []) }));
}

module.exports = {
  KEY,
  MAX_IDS,
  mergeIds,
  readState,
  getFavorites,
  getPending,
  isFavorite,
  toggleFavorite,
  ensureMigrated,
  acknowledgeOp,
  applyRemoteIds,
  setFavorites
};
