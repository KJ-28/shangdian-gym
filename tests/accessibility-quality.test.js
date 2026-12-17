const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

function cssRule(wxss, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = wxss.match(new RegExp(`(?:^|\\n)\\s*${escaped}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `缺少样式规则 ${selector}`);
  return match[1];
}

function rpxValue(block, property) {
  const match = block.match(new RegExp(`(?:^|[;\\s])${property}\\s*:\\s*(\\d+)rpx`));
  assert.ok(match, `缺少 ${property} 的 rpx 值`);
  return Number(match[1]);
}

function luminance(hex) {
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const linear = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

test('文本设计令牌在白色与卡片背景上达到 4.5:1 对比度', () => {
  const wxss = read('app.wxss');
  const token = (name) => {
    const match = wxss.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`));
    assert.ok(match, `缺少颜色令牌 ${name}`);
    return match[1];
  };
  const backgrounds = [token('--c-bg'), token('--c-card')];
  for (const name of ['--c-text', '--c-text-sub', '--c-text-muted']) {
    for (const bg of backgrounds) {
      assert.ok(contrast(token(name), bg) >= 4.5, `${name} 在 ${bg} 上对比度不足`);
    }
  }
  assert.ok(contrast('#666666', '#FFFFFF') >= 4.5, '底部未选中 Tab 文案应可读');
  assert.ok(contrast('#FFFFFF', '#666666') >= 4.5, '搜索清空图标应有足够对比度');
});

test('触控热区：返回、清空、收藏星标、筛选 chip 等至少约 44px', () => {
  const app = read('app.wxss');
  const nav = read('components/nav-bar/index.wxss');
  const equipment = read('pages/equipment/equipment.wxss');
  const my = read('pages/my/my.wxss');
  const tab = read('custom-tab-bar/index.wxss');
  const check = (wxss, selector, props) => {
    const block = cssRule(wxss, selector);
    for (const prop of props) {
      assert.ok(rpxValue(block, prop) >= 88, `${selector} 的 ${prop} 应不小于 88rpx`);
    }
  };
  check(nav, '.nav-back', ['width', 'height']);
  assert.match(nav, /\.nav-back-icon\s*\{[^}]*width:\s*20rpx/, '箭头视觉尺寸可保持轻巧，但热区由父容器提供');
  check(app, '.search-clear', ['width', 'height']);
  check(app, '.fav', ['width', 'height']);
  check(app, '.empty-action', ['min-height']);
  check(equipment, '.chip', ['min-height']);
  check(my, '.about-email', ['min-height']);
  check(tab, '.tab', ['height']);
});

test('筛选 chip 与底部 Tab 向读屏暴露选中状态', () => {
  const equipment = read('pages/equipment/equipment.wxml');
  for (const handler of ['onBodyPartTap', 'onTypeTap']) {
    const tag = [...equipment.matchAll(new RegExp(`<view[^>]*bindtap="${handler}"[^>]*>`, 'g'))].map((m) => m[0])[0];
    assert.ok(tag, `缺少 ${handler} 控件`);
    assert.match(tag, /aria-checked="\{\{[^}]+\}\}"/, `${handler} 应动态暴露 aria-checked`);
    assert.match(tag, /已选中/, `${handler} 的无障碍名称应包含选中态`);
  }
  const tab = read('custom-tab-bar/index.wxml');
  assert.match(tab, /aria-role="tablist"/);
  const tabTag = tab.match(/<view[^>]*bindtap="onTap"[^>]*>/s)[0];
  assert.match(tabTag, /aria-role="tab"/);
  assert.match(tabTag, /aria-selected="\{\{selected === index\}\}"/);
  assert.match(tabTag, /aria-label="\{\{/);
  assert.ok(tabTag.includes('已选中'), '选中项的无障碍名称应包含选中态');
});

test('可展开卡片向读屏暴露 aria-expanded', () => {
  const targets = [
    ['pages/muscle/muscle.wxml', 'onToggleGroup'],
    ['pages/my/my.wxml', 'onToggle'],
    ['pages/fatloss/fatloss.wxml', 'onToggle']
  ];
  for (const [file, handler] of targets) {
    const wxml = read(file);
    const tags = [...wxml.matchAll(new RegExp(`<view[^>]*bindtap="${handler}"[^>]*>`, 'g'))].map((m) => m[0]);
    assert.ok(tags.length > 0, `${file} 应有可展开控件`);
    for (const tag of tags) {
      assert.match(tag, /aria-expanded="\{\{[^}]+\}\}"/, `${file} 的展开控件应动态绑定 aria-expanded`);
      assert.match(tag, /aria-role="button"/, `${file} 应保留按钮语义`);
    }
  }
});

test('页面 WXSS 不再重复导入已经全局生效的 app.wxss', () => {
  const pages = ['equipment', 'equipment-detail', 'muscle', 'fatloss', 'my'];
  const files = pages.map((page) => `pages/${page}/${page}.wxss`).concat('pages/my/guide/guide.wxss');
  for (const file of files) {
    assert.ok(!/@import\s+["'][^"']*app\.wxss["']/.test(read(file)), `${file} 不应重复导入 app.wxss`);
  }
  assert.ok(read('app.wxss').includes('page {'), '全局令牌仍应通过 app.wxss 生效');
});
