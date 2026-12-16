const fatlossData = require('../../data/fatloss.js');

Page({
  data: {
    basics: {},
    diet: [],
    cardioGuide: [],
    training: [],
    mistakes: [],
    tips: {},
    expandedId: ''
  },

  onLoad() {
    this.setData({
      basics: fatlossData.basics,
      diet: fatlossData.diet,
      cardioGuide: fatlossData.cardioGuide.map((item) =>
        Object.assign({}, item, { imgError: false })
      ),
      training: fatlossData.training,
      mistakes: fatlossData.mistakes,
      tips: fatlossData.tips
    });
  },

  onShow() {
    const tabBar = typeof this.getTabBar === 'function' && this.getTabBar();
    // 选中项没变就不 setData，避免每次切页都让 tabbar 全部重渲染
    if (tabBar && tabBar.data.selected !== 2) {
      tabBar.setData({ selected: 2 });
    }
  },

  onToggle(e) {
    const id = e.currentTarget.dataset.id;
    this.setData({ expandedId: this.data.expandedId === id ? '' : id });
  },

  onImgError(e) {
    const id = e.currentTarget.dataset.id;
    const index = this.data.cardioGuide.findIndex((item) => item.id === id);
    if (index === -1) return;
    this.setData({ [`cardioGuide[${index}].imgError`]: true });
  }
});
