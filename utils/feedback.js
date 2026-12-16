/**
 * 交互反馈工具：轻触觉与轻提示（统一入口，便于各页面复用与测试）
 */
function haptic(type) {
  if (typeof wx === 'undefined' || typeof wx.vibrateShort !== 'function') {
    return false;
  }
  try {
    wx.vibrateShort({ type: type || 'light' });
    return true;
  } catch (e) {
    return false;
  }
}

function toast(title) {
  if (typeof wx === 'undefined' || typeof wx.showToast !== 'function') {
    return false;
  }
  try {
    wx.showToast({ title, icon: 'none', duration: 1200 });
    return true;
  } catch (e) {
    return false;
  }
}

/**
 * 收藏切换并给出即时反馈
 * @returns {boolean} 切换后的收藏状态
 */
function toggleFavoriteWithFeedback(storage, id) {
  const favorites = require('./favorites.js');
  const isFav = favorites.toggleFavorite(storage, id);
  haptic('light');
  toast(isFav ? '已收藏' : '已取消收藏');
  return isFav;
}

module.exports = { haptic, toast, toggleFavoriteWithFeedback };
