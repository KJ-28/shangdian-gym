const equipmentsData = require('../../data/equipments.js');
const { buildDetailView, findEquipmentById } = require('../../utils/detail.js');
const favorites = require('../../utils/favorites.js');
const { toggleFavoriteWithFeedback } = require('../../utils/feedback.js');
const { syncOnShow } = require('../../utils/favorites-sync.js');
const { pushFavorites } = require('../../utils/favorites-cloud.js');

Page({
  data: {
    detail: null,
    isFav: false,
    heroError: false,
    muscleMapError: false,
    stepErrors: {}
  },

  onLoad(options) {
    const id = (options && options.id) || '';
    const equipment = findEquipmentById(equipmentsData.equipments, id);
    const detail = buildDetailView(equipment);

    // 标题由自定义导航栏根据 detail.name 渲染
    this.setData({
      detail,
      isFav: detail.found ? favorites.isFavorite(wx, detail.id) : false
    });
  },

  onShow() {
    // 云同步收藏：延后触发，先保证页面进入流畅，再静默合并
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      syncOnShow(wx, (ids) => {
        const { detail } = this.data;
        if (detail && detail.found) {
          this.setData({ isFav: ids.indexOf(detail.id) !== -1 });
        }
      });
      this._syncTimer = null;
    }, 300);
  },

  onUnload() {
    if (this._favTimer) clearTimeout(this._favTimer);
    if (this._syncTimer) clearTimeout(this._syncTimer);
  },

  onHeroError() {
    this.setData({ heroError: true });
  },

  onMuscleMapError() {
    this.setData({ muscleMapError: true });
  },

  onStepImgError(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({ [`stepErrors[${index}]`]: true });
  },

  onToggleFav() {
    if (this._favBusy) return;              // 防连点
    const { detail } = this.data;
    if (!detail || !detail.found) return;
    this._favBusy = true;
    const isFav = toggleFavoriteWithFeedback(wx, detail.id);
    this.setData({ isFav });
    pushFavorites(wx);  // 静默推送到云端，失败不影响本地
    this._favTimer = setTimeout(() => { this._favBusy = false; }, 300);
  },

  onBack() {
    const pages = getCurrentPages();
    if (pages.length > 1) {
      wx.navigateBack();
    } else {
      wx.switchTab({ url: '/pages/equipment/equipment' });
    }
  }
});
