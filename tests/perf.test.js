const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const favorites = require('../utils/favorites.js');

// ---------------------------------------------------------------------------
// 轻量模拟小程序运行时：只实现本组测试需要的 wx 能力与 Page/setData 语义，
// 用来真实执行页面生命周期，观测 setData 的「次数」与「传输字节数」。
// ---------------------------------------------------------------------------

function installRuntime() {
  const storage = Object.create(null);
  global.wx = {
    getStorageSync: (k) => storage[k],
    setStorageSync: (k, v) => { storage[k] = v; },
    removeStorageSync: (k) => { delete storage[k]; },
    showToast: () => {},
    navigateTo: () => {},
    switchTab: () => {},
    cloud: undefined
  };
  return storage;
}

// 支持 'a.b' 与 'arr[0].b' 这类 setData 路径
function setByPath(target, key, value) {
  if (!/[.[]/.test(key)) {
    target[key] = value;
    return;
  }
  const parts = key.replace(/\[(\d+)\]/g, '.$1').split('.');
  let cursor = target;
  for (let i = 0; i < parts.length - 1; i += 1) {
    const part = parts[i];
    if (cursor[part] == null) cursor[part] = /^\d+$/.test(parts[i + 1]) ? [] : {};
    cursor = cursor[part];
  }
  cursor[parts[parts.length - 1]] = value;
}

function loadPage(relPath) {
  const abs = require.resolve(path.join(__dirname, relPath));
  delete require.cache[abs];
  let config = null;
  const prevPage = global.Page;
  global.Page = (cfg) => { config = cfg; };
  require(abs);
  global.Page = prevPage;
  assert.ok(config, `${relPath} 应调用了 Page()`);

  const page = Object.create(config);
  page.data = JSON.parse(JSON.stringify(config.data || {}));
  page._setDataCount = 0;
  page._payloadBytes = 0;
  page._payloadKeys = [];
  page.setData = function setData(patch, cb) {
    this._setDataCount += 1;
    this._payloadBytes += JSON.stringify(patch).length;
    this._payloadKeys.push(Object.keys(patch));
    for (const key of Object.keys(patch)) setByPath(this.data, key, patch[key]);
    if (typeof cb === 'function') cb();
  };
  page.getTabBar = () => null;
  return page;
}

// ---------------------------------------------------------------------------
// 器械页：数据量与重复渲染
// ---------------------------------------------------------------------------

test('器械页：首次只渲染一次，且数据量远小于原始数据', () => {
  installRuntime();
  const page = loadPage('../pages/equipment/equipment.js');

  page.onLoad();
  assert.strictEqual(page._setDataCount, 1, '首次进入应只 setData 一次（分类+热门+列表一次到位）');
  const kb = page._payloadBytes / 1024;
  assert.ok(kb < 8, `首屏 setData 应小于 8KB（改造前约 30KB），实际 ${kb.toFixed(1)}KB`);
  assert.strictEqual(page.data.equipments.length, 24, '应渲染全部器械');
  // 列表项不应带长文本
  const first = page.data.equipments[0];
  assert.ok(!('actionSteps' in first), '列表项不应携带 actionSteps');
  assert.ok(!('description' in first), '列表项不应携带 description');
  page.onUnload();
});

test('器械页：切换/返回时无变化则不重复 setData，收藏变化才刷新', () => {
  const storage = installRuntime();
  const page = loadPage('../pages/equipment/equipment.js');
  page.onLoad();
  const base = page._setDataCount;

  page.onShow();
  page.onShow();
  assert.strictEqual(page._setDataCount, base, '筛选与收藏都没变时，重复进入不应重渲染');

  storage[favorites.KEY] = ['chest-press'];
  page.onShow();
  assert.strictEqual(page._setDataCount, base + 1, '收藏变化后应刷新一次');
  const target = page.data.equipments.find((e) => e.id === 'chest-press');
  assert.strictEqual(target.isFav, true, '收藏态应同步到视图');
  page.onUnload();
});

test('器械页：输入关键词只更新关键词，防抖期间不重算列表', () => {
  installRuntime();
  const page = loadPage('../pages/equipment/equipment.js');
  page.onLoad();
  const before = page._setDataCount;
  const listBefore = page.data.equipments.length;

  page.onKeywordInput({ detail: { value: '推' } });
  assert.strictEqual(page._setDataCount, before + 1, '输入应只 setData 一次');
  assert.deepStrictEqual(page._payloadKeys[page._payloadKeys.length - 1], ['keyword'], '输入不应连带整表');
  assert.strictEqual(page.data.equipments.length, listBefore, '防抖期间不应立即重算列表');

  page.onUnload(); // 清掉防抖定时器，避免测试结束后触发
});

test('器械页：筛选切换只更新列表相关字段', () => {
  installRuntime();
  const page = loadPage('../pages/equipment/equipment.js');
  page.onLoad();

  page.onBodyPartTap({ currentTarget: { dataset: { id: 'chest' } } });
  assert.strictEqual(page.data.activeBodyPart, 'chest');
  assert.ok(page.data.equipments.every((e) => e.mainMuscles.length > 0));
  assert.ok(page.data.equipments.length > 0 && page.data.equipments.length < 24, '应缩小到胸部器械');
  page.onUnload();
});

// ---------------------------------------------------------------------------
// 增肌页：展开分组应为增量更新
// ---------------------------------------------------------------------------

test('增肌页：展开/收起分组只传增量数据，不重建整表', () => {
  installRuntime();
  const page = loadPage('../pages/muscle/muscle.js');
  page.onLoad();
  const afterLoad = page._payloadBytes;

  page.onToggleGroup({ currentTarget: { dataset: { id: 'chest' } } });
  const toggleBytes = page._payloadBytes - afterLoad;
  assert.ok(toggleBytes < 300, `展开分组应只传少量增量（整表重建约 6KB），实际 ${toggleBytes} 字节`);
  assert.strictEqual(page.data.groups.find((g) => g.id === 'chest').expanded, true);

  page.onToggleGroup({ currentTarget: { dataset: { id: 'chest' } } });
  assert.strictEqual(page.data.groups.find((g) => g.id === 'chest').expanded, false, '再次点击应收起');
});

// ---------------------------------------------------------------------------
// 我的页与详情页
// ---------------------------------------------------------------------------

test('我的页：收藏未变化时切回不重复 setData', () => {
  const storage = installRuntime();
  const page = loadPage('../pages/my/my.js');

  page.onShow();
  const first = page._setDataCount;
  page.onShow();
  page.onShow();
  assert.strictEqual(page._setDataCount, first, '收藏未变时不应重复 setData');

  storage[favorites.KEY] = ['chest-press', 'lat-pulldown'];
  page.onShow();
  assert.strictEqual(page._setDataCount, first + 1, '收藏变化后应刷新一次');
  assert.strictEqual(page.data.favoriteItems.length, 2, '应显示两台收藏');
  page.onUnload();
});

test('详情页：进入只渲染一次，数据量可控', () => {
  installRuntime();
  const page = loadPage('../pages/equipment-detail/equipment-detail.js');

  page.onLoad({ id: 'chest-press' });
  assert.strictEqual(page._setDataCount, 1, '详情页应只 setData 一次');
  const kb = page._payloadBytes / 1024;
  assert.ok(kb < 3, `详情数据量应小于 3KB，实际 ${kb.toFixed(1)}KB`);
  assert.strictEqual(page.data.detail.found, true);
  page.onUnload();
});
