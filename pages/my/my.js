const equipmentsData = require('../../data/equipments.js');
const favorites = require('../../utils/favorites.js');
const guideData = require('../../data/guide.js');
const { toast } = require('../../utils/feedback.js');
const { syncOnShow } = require('../../utils/favorites-sync.js');

const ENTRIES = [
  { id: 'favorites', title: '我的收藏' },
  { id: 'guide', title: '使用指南' },
  { id: 'about', title: '关于上电GYM' }
];

Page({
  data: {
    entries: ENTRIES,
    expandedId: '',
    favoriteItems: [],
    guideSteps: guideData.toInlineList(),
    aboutIntro: '上电GYM 是面向上海电力大学学生的校园健身辅助小程序，帮助学生认识器械、理解训练、科学健身。',
    aboutScope: '第一版以图文教学为主，内容依据学校健身房实际器械整理，暂不提供训练计划、热量统计与社交功能。',
    aboutQuote: '如果现在的你很迷茫，来健身吧，你会在这个旅途中找到方向的！',
    aboutContact: '若有任何问题，欢迎来私信邮箱：',
    aboutEmail: '19916576769@163.com'
  },

  onShow() {
    const tabBar = typeof this.getTabBar === 'function' && this.getTabBar();
    // 选中项没变就不 setData，避免每次切页都让 tabbar 全部重渲染
    if (tabBar && tabBar.data.selected !== 3) {
      tabBar.setData({ selected: 3 });
    }
    this._loadFavorites();
    // 云同步收藏：延后触发，先保证页面切换流畅
    if (this._syncTimer) clearTimeout(this._syncTimer);
    this._syncTimer = setTimeout(() => {
      syncOnShow(wx, () => this._loadFavorites());
      this._syncTimer = null;
    }, 300);
  },

  onUnload() {
    if (this._syncTimer) clearTimeout(this._syncTimer);
  },

  _loadFavorites() {
    const favIds = favorites.getFavorites(wx);
    // 收藏没变化就不重复 setData：每次切回「我的」都重传列表是多余的
    const sig = favIds.join('|');
    if (sig === this._favSig) return;
    this._favSig = sig;
    const prevError = this._imgErrorMap || (this._imgErrorMap = {});
    const favoriteItems = equipmentsData.equipments
      .filter((item) => favIds.indexOf(item.id) !== -1)
      .map((item) => ({
        id: item.id,
        name: item.name,
        mainMuscle: item.mainMuscles[0],
        thumb: item.thumb || item.image,
        imgError: prevError[item.id] === true
      }));
    this.setData({ favoriteItems });
  },

  onFavImgError(e) {
    const id = e.currentTarget.dataset.id;
    (this._imgErrorMap || (this._imgErrorMap = {}))[id] = true;
    const index = this.data.favoriteItems.findIndex((fav) => fav.id === id);
    if (index === -1) return;
    this.setData({ [`favoriteItems[${index}].imgError`]: true });
  },

  onToggle(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ expandedId: this.data.expandedId === id ? '' : id });
  },

  onOpenDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/equipment-detail/equipment-detail?id=${id}` });
  },

  onCopyEmail() {
    wx.setClipboardData({
      data: this.data.aboutEmail,
      success() { toast('邮箱已复制'); }
    });
  },

  onGoEquipment() {
    wx.switchTab({ url: '/pages/equipment/equipment' });
  }
});
