Component({
  options: {
    addGlobalClass: true
  },

  properties: {
    // 主标题，默认品牌名
    title: {
      type: String,
      value: '上电GYM'
    },
    // 副标题（作者标注）
    subtitle: {
      type: String,
      value: 'made by KJ_28'
    },
    // 是否显示返回箭头
    back: {
      type: Boolean,
      value: false
    }
  },

  data: {
    statusBarHeight: 20,
    navHeight: 44,
    // 右侧留给微信胶囊按钮的距离
    rightGap: 100
  },

  lifetimes: {
    attached() {
      this._measure();
    }
  },

  methods: {
    _measure() {
      let statusBarHeight = 20;
      let navHeight = 44;
      let rightGap = 100;
      try {
        const info = typeof wx.getWindowInfo === 'function'
          ? wx.getWindowInfo()
          : wx.getSystemInfoSync();
        statusBarHeight = info.statusBarHeight || 20;
        const capsule = wx.getMenuButtonBoundingClientRect
          ? wx.getMenuButtonBoundingClientRect()
          : null;
        if (capsule && capsule.height) {
          navHeight = (capsule.top - statusBarHeight) * 2 + capsule.height;
          rightGap = info.windowWidth - capsule.left + 12;
        }
      } catch (e) {
        // 读取失败时使用默认值，保证导航栏可用
      }
      this.setData({ statusBarHeight, navHeight, rightGap });
    },

    onBack() {
      const pages = typeof getCurrentPages === 'function' ? getCurrentPages() : [];
      if (pages.length > 1) {
        wx.navigateBack();
      } else {
        wx.switchTab({ url: '/pages/equipment/equipment' });
      }
    }
  }
});
