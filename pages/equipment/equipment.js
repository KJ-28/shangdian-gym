const equipmentsData = require('../../data/equipments.js');
const { queryEquipments, popularEquipments } = require('../../utils/search.js');
const favorites = require('../../utils/favorites.js');
const { toggleFavoriteWithFeedback } = require('../../utils/feedback.js');
const { syncOnShow } = require('../../utils/favorites-sync.js');
const { pushFavorites } = require('../../utils/favorites-cloud.js');
const { toEquipmentItem } = require('../../utils/list-item.js');

Page({
  data: {
    keyword: '',
    bodyParts: [],
    types: [],
    activeBodyPart: 'all',
    activeType: 'all',
    popular: [],
    equipments: []
  },

  onLoad() {
    this.allEquipments = equipmentsData.equipments;
    // 热门器械的基础数据只算一次，后续渲染只补收藏态，不重复筛选
    this._popularBase = popularEquipments(this.allEquipments);

    const fav = favorites.getFavorites(wx);
    const list = queryEquipments(this.allEquipments, {
      keyword: '',
      bodyPart: 'all',
      type: 'all'
    });

    // 首次进入只 setData 一次：分类、热门、列表一次到位
    this.setData({
      bodyParts: [{ id: 'all', name: '全部' }].concat(equipmentsData.bodyParts),
      types: [{ id: 'all', name: '全部' }].concat(equipmentsData.types),
      equipments: this._decorate(list, fav),
      popular: this._decorate(this._popularBase, fav)
    });
    this._markRendered();
  },

  onUnload() {
    if (this._searchTimer) clearTimeout(this._searchTimer);
    if (this._favTimer) clearTimeout(this._favTimer);
    if (this._syncTimer) clearTimeout(this._syncTimer);
  },

  // 从详情页返回 / 切换 tab 都会触发；筛选与收藏都没变化时直接跳过，避免无谓重渲染
  onShow() {
    this._syncTabBar();
    this._render();
    // 云同步收藏：延后触发，先保证页面切换流畅，再静默合并
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      syncOnShow(wx, () => this._render(true));
      this._syncTimer = null;
    }, 300);
  },

  /**
   * 统一渲染入口
   * @param {boolean} force 强制重渲染（云同步合并后需要，即使签名未变）
   */
  _render(force) {
    // 存储只读一次：getStorageSync 是同步 API，重复调用会在切页时累加阻塞
    const fav = favorites.getFavorites(wx);
    if (!force && this._isRenderFresh(fav)) return;
    const { keyword, activeBodyPart, activeType } = this.data;
    const list = queryEquipments(this.allEquipments, {
      keyword,
      bodyPart: activeBodyPart,
      type: activeType
    });
    this.setData({
      equipments: this._decorate(list, fav),
      popular: this._decorate(this._popularBase, fav)
    });
    this._markRendered(fav);
  },

  // 用「筛选条件 + 收藏串」做签名，相同说明视图无需更新
  _signature(fav) {
    const { keyword, activeBodyPart, activeType } = this.data;
    const ids = fav || favorites.getFavorites(wx);
    return [keyword, activeBodyPart, activeType, ids.join('|')].join('\u0001');
  },

  _isRenderFresh(fav) {
    return this._renderedSig === this._signature(fav);
  },

  _markRendered(fav) {
    this._renderedSig = this._signature(fav);
  },

  _syncTabBar() {
    const tabBar = typeof this.getTabBar === 'function' && this.getTabBar();
    // 选中项没变就不要 setData，否则每次切页都会让 tabbar 四项全部重渲染
    if (tabBar && tabBar.data.selected !== 0) {
      tabBar.setData({ selected: 0 });
    }
  },

  _decorate(list, fav) {
    const ids = fav || favorites.getFavorites(wx);
    // 保留已记录的图片加载失败状态，避免每次刷新重试失败的图片造成闪烁
    const prevError = this._imgErrorMap || (this._imgErrorMap = {});
    return list.map((item) => toEquipmentItem(item, ids.indexOf(item.id) !== -1, prevError[item.id]));
  },

  _refresh() {
    this._render();
  },

  onKeywordInput(e) {
    const keyword = e.detail.value;
    this.setData({ keyword });
    // 防抖：连续输入时只在停顿后检索一次，避免每敲一个字就全量重算列表
    if (this._searchTimer) clearTimeout(this._searchTimer);
    this._searchTimer = setTimeout(() => {
      this._refresh();
      this._searchTimer = null;
    }, 120);
  },

  onClearSearch() {
    this.setData({ keyword: '' });
    this._refresh();
  },

  onBodyPartTap(e) {
    this.setData({ activeBodyPart: e.currentTarget.dataset.id });
    this._refresh();
  },

  onTypeTap(e) {
    this.setData({ activeType: e.currentTarget.dataset.id });
    this._refresh();
  },

  onResetFilters() {
    this.setData({ activeBodyPart: 'all', activeType: 'all', keyword: '' });
    this._refresh();
  },

  onOpenDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/equipment-detail/equipment-detail?id=${id}` });
  },

  onOpenGuide() {
    wx.navigateTo({ url: '/pages/my/guide/guide' });
  },

  onImgError(e) {
    const id = e.currentTarget.dataset.id;
    // 记录到失败集合，后续 _decorate 重建列表时保留该状态
    (this._imgErrorMap || (this._imgErrorMap = {}))[id] = true;
    const patch = {};
    const index = this.data.equipments.findIndex((item) => item.id === id);
    if (index !== -1) {
      patch[`equipments[${index}].imgError`] = true;
    }
    const pIndex = this.data.popular.findIndex((item) => item.id === id);
    if (pIndex !== -1) {
      patch[`popular[${pIndex}].imgError`] = true;
    }
    if (Object.keys(patch).length > 0) this.setData(patch);
  },

  onToggleFav(e) {
    if (this._favBusy) return;              // 防连点
    this._favBusy = true;
    const id = e.currentTarget.dataset.id;
    const result = toggleFavoriteWithFeedback(wx, id);
    if (!result.ok) {
      this._favBusy = false;
      return;
    }
    const isFav = result.isFav;

    // 只改这一条的 isFav，不做整表重建
    const index = this.data.equipments.findIndex((item) => item.id === id);
    if (index !== -1) {
      this.setData({ [`equipments[${index}].isFav`]: isFav });
    }
    const pIndex = this.data.popular.findIndex((item) => item.id === id);
    if (pIndex !== -1) {
      this.setData({ [`popular[${pIndex}].isFav`]: isFav });
    }
    this._markRendered();                   // 收藏已同步到视图，更新签名避免 onShow 重复渲染
    pushFavorites(wx);                      // 静默推送到云端，失败不影响本地
    this._favTimer = setTimeout(() => { this._favBusy = false; }, 300);
  }
});
