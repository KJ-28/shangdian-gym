const muscleData = require('../../data/muscle_training.js');
const equipmentsData = require('../../data/equipments.js');
const { filterByBodyPart } = require('../../utils/search.js');

// 增肌页各部位「相关器械」的排除清单（只影响本页展示，不改器械库的部位归属）
// key 为部位 id，value 为要从该部位相关器械中隐藏的器械 id
const MUSCLE_EQUIP_EXCLUDES = {
  chest: ['cable-crossover', 'pull-up-dip-tower'],
  back: ['smith-machine', 'power-rack', 'cable-crossover'],
  shoulder: ['cable-crossover'],
  arm: ['bench-press-rack', 'incline-bench']
};

Page({
  data: {
    groups: [],
    expandedId: ''
  },

  onLoad() {
    this.setData({
      // 过滤掉无训练动作的部位（如「有氧训练」属于减脂页范畴，增肌页不展示空壳）
      groups: muscleData.muscleGroups
        .filter((g) => (g.actions || []).length > 0)
        .map((g) => {
        const excludes = MUSCLE_EQUIP_EXCLUDES[g.id] || [];
        const equipments = filterByBodyPart(equipmentsData.equipments, g.id)
          .filter((eq) => excludes.indexOf(eq.id) === -1)
          .map((eq) => ({
            id: eq.id,
            name: eq.name,
            image: eq.image,
            thumb: eq.thumb,
            mainMuscle: eq.mainMuscles[0],
            imgError: false
          }));
        return Object.assign({}, g, {
          expanded: false,
          imgError: false,
          actions: (g.actions || []).map((a) => Object.assign({}, a, { imgError: false })),
          equipments
        });
      })
    });
  },

  onShow() {
    const tabBar = typeof this.getTabBar === 'function' && this.getTabBar();
    // 选中项没变就不 setData，避免每次切页都让 tabbar 全部重渲染
    if (tabBar && tabBar.data.selected !== 1) {
      tabBar.setData({ selected: 1 });
    }
  },

  onToggleGroup(e) {
    const id = e.currentTarget.dataset.id;
    const prev = this.data.expandedId;
    const next = prev === id ? '' : id;
    // 只更新涉及的两条 expanded 布尔值：整表重建会让 7 个分组全部重新 diff
    const patch = { expandedId: next };
    if (prev) {
      const i = this.data.groups.findIndex((g) => g.id === prev);
      if (i !== -1) patch[`groups[${i}].expanded`] = false;
    }
    if (next) {
      const j = this.data.groups.findIndex((g) => g.id === next);
      if (j !== -1) patch[`groups[${j}].expanded`] = true;
    }
    this.setData(patch);
  },

  onOpenDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({ url: `/pages/equipment-detail/equipment-detail?id=${id}` });
  },

  onImgError(e) {
    const id = e.currentTarget.dataset.id;
    const index = this.data.groups.findIndex((g) => g.id === id);
    if (index === -1) return;
    this.setData({ [`groups[${index}].imgError`]: true });
  },

  onActionImgError(e) {
    const { group, action } = e.currentTarget.dataset;
    const gi = this.data.groups.findIndex((g) => g.id === group);
    if (gi === -1) return;
    const ai = this.data.groups[gi].actions.findIndex((a) => a.id === action);
    if (ai === -1) return;
    this.setData({ [`groups[${gi}].actions[${ai}].imgError`]: true });
  },

  onEquipImgError(e) {
    const { group, equipment } = e.currentTarget.dataset;
    const gi = this.data.groups.findIndex((g) => g.id === group);
    if (gi === -1) return;
    const ei = this.data.groups[gi].equipments.findIndex((eq) => eq.id === equipment);
    if (ei === -1) return;
    this.setData({ [`groups[${gi}].equipments[${ei}].imgError`]: true });
  }
});
