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
 * 收藏切换并给出即时反馈。
 * 本地未写成功时不点亮星标、不提示成功。
 * @returns {{ok:boolean, isFav:boolean, reason?:string}}
 */
function toggleFavoriteWithFeedback(storage, id) {
  const favorites = require('./favorites.js');
  const result = favorites.toggleFavorite(storage, id);
  if (!result.ok) {
    toast('收藏保存失败');
    return result;
  }
  haptic('light');
  toast(result.isFav ? '已收藏' : '已取消收藏');
  return result;
}

module.exports = { haptic, toast, toggleFavoriteWithFeedback };
