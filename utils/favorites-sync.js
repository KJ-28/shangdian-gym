/**
 * 页面级收藏云同步：onShow 时调用，静默合并云端收藏并回调刷新界面。
 * 无云能力 / 同步失败时不抛错、不提示，本地收藏照常可用。
 */
const favoritesCloud = require('./favorites-cloud.js');

/**
 * @param {Object} wxObj wx 对象
 * @param {Function} onMerged 合并完成后的回调（无论成功与否都调用，参数为最新本地 ids）
 * @returns {Promise<Array>} 最新本地收藏 ids
 */
function syncOnShow(wxObj, onMerged) {
  const apply = (ids) => {
    if (typeof onMerged === 'function') onMerged(ids);
    return ids;
  };
  return favoritesCloud.syncFavorites(wxObj).then(
    (res) => apply(res.ids),
    () => apply(require('./favorites.js').getFavorites(wxObj))
  );
}

module.exports = { syncOnShow };
