const { test } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');

const clone = (value) => JSON.parse(JSON.stringify(value));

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

function createRuntime() {
  const store = new Map();
  const runtime = { failWrites: false, toasts: [], vibrations: 0, clipboard: [], switchCalls: [], pendingSwitch: null };
  runtime.wx = {
    getStorageSync: (key) => (store.has(key) ? clone(store.get(key)) : ''),
    setStorageSync: (key, value) => {
      if (runtime.failWrites) throw new Error('quota exceeded');
      store.set(key, clone(value));
    },
    showToast: (options) => { runtime.toasts.push(options.title); },
    vibrateShort: () => { runtime.vibrations += 1; },
    navigateTo: () => {},
    switchTab: (options) => {
      runtime.switchCalls.push(options.url);
      if (runtime.switchMode === 'hold') {
        runtime.pendingSwitch = options;
        return;
      }
      if (runtime.switchMode === 'fail') {
        if (options.fail) options.fail({ errMsg: 'switchTab:fail' });
      }
      if (options.complete) options.complete({});
    },
    setClipboardData: (options) => {
      runtime.clipboard.push(options.data);
      if (options.success) options.success();
    },
    cloud: undefined
  };
  global.wx = runtime.wx;
  global.getCurrentPages = () => [{ route: 'pages/equipment/equipment' }];
  return runtime;
}

function loadPage(relPath) {
  const abs = require.resolve(path.join(__dirname, relPath));
  delete require.cache[abs];
  let config = null;
  const previous = global.Page;
  global.Page = (candidate) => { config = candidate; };
  require(abs);
  global.Page = previous;
  assert.ok(config, `${relPath} 应调用 Page()`);
  const page = Object.create(config);
  page.data = clone(config.data || {});
  page.setData = function setData(patch) {
    for (const key of Object.keys(patch)) setByPath(this.data, key, patch[key]);
  };
  page.getTabBar = () => null;
  return page;
}

function loadComponent(relPath) {
  const abs = require.resolve(path.join(__dirname, relPath));
  delete require.cache[abs];
  let config = null;
  const previous = global.Component;
  global.Component = (candidate) => { config = candidate; };
  require(abs);
  global.Component = previous;
  assert.ok(config, `${relPath} 应调用 Component()`);
  const instance = Object.assign({}, config.methods || {});
  instance.data = clone(config.data || {});
  instance.setData = function setData(patch) { Object.assign(this.data, patch); };
  return { config, instance };
}

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

test('器械页：热门图加载失败会同时进入列表与热门卡的兜底态', () => {
  createRuntime();
  const page = loadPage('../pages/equipment/equipment.js');
  page.onLoad();
  let setDataCount = 0;
  const rawSetData = page.setData;
  page.setData = function countSetData(patch) { setDataCount += 1; rawSetData.call(this, patch); };

  page.onImgError({ currentTarget: { dataset: { id: 'chest-press' } } });
  assert.equal(page.data.equipments.find((item) => item.id === 'chest-press').imgError, true);
  assert.equal(page.data.popular.find((item) => item.id === 'chest-press').imgError, true);
  assert.equal(setDataCount, 1, '两处兜底态应合并为一次 setData');
  page.onUnload();
});

test('器械页：本地保存失败不点亮星标，并允许用户立即重试', () => {
  const runtime = createRuntime();
  const page = loadPage('../pages/equipment/equipment.js');
  page.onLoad();
  runtime.failWrites = true;
  page.onToggleFav({ currentTarget: { dataset: { id: 'chest-press' } } });
  assert.equal(page.data.equipments.find((item) => item.id === 'chest-press').isFav, false);
  assert.equal(page.data.popular.find((item) => item.id === 'chest-press').isFav, false);
  assert.equal(page._favBusy, false, '失败后应解除防连点锁');
  assert.deepEqual(runtime.toasts.slice(-1), ['收藏保存失败']);
  assert.equal(runtime.vibrations, 0);

  runtime.failWrites = false;
  page.onToggleFav({ currentTarget: { dataset: { id: 'chest-press' } } });
  assert.equal(page.data.equipments.find((item) => item.id === 'chest-press').isFav, true);
  assert.equal(page.data.popular.find((item) => item.id === 'chest-press').isFav, true);
  assert.deepEqual(runtime.toasts.slice(-1), ['已收藏']);
  assert.equal(runtime.vibrations, 1);
  page.onUnload();
});

test('器械页：无搜索结果时重复 onShow 仍不会多余 setData', async () => {
  createRuntime();
  const page = loadPage('../pages/equipment/equipment.js');
  page.onLoad();
  page.onKeywordInput({ detail: { value: '不存在的器械xyz' } });
  await wait(160);
  assert.equal(page.data.equipments.length, 0);
  let count = 0;
  page.setData = function countSetData() { count += 1; };
  page.onShow();
  page.onShow();
  assert.equal(count, 0, '空结果已渲染后，条件未变化不应重算 setData');
  page.onUnload();
});

test('减脂页与我的页：展开状态、图片兜底、复制邮箱按真实事件运行', () => {
  const runtime = createRuntime();
  const fatloss = loadPage('../pages/fatloss/fatloss.js');
  fatloss.onLoad();
  const firstId = fatloss.data.basics.id;
  fatloss.onToggle({ currentTarget: { dataset: { id: firstId } } });
  assert.equal(fatloss.data.expandedId, firstId);
  fatloss.onToggle({ currentTarget: { dataset: { id: firstId } } });
  assert.equal(fatloss.data.expandedId, '');
  const cardioId = fatloss.data.cardioGuide[0].id;
  fatloss.onImgError({ currentTarget: { dataset: { id: cardioId } } });
  assert.equal(fatloss.data.cardioGuide[0].imgError, true);

  const my = loadPage('../pages/my/my.js');
  my.onShow();
  assert.equal(my.data.entries.length, 3);
  my.onToggle({ currentTarget: { dataset: { id: 'guide' } } });
  assert.equal(my.data.expandedId, 'guide');
  my.onCopyEmail();
  assert.deepEqual(runtime.clipboard, [my.data.aboutEmail]);
  assert.deepEqual(runtime.toasts.slice(-1), ['邮箱已复制']);
  my.onUnload();
});

test('自定义 TabBar：附载时按路由定选中项，点击乐观更新、防抖并在失败时回滚', () => {
  const runtime = createRuntime();
  const { config, instance } = loadComponent('../custom-tab-bar/index.js');
  global.getCurrentPages = () => [{ route: 'pages/fatloss/fatloss' }];
  config.lifetimes.attached.call(instance);
  assert.equal(instance.data.selected, 2, '附载时应直接定位减脂页');

  runtime.switchMode = 'hold';
  instance.onTap({ currentTarget: { dataset: { index: 1 } } });
  assert.equal(instance.data.selected, 1, '点击后先乐观高亮');
  assert.deepEqual(runtime.switchCalls, ['/pages/muscle/muscle']);
  instance.onTap({ currentTarget: { dataset: { index: 3 } } });
  assert.equal(instance.data.selected, 1, '切换进行中应忽略重复点击');
  assert.equal(runtime.switchCalls.length, 1);
  runtime.pendingSwitch.complete({});

  runtime.switchMode = 'fail';
  instance.onTap({ currentTarget: { dataset: { index: 3 } } });
  assert.equal(instance.data.selected, 1, 'switchTab 失败后应回滚高亮');
  assert.equal(runtime.switchCalls.length, 2);
});

test('详情页：未知 id 返回安全空状态，页面不抛错', () => {
  createRuntime();
  const page = loadPage('../pages/equipment-detail/equipment-detail.js');
  assert.doesNotThrow(() => page.onLoad({ id: 'missing-equipment' }));
  assert.equal(page.data.detail.found, false);
  assert.equal(page.data.isFav, false);
  page.onUnload();
});

test('详情页：收藏成功/失败与图片失败事件按真实页面逻辑更新', () => {
  const runtime = createRuntime();
  const page = loadPage('../pages/equipment-detail/equipment-detail.js');
  page.onLoad({ id: 'chest-press' });
  page.onToggleFav();
  assert.equal(page.data.isFav, true);
  assert.deepEqual(runtime.toasts.slice(-1), ['已收藏']);

  // 模拟防连点计时结束；下一次写入失败时界面应回退到旧状态。
  page._favBusy = false;
  runtime.failWrites = true;
  page.onToggleFav();
  assert.equal(page.data.isFav, true, '取消失败时不能把已收藏状态改成未收藏');
  assert.equal(page._favBusy, false);
  assert.deepEqual(runtime.toasts.slice(-1), ['收藏保存失败']);

  page.onHeroError();
  page.onMuscleMapError();
  page.onStepImgError({ currentTarget: { dataset: { index: 2 } } });
  assert.equal(page.data.heroError, true);
  assert.equal(page.data.muscleMapError, true);
  assert.equal(page.data.stepErrors['2'], true);
  page.onUnload();
});
