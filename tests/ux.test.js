/**
 * 交互体验规范测试：设计令牌、点击反馈、异常状态、反馈工具
 */
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');
const feedback = require('../utils/feedback.js');
const favorites = require('../utils/favorites.js');

const TAPPABLE_PAGES = [
  'pages/equipment/equipment',
  'pages/muscle/muscle',
  'pages/fatloss/fatloss',
  'pages/my/my'
];

// ---------- 设计令牌 ----------

test('全局样式：定义统一设计令牌', () => {
  const wxss = read('app.wxss');
  for (const token of ['--c-bg', '--c-text', '--c-text-sub', '--c-card', '--c-line', '--r-card', '--f-title', '--f-body', '--s-3']) {
    assert.ok(wxss.includes(token), `缺少令牌 ${token}`);
  }
});

test('全局样式：色彩仅使用规范色值', () => {
  const wxss = read('app.wxss');
  const allowed = new Set(['#FFFFFF', '#111111', '#777777', '#999999', '#F5F5F5', '#EBEBEB', '#E8E8E8', '#000000', '#BBBBBB', '#D8D8D8', '#BDBDBD', '#333333']);
  const used = [...wxss.matchAll(/#([0-9A-Fa-f]{6})\b/g)].map((m) => `#${m[1].toUpperCase()}`);
  for (const color of used) {
    assert.ok(allowed.has(color), `出现规范外色值 ${color}`);
  }
});

test('全局样式：适配安全区与减弱动态效果', () => {
  const wxss = read('app.wxss');
  assert.ok(/env\(safe-area-inset-bottom\)/.test(wxss), '应适配底部安全区');
  assert.ok(/prefers-reduced-motion/.test(wxss), '应尊重减弱动态效果偏好');
  assert.ok(/@keyframes fadeIn/.test(wxss), '展开内容应有轻量动画');
});

test('全局字体：统一使用苹果系统字体栈', () => {
  const wxss = read('app.wxss');
  const token = wxss.match(/--font-sans:\s*([^;]+);/);
  assert.ok(token, '应定义 --font-sans 字体令牌');
  const stack = token[1];
  for (const f of ['-apple-system', 'BlinkMacSystemFont', 'SF Pro Text', 'PingFang SC']) {
    assert.ok(stack.includes(f), `字体栈应包含 ${f}`);
  }
  assert.ok(/font-family:\s*var\(--font-sans\)/.test(wxss), 'page 应使用统一字体令牌');
  assert.ok(/input,[\s\S]{0,80}font-family:\s*var\(--font-sans\)/.test(wxss), '输入框应使用统一字体');

  const tab = read('custom-tab-bar/index.wxss');
  assert.ok(/font-family:[\s\S]{0,200}PingFang SC/.test(tab), 'TabBar 应使用统一字体');
});

test('部位英文名与中文标题同字号同字重', () => {
  const wxss = read('pages/muscle/muscle.wxss');
  const en = wxss.slice(wxss.indexOf('.muscle-en'));
  const enBlock = en.slice(0, en.indexOf('}'));
  const title = wxss.slice(wxss.indexOf('.muscle-title {'));
  const titleBlock = title.slice(0, title.indexOf('}'));
  assert.ok(/font-size:\s*var\(--f-title\)/.test(enBlock), '英文名应与中文同字号');
  assert.ok(/font-weight:\s*800/.test(enBlock), '英文名应与中文同字重');
  assert.ok(/font-size:\s*var\(--f-title\)/.test(titleBlock), '中文标题字号基准');
  assert.ok(/font-weight:\s*800/.test(titleBlock), '中文标题字重基准');
});

// ---------- 点击反馈 ----------

test('可点击卡片均提供按下反馈与无障碍角色', () => {
  for (const p of TAPPABLE_PAGES) {
    const wxml = read(`${p}.wxml`);
    const cards = [...wxml.matchAll(/<view[^>]*class="row-card"[^>]*>/g)].map((m) => m[0]);
    assert.ok(cards.length > 0, `${p} 应包含可点击卡片`);
    for (const card of cards) {
      assert.ok(/hover-class="row-card-hover"/.test(card), `${p} 卡片缺少按下反馈`);
      assert.ok(/aria-role="button"/.test(card), `${p} 卡片缺少 aria-role`);
    }
  }
});

test('页面不应出现无反馈的可点击元素', () => {
  for (const p of TAPPABLE_PAGES) {
    const wxml = read(`${p}.wxml`);
    const taps = [...wxml.matchAll(/<view[^>]*bindtap="[^"]+"[^>]*>/g)].map((m) => m[0]);
    for (const t of taps) {
      assert.ok(/hover-class=/.test(t), `${p} 存在无按下反馈的点击元素：${t.slice(0, 60)}`);
    }
  }
});

// ---------- 自定义导航栏 ----------

test('自定义导航栏：组件齐全且页面已启用', () => {
  for (const f of ['index.js', 'index.json', 'index.wxml', 'index.wxss']) {
    assert.ok(fs.existsSync(path.join(root, 'components', 'nav-bar', f)), `缺少 components/nav-bar/${f}`);
  }
  const app = JSON.parse(read('app.json'));
  for (const p of app.pages) {
    const json = JSON.parse(read(`${p}.json`));
    assert.strictEqual(json.navigationStyle, 'custom', `${p} 应启用自定义导航栏`);
    assert.ok(json.usingComponents['nav-bar'], `${p} 应注册 nav-bar 组件`);
    assert.ok(/<nav-bar/.test(read(`${p}.wxml`)), `${p} 未使用 nav-bar`);
  }
});

test('自定义导航栏：品牌标题加粗放大且带作者标注', () => {
  const wxss = read('components/nav-bar/index.wxss');
  const titleBlock = wxss.slice(wxss.indexOf('.nav-title {'));
  const body = titleBlock.slice(0, titleBlock.indexOf('}'));
  const size = Number((body.match(/font-size:\s*(\d+)rpx/) || [])[1]);
  assert.ok(size >= 40, `品牌标题字号应不小于 40rpx，当前 ${size}`);
  assert.ok(/font-weight:\s*800/.test(body), '品牌标题应为粗体');
  const js = read('components/nav-bar/index.js');
  assert.ok(/made by KJ_28/.test(js), '应包含作者标注');
});

test('自定义导航栏：标题与副标题左对齐堆叠', () => {
  const wxml = read('components/nav-bar/index.wxml');
  assert.ok(/nav-back/.test(wxml), '详情页应有返回箭头位');
  assert.ok(/nav-brand/.test(wxml), '应有品牌区');

  const wxss = read('components/nav-bar/index.wxss');
  const brandBlock = wxss.slice(wxss.indexOf('.nav-brand {'));
  const brand = brandBlock.slice(0, brandBlock.indexOf('}'));
  assert.ok(brand.indexOf('flex-direction: column') !== -1, '标题与副标题应上下堆叠');
  assert.ok(brand.indexOf('align-items: flex-start') !== -1, '品牌区应左对齐');
  assert.ok(brand.indexOf('left: 50%') === -1, '品牌区不应绝对居中');

  const subBlock = wxss.slice(wxss.indexOf('.nav-sub {'));
  const sub = subBlock.slice(0, subBlock.indexOf('}'));
  const subSize = Number((sub.match(/font-size:\s*(\d+)rpx/) || [])[1]);
  const titleBlock = wxss.slice(wxss.indexOf('.nav-title {'));
  const titleSize = Number((titleBlock.match(/font-size:\s*(\d+)rpx/) || [])[1]);
  assert.ok(subSize < titleSize, `副标题字号应小于标题，当前 ${subSize} vs ${titleSize}`);
  assert.ok(subSize <= 20, `作者标注应更小（≤20rpx），当前 ${subSize}`);
  assert.ok(sub.indexOf('align-self: flex-end') !== -1, '作者标注应与标题末尾（GYM）对齐');

  const js = read('components/nav-bar/index.js');
  assert.ok(/onBack/.test(js), '详情页应支持返回');
});

test('自定义导航栏：带返回箭头的详情页不显示作者标注', () => {
  const wxml = read('components/nav-bar/index.wxml');
  const sub = wxml.slice(wxml.indexOf('class="nav-sub"'), wxml.indexOf('</view>', wxml.indexOf('nav-brand')));
  assert.ok(/subtitle\s*&&\s*!back/.test(sub), 'back 模式下应隐藏 made by KJ_28');
});

test('自定义导航栏：避让微信胶囊按钮', () => {
  const js = read('components/nav-bar/index.js');
  assert.ok(/getMenuButtonBoundingClientRect/.test(js), '应获取胶囊位置');
  assert.ok(/rightGap/.test(js), '应按胶囊计算右侧留白');
  const wxml = read('components/nav-bar/index.wxml');
  assert.ok(/padding-right:\s*\{\{rightGap\}\}px/.test(wxml), '应按胶囊宽度留出右侧空间');
  assert.ok(/statusBarHeight/.test(wxml), '应适配状态栏高度');
});

// ---------- 搜索体验 ----------

test('搜索：提供清空操作与结果反馈', () => {
  const wxml = read('pages/equipment/equipment.wxml');
  assert.ok(/search-clear/.test(wxml), '应有清空按钮');
  assert.ok(/onClearSearch/.test(wxml), '应绑定清空事件');
  assert.ok(/result-count/.test(wxml), '应展示搜索结果数量');
  const js = read('pages/equipment/equipment.js');
  assert.ok(/onClearSearch\s*\(/.test(js), '应实现清空逻辑');
});

test('首页区块：搜索、部位、类型、热门、新手指南齐备', () => {
  const wxml = read('pages/equipment/equipment.wxml');
  assert.ok(/search-box/.test(wxml), '应有搜索框');
  assert.ok(/onBodyPartTap/.test(wxml), '应有肌肉部位快捷分类');
  assert.ok(/onTypeTap/.test(wxml), '应有器械类型分类');
  assert.ok(/popular-card/.test(wxml), '应有热门器械展示');
  assert.ok(/onOpenGuide/.test(wxml), '应有新手入门指南入口');
});

test('首页区块：不再重复展示品牌标识与口号（导航栏已有标题）', () => {
  const wxml = read('pages/equipment/equipment.wxml');
  assert.ok(!/brand-name/.test(wxml), '不应重复品牌标识');
  assert.ok(!/TRAIN SMART/.test(wxml), '不应重复口号');
});

test('分类筛选：选中态与重置操作', () => {
  const wxml = read('pages/equipment/equipment.wxml');
  assert.ok(/chip-active/.test(wxml), '分类应有选中态');
  const js = read('pages/equipment/equipment.js');
  assert.ok(/onResetFilters\s*\(/.test(js), '应提供重置筛选');
  assert.ok(/queryEquipments/.test(js), '筛选应走统一查询函数');
});

test('分类无器械时展示待补充而非空白', () => {
  const wxml = read('pages/equipment/equipment.wxml');
  assert.ok(/待现场核对后补充/.test(wxml), '应有待补充提示');
});

test('我的收藏：展示器械缩略图并处理加载失败', () => {
  const wxml = read('pages/my/my.wxml');
  assert.ok(/fav-thumb/.test(wxml), '收藏项应有缩略图');
  assert.ok(/fav\.thumb/.test(wxml), '缩略图应使用 thumb 字段');
  assert.ok(/onFavImgError/.test(wxml), '缩略图应处理加载失败');
  const js = read('pages/my/my.js');
  assert.ok(/thumb:\s*item\.thumb \|\| item\.image/.test(js), '数据应带上缩略图');
  assert.ok(/onFavImgError\s*\(/.test(js), '应实现错误处理');
});

test('肌肉页：同时展示相关器械与训练动作', () => {
  const wxml = read('pages/muscle/muscle.wxml');
  assert.ok(/相关器械/.test(wxml), '应展示相关器械');
  assert.ok(/训练动作/.test(wxml), '应展示训练动作');
  assert.ok(/onOpenDetail/.test(wxml), '器械应可跳转详情页');
  const js = read('pages/muscle/muscle.js');
  assert.ok(/filterByBodyPart/.test(js), '器械应按部位匹配');
});

test('肌肉页：无器械/无动作时有明确提示', () => {
  const wxml = read('pages/muscle/muscle.wxml');
  assert.ok(/该部位的器械待现场核对后补充/.test(wxml), '应有无器械提示');
  assert.ok(/该部位暂无动作内容/.test(wxml), '应有无动作提示');
});

test('搜索：无结果时展示友好空状态与操作', () => {
  const wxml = read('pages/equipment/equipment.wxml');
  assert.ok(/未找到/.test(wxml), '应有无结果提示');
  assert.ok(/清空搜索/.test(wxml), '空状态应提供清空操作');
});

// ---------- 异常状态 ----------

test('图片加载失败均有兜底展示', () => {
  const pages = [
    'pages/equipment/equipment',
    'pages/muscle/muscle',
    'pages/fatloss/fatloss',
    'pages/equipment-detail/equipment-detail'
  ];
  for (const p of pages) {
    const wxml = read(`${p}.wxml`);
    if (!/<image/.test(wxml)) continue;
    assert.ok(/binderror=/.test(wxml), `${p} 图片缺少 binderror`);
    assert.ok(/img-fallback/.test(wxml), `${p} 图片缺少失败兜底`);
  }
});

test('图片统一使用 aspectFit，避免拉伸变形', () => {
  const pages = [
    'pages/equipment/equipment',
    'pages/muscle/muscle',
    'pages/fatloss/fatloss',
    'pages/equipment-detail/equipment-detail'
  ];
  for (const p of pages) {
    const wxml = read(`${p}.wxml`);
    const images = [...wxml.matchAll(/<image[^>]*>/g)].map((m) => m[0]);
    for (const img of images) {
      assert.ok(/mode="aspectFit"/.test(img), `${p} 图片未使用 aspectFit`);
    }
  }
});

test('列表图片启用懒加载', () => {
  for (const p of ['pages/equipment/equipment', 'pages/muscle/muscle', 'pages/fatloss/fatloss']) {
    const wxml = read(`${p}.wxml`);
    const images = [...wxml.matchAll(/<image[^>]*>/g)].map((m) => m[0]);
    for (const img of images) {
      assert.ok(/lazy-load/.test(img), `${p} 列表图片应启用 lazy-load`);
    }
  }
});

test('收藏列表为空时提供引导操作', () => {
  const wxml = read('pages/my/my.wxml');
  assert.ok(/还没有收藏的器械/.test(wxml), '应有空状态文案');
  assert.ok(/onGoEquipment/.test(wxml), '应提供跳转器械页操作');
});

test('详情页：未找到器械时不出现空白页', () => {
  const wxml = read('pages/equipment-detail/equipment-detail.wxml');
  assert.ok(/未找到该器械/.test(wxml), '应有未找到提示');
  assert.ok(/返回器械列表/.test(wxml), '应提供返回操作');
});

test('教学内容缺失时展示待补充状态', () => {
  const wxml = read('pages/equipment-detail/equipment-detail.wxml');
  const pendingCount = (wxml.match(/待补充/g) || []).length;
  assert.ok(pendingCount >= 5, '各区块均应有待补充状态');
});

// ---------- 收藏与性能 ----------

test('收藏：防连点保护', () => {
  for (const p of ['pages/equipment/equipment', 'pages/equipment-detail/equipment-detail']) {
    const js = read(`${p}.js`);
    assert.ok(/_favBusy/.test(js), `${p} 应有防连点保护`);
  }
});

test('收藏：单条更新避免整表重渲染', () => {
  const js = read('pages/equipment/equipment.js');
  assert.ok(/equipments\[\$\{index\}\]\.isFav/.test(js), '应按索引局部更新');
});

test('收藏：切换后给出即时反馈', () => {
  const js = read('pages/equipment/equipment.js');
  assert.ok(/toggleFavoriteWithFeedback/.test(js), '应使用统一反馈工具');
});

// ---------- 反馈工具 ----------

function mockStorage() {
  const store = new Map();
  return {
    getStorageSync: (k) => store.get(k),
    setStorageSync: (k, v) => store.set(k, v)
  };
}

test('反馈工具：wx 不可用时安全降级', () => {
  const original = globalThis.wx;
  delete globalThis.wx;
  assert.strictEqual(feedback.haptic(), false);
  assert.strictEqual(feedback.toast('测试'), false);
  const storage = mockStorage();
  const result = feedback.toggleFavoriteWithFeedback(storage, 'a');
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.isFav, true);
  assert.strictEqual(favorites.isFavorite(storage, 'a'), true);
  if (original) globalThis.wx = original;
});

test('反馈工具：wx 可用时触发触觉与提示', () => {
  const calls = { vibrate: 0, toasts: [] };
  globalThis.wx = {
    vibrateShort: () => { calls.vibrate += 1; },
    showToast: (options) => { calls.toasts.push(options.title); }
  };
  const storage = mockStorage();
  const result = feedback.toggleFavoriteWithFeedback(storage, 'b');
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.isFav, true);
  assert.strictEqual(calls.vibrate, 1);
  assert.deepStrictEqual(calls.toasts, ['已收藏']);
  delete globalThis.wx;
});

test('反馈工具：接口抛错时不阻断操作', () => {
  globalThis.wx = {
    vibrateShort: () => { throw new Error('boom'); },
    showToast: () => { throw new Error('boom'); }
  };
  const storage = mockStorage();
  let result;
  assert.doesNotThrow(() => { result = feedback.toggleFavoriteWithFeedback(storage, 'c'); });
  assert.strictEqual(result.ok, true);
  assert.strictEqual(result.isFav, true);
  delete globalThis.wx;
});

test('反馈工具：本地保存失败时提示失败且不点亮收藏', () => {
  const calls = { vibrate: 0, toasts: [] };
  globalThis.wx = {
    vibrateShort: () => { calls.vibrate += 1; },
    showToast: (options) => { calls.toasts.push(options.title); }
  };
  const broken = {
    getStorageSync: () => [],
    setStorageSync: () => { throw new Error('quota exceeded'); }
  };
  const result = feedback.toggleFavoriteWithFeedback(broken, 'chest-press');
  assert.strictEqual(result.ok, false);
  assert.strictEqual(result.isFav, false);
  assert.strictEqual(calls.vibrate, 0, '失败时不应给出成功触觉反馈');
  assert.deepStrictEqual(calls.toasts, ['收藏保存失败']);
  delete globalThis.wx;
});

test('详情页：肌群示意图左侧、肌群标签填满右侧', () => {
  const wxml = read('pages/equipment-detail/equipment-detail.wxml');
  const blockIdx = wxml.indexOf('muscle-block');
  const mapIdx = wxml.indexOf('muscle-map');
  const infoIdx = wxml.indexOf('muscle-info');
  assert.ok(blockIdx > -1, '应有左右两栏容器');
  assert.ok(mapIdx > -1 && infoIdx > -1, '应有示意图与文字两栏');
  assert.ok(mapIdx < infoIdx, '示意图应在文字左侧');

  const wxss = read('pages/equipment-detail/equipment-detail.wxss');
  const block = wxss.slice(wxss.indexOf('.muscle-block {'));
  assert.ok(block.slice(0, block.indexOf('}')).indexOf('display: flex') !== -1, '两栏应为弹性布局');
  const info = wxss.slice(wxss.indexOf('.muscle-info {'));
  const infoBody = info.slice(0, info.indexOf('}'));
  assert.ok(infoBody.indexOf('flex: 1') !== -1, '文字栏应占满右侧剩余空间');
  assert.ok(infoBody.indexOf('padding-left') !== -1, '文字栏应与示意图留出间距');
});

test('详情页：肌群示意图位于主要肌群上方且宽度为页面一半', () => {
  const wxml = read('pages/equipment-detail/equipment-detail.wxml');
  const mapIdx = wxml.indexOf('muscle-map');
  const labelIdx = wxml.indexOf('主要锻炼肌群');
  assert.ok(mapIdx > -1 && labelIdx > -1, '应同时存在肌群图与肌群标签');
  assert.ok(mapIdx < labelIdx, '肌群示意图应在「主要锻炼肌群」上方');

  const wxss = read('pages/equipment-detail/equipment-detail.wxss');
  const block = wxss.slice(wxss.indexOf('.muscle-map {'));
  const body = block.slice(0, block.indexOf('}'));
  assert.ok(body.indexOf('width: 50%') !== -1, '肌群示意图宽度应为页面一半');
  assert.ok(body.indexOf('padding-bottom: 50%') !== -1, '应用 padding 撑出正方形高度');
  const imgBlock = wxss.slice(wxss.indexOf('.muscle-map-img {'));
  const img = imgBlock.slice(0, imgBlock.indexOf('}'));
  assert.ok(img.indexOf('width: 100%') !== -1, '图片应撑满容器宽度');
  assert.ok(img.indexOf('height: 100%') !== -1, '图片必须有确定高度（小程序不支持 height:auto）');
  assert.ok(img.indexOf('height: auto') === -1, '不应使用 height:auto');
});

test('增肌页：按部位隐藏指定器械（不影响器械库）', () => {
  const js = read('pages/muscle/muscle.js');
  const expect = {
    chest: ['cable-crossover', 'pull-up-dip-tower'],
    back: ['smith-machine', 'power-rack', 'cable-crossover'],
    shoulder: ['cable-crossover'],
    arm: ['bench-press-rack', 'incline-bench']
  };
  for (const [part, ids] of Object.entries(expect)) {
    const start = js.indexOf(part + ': [');
    const line = js.slice(start, js.indexOf(']', start));
    for (const id of ids) {
      assert.ok(line.includes(id), `${part}: 应排除 ${id}`);
    }
  }
  assert.ok(js.includes('excludes.indexOf(eq.id) === -1'), '应按排除清单过滤');
  const eq = require('../data/equipments.js');
  for (const id of ['cable-crossover', 'pull-up-dip-tower', 'smith-machine', 'power-rack', 'bench-press-rack', 'incline-bench']) {
    assert.ok(eq.equipments.some((e) => e.id === id), `器械库仍应保留 ${id}`);
  }
});

test('新手入门指南：内容统一在 data/guide.js，两处页面共用', () => {
  const guide = require('../data/guide.js');
  // 数据源：5 步 + 5 条 FAQ
  assert.strictEqual(guide.STEPS.length, 5, '应有 5 步使用指南');
  assert.strictEqual(guide.FAQS.length, 5, '应有 5 条常见问题');

  const joined = JSON.stringify(guide);
  for (const q of ['器械有人在使用怎么办', '人多社恐怎么办', '练错了会不会很丢人', '不知道该练什么', '器械不会调怎么办']) {
    assert.ok(joined.includes(q), `应包含问题「${q}」`);
  }
  assert.ok(/上前询问/.test(joined) && /搭子/.test(joined), '答案应给出具体建议');
  assert.ok(joined.includes('轻重量') && joined.includes('大肌群') && joined.includes('器械调整方法'),
    '三条答案应分别给出具体建议');

  // 内嵌列表：5 步 + 5 问答，编号连续 1-10
  const inline = guide.toInlineList();
  assert.strictEqual(inline.length, 10, '内嵌列表应为 10 条');
  assert.strictEqual(inline[0].slice(0, 2), '1.');
  assert.strictEqual(inline[9].slice(0, 3), '10.');

  // 两个页面都引用同一数据源，不再各自硬编码
  for (const p of ['pages/my/guide/guide.js', 'pages/my/my.js']) {
    const src = fs.readFileSync(path.join(root, p), 'utf8');
    assert.ok(src.includes('guide.js'), `${p} 应引用 data/guide.js`);
    assert.ok(!/器械有人在使用怎么办/.test(src), `${p} 不应再硬编码指南文案`);
  }

  const wxml = fs.readFileSync(path.join(root, 'pages/my/guide/guide.wxml'), 'utf8');
  assert.ok(/faq-q/.test(wxml) && /faq-a/.test(wxml), '问答应区分标题与内容');
});

test('关于上电GYM：展示联系邮箱并支持点击复制', () => {
  const js = fs.readFileSync(path.join(root, 'pages/my/my.js'), 'utf8');
  assert.ok(js.includes('19916576769@163.com'), '应包含联系邮箱');
  assert.ok(js.includes('若有任何问题，欢迎来私信邮箱'), '应有联系说明文案');
  assert.ok(js.includes('如果现在的你很迷茫，来健身吧'), '应有鼓励文案');
  assert.ok(/onCopyEmail\s*\(/.test(js), '应实现复制邮箱方法');
  assert.ok(/setClipboardData/.test(js), '复制应写入剪贴板');
  const wxml = fs.readFileSync(path.join(root, 'pages/my/my.wxml'), 'utf8');
  assert.ok(/aboutEmail/.test(wxml), '模板应渲染邮箱');
  assert.ok(/onCopyEmail/.test(wxml), '邮箱应绑定复制事件');
  assert.ok(/hover-class=/.test(wxml.slice(wxml.indexOf('about-email'), wxml.indexOf('about-email') + 300)),
    '邮箱点击应有按下反馈');
});

test('TabBar 点击响应：乐观更新 + 防抖 + 失败回滚', () => {
  const js = read('custom-tab-bar/index.js');
  // 乐观更新：setData selected 必须在 switchTab 之前
  const setIdx = js.indexOf('setData({ selected: index })');
  const switchIdx = js.indexOf('wx.switchTab');
  assert.ok(setIdx > -1, '点击应立即更新选中态（乐观更新）');
  assert.ok(switchIdx > setIdx, '应先切高亮再 switchTab，避免「点了没反应」');
  // 防抖锁
  assert.ok(/_switching/.test(js), '应有切换防抖锁，避免连点触发多次 switchTab');
  // 失败回滚
  assert.ok(/fail\s*\(\)/.test(js) || /fail\s*:/.test(js), 'switchTab 失败应回滚选中态');
  assert.ok(/selected: prev/.test(js), '失败回滚应恢复到原选中项');
});

test('TabBar 按下反馈：hover-stay-time 不小于 100ms', () => {
  const wxml = read('custom-tab-bar/index.wxml');
  const m = wxml.match(/hover-stay-time="(\d+)"/);
  assert.ok(m, 'tab 应有 hover-stay-time');
  assert.ok(Number(m[1]) >= 100, `按下反馈应足够长（≥100ms），当前 ${m[1]}ms`);
});

test('tab 页云同步延后触发，不阻塞切换渲染', () => {
  for (const p of ['pages/equipment/equipment', 'pages/my/my']) {
    const js = read(`${p}.js`);
    const m = js.match(/onShow\(\)[\s\S]{0,600}/);
    assert.ok(m, `${p} 应有 onShow`);
    assert.ok(/setTimeout\(/.test(m[0]), `${p} 的云同步应延后触发，避免切 tab 卡顿`);
  }
});

test('代码健壮性：图片失败状态保留、搜索防抖、定时器清理', () => {
  // 图片加载失败状态不应在列表重建时被重置（避免反复重试闪烁）
  for (const p of ['pages/equipment/equipment', 'pages/my/my']) {
    const js = read(`${p}.js`);
    assert.ok(/_imgErrorMap/.test(js), `${p} 应记录图片加载失败状态`);
    assert.ok(!/imgError: false/.test(js.replace(/_imgErrorMap[^}]*}/g, '')), `${p} 列表重建不应硬编码 imgError: false`);
  }

  // 搜索输入应防抖，避免逐字全量重算
  const eq = read('pages/equipment/equipment.js');
  assert.ok(/clearTimeout\(this\._searchTimer\)/.test(eq), '搜索输入应有防抖');
  assert.ok(/onUnload\(\)/.test(eq), '页面卸载应清理定时器');

  // 各页面云同步应延后，避免阻塞首屏渲染
  for (const p of ['pages/equipment/equipment', 'pages/my/my', 'pages/equipment-detail/equipment-detail']) {
    const js = read(`${p}.js`);
    const onShow = js.slice(js.indexOf('onShow()'), js.indexOf('onShow()') + 500);
    assert.ok(/setTimeout\(/.test(onShow), `${p} 云同步应延后触发`);
  }
});

test('增肌页不展示无动作的空部位', () => {
  const js = read('pages/muscle/muscle.js');
  assert.ok(/filter\(\(g\) => \(g\.actions \|\| \[\]\)\.length > 0\)/.test(js),
    '应过滤掉没有训练动作的部位');
});

// ---------- 渲染性能 ----------
test('列表视图模型：只下发卡片所需字段，不带教学长文本', () => {
  const { toEquipmentItem } = require('../utils/list-item.js');
  const all = require('../data/equipments.js').equipments;
  const eq = all[0];
  const item = toEquipmentItem(eq, true, false);
  const allowed = ['id', 'name', 'mainMuscles', 'thumb', 'image', 'isFav', 'imgError'];
  assert.deepStrictEqual(Object.keys(item).sort(), allowed.slice().sort(), '列表项字段应与模板一致');
  for (const heavy of ['actionSteps', 'commonMistakes', 'safetyTips', 'adjustmentSteps', 'description', 'aliases']) {
    assert.ok(!(heavy in item), `列表项不应携带 ${heavy}（会放大 setData 数据量）`);
  }
  assert.strictEqual(item.isFav, true, '收藏态应透传');
  assert.strictEqual(item.imgError, false, '失败态应透传');

  // 全量列表的传输体积应远小于原始数据（改造前约 30KB）
  const payload = JSON.stringify(all.map((e) => toEquipmentItem(e, false, false)));
  const kb = payload.length / 1024;
  assert.ok(kb < 8, `列表 setData 数据量应小于 8KB，当前 ${kb.toFixed(1)}KB`);
});

test('器械页：渲染有签名短路，首次只 setData 一次', () => {
  const js = read('pages/equipment/equipment.js');
  assert.ok(/_isRenderFresh/.test(js), '应有渲染签名判断，避免切页时无谓重渲染');
  assert.ok(/_renderedSig/.test(js), '应记录上次渲染签名');
  assert.ok(/_markRendered/.test(js), '收藏变化后应刷新签名');
  // 首次进入 onLoad 只有一次 setData（分类+热门+列表一次到位）
  const onLoad = js.slice(js.indexOf('onLoad()'), js.indexOf('onUnload()'));
  const setDataCount = (onLoad.match(/this\.setData\(/g) || []).length;
  assert.strictEqual(setDataCount, 1, `onLoad 应只 setData 一次，当前 ${setDataCount} 次`);
  // 云同步回调必须强制刷新，否则签名相同会漏掉云端合并后的变化
  assert.ok(/_render\(true\)/.test(js), '云同步合并后应强制重渲染');
});

test('增肌页：展开分组只更新变化的布尔值，不重建整表', () => {
  const js = read('pages/muscle/muscle.js');
  const toggle = js.slice(js.indexOf('onToggleGroup'), js.indexOf('onOpenDetail'));
  assert.ok(!/groups:\s*this\.data\.groups\.map/.test(toggle), '展开分组不应整表重建（会让所有分组重新 diff）');
  assert.ok(/groups\[\$\{i\}\]\.expanded/.test(toggle), '应用局部路径更新展开态');
});

test('TabBar：挂载时按当前路由校正选中项，避免切换时闪错高亮', () => {
  const js = read('custom-tab-bar/index.js');
  assert.ok(/lifetimes/.test(js) && /attached\(\)/.test(js), '应在 attached 时校正选中项');
  assert.ok(/_syncFromRoute/.test(js), '应实现按路由同步选中项');
  assert.ok(/getCurrentPages/.test(js), '应读取当前页面路由');

  // 四个 tab 页的 onShow 只在选中项真的变化时才 setData
  for (const [name, idx] of Object.entries({ equipment: 0, muscle: 1, fatloss: 2, my: 3 })) {
    const page = read(`pages/${name}/${name}.js`);
    assert.ok(new RegExp(`selected !== ${idx}`).test(page), `${name} 页应判断选中项是否已正确，避免重复 setData`);
  }
});

test('按下反馈：使用独立快时长，且快于展开/淡入的状态过渡', () => {
  const wxss = fs.readFileSync(path.join(root, 'app.wxss'), 'utf8');
  const pressMatch = wxss.match(/--dur-press:\s*(\d+)ms/);
  const durMatch = wxss.match(/--dur:\s*(\d+)ms/);
  assert.ok(pressMatch, '应定义按下反馈专用时长 --dur-press');
  assert.ok(durMatch, '应保留状态过渡时长 --dur');
  const press = Number(pressMatch[1]);
  const dur = Number(durMatch[1]);
  assert.ok(press < dur, `按下反馈应快于状态过渡（当前 ${press}ms vs ${dur}ms）`);
  assert.ok(press <= 120, `按下反馈不宜超过 120ms，否则手感迟钝（当前 ${press}ms）`);

  // 列表卡片的按下变色应使用快时长
  const cardBlock = wxss.slice(wxss.indexOf('.row-card {'), wxss.indexOf('.row-card {') + 300);
  assert.ok(cardBlock.includes('--dur-press'), '.row-card 按下变色应用 --dur-press');
  // 展开淡入仍用原时长
  const detailBlock = wxss.slice(wxss.indexOf('.row-detail {'), wxss.indexOf('.row-detail {') + 260);
  assert.ok(/animation:\s*fadeIn var\(--dur\)/.test(detailBlock), '展开淡入应保持 --dur');
});
