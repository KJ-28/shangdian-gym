/**
 * 本地收藏（微信本地缓存），抽成纯接口便于测试与替换存储实现
 */
const KEY = 'shangdian_gym_favorites';
const SYNCED_KEY = 'shangdian_gym_favorites_synced';

function getFavorites(storage) {
  try {
    const raw = storage.getStorageSync(KEY);
    return Array.isArray(raw) ? raw : [];
  } catch (e) {
    return [];
  }
}

function isFavorite(storage, id) {
  return getFavorites(storage).indexOf(id) !== -1;
}

/**
 * 切换收藏状态
 * @returns {boolean} 切换后的状态（true=已收藏）
 */
function toggleFavorite(storage, id) {
  const list = getFavorites(storage);
  const idx = list.indexOf(id);
  if (idx === -1) {
    list.push(id);
  } else {
    list.splice(idx, 1);
  }
  try {
    storage.setStorageSync(KEY, list);
  } catch (e) {
    // 存储失败时不阻断界面操作
  }
  return idx === -1;
}

/**
 * 是否已完成首次云同步（首次做并集迁移，之后以本地为准）
 */
function isSynced(storage) {
  try {
    return storage.getStorageSync(SYNCED_KEY) === true;
  } catch (e) {
    return false;
  }
}

function markSynced(storage) {
  try {
    storage.setStorageSync(SYNCED_KEY, true);
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 写入完整收藏列表（云同步合并后写回本地）
 */
function setFavorites(storage, ids) {
  try {
    storage.setStorageSync(KEY, Array.isArray(ids) ? ids : []);
    return true;
  } catch (e) {
    return false;
  }
}

const MAX_IDS = 500;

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

module.exports = { KEY, SYNCED_KEY, MAX_IDS, getFavorites, isSynced, markSynced, setFavorites, isFavorite, toggleFavorite, mergeIds };

