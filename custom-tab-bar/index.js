Component({
  data: {
    selected: 0,
    list: [
      {
        pagePath: '/pages/equipment/equipment',
        text: '器械',
        icon: '/assets/images/tabbar/equipment.png',
        activeIcon: '/assets/images/tabbar/equipment-active.png'
      },
      {
        pagePath: '/pages/muscle/muscle',
        text: '增肌',
        icon: '/assets/images/tabbar/muscle.png',
        activeIcon: '/assets/images/tabbar/muscle-active.png'
      },
      {
        pagePath: '/pages/fatloss/fatloss',
        text: '减脂',
        icon: '/assets/images/tabbar/fatloss.png',
        activeIcon: '/assets/images/tabbar/fatloss-active.png'
      },
      {
        pagePath: '/pages/my/my',
        text: '我的',
        icon: '/assets/images/tabbar/my.png',
        activeIcon: '/assets/images/tabbar/my-active.png'
      }
    ]
  },

  // 自定义 tabBar 在每个 tab 页各有一个实例，默认 selected 都是 0。
  // 切到「增肌/减脂/我的」时若不先校正，会先闪一下「器械」高亮再跳到正确项，
  // 这正是「切 tab 不够干脆」的观感来源。attached 时按当前路由直接定好选中项。
  lifetimes: {
    attached() {
      this._syncFromRoute();
    }
  },

  methods: {
    _syncFromRoute() {
      const pages = getCurrentPages();
      const current = pages[pages.length - 1];
      if (!current || !current.route) return;
      const route = `/${current.route}`;
      const index = this.data.list.findIndex((item) => item.pagePath === route);
      if (index !== -1 && index !== this.data.selected) {
        this.setData({ selected: index });
      }
    },

    onTap(e) {
      const index = e.currentTarget.dataset.index;
      const item = this.data.list[index];
      if (!item) return;
      // 已在目标页：无需切换
      if (index === this.data.selected) return;
      // 防抖：切换进行中忽略重复点击，避免连点触发多次 switchTab
      if (this._switching) return;
      this._switching = true;

      const prev = this.data.selected;
      // 乐观更新：立即切高亮，不等页面 onShow，避免「点了没反应」的错觉
      this.setData({ selected: index });

      wx.switchTab({
        url: item.pagePath,
        fail: () => {
          // 切换失败：回滚高亮，避免图标停在错误位置
          this.setData({ selected: prev });
        },
        complete: () => {
          this._switching = false;
        }
      });
    }
  }
});
