/**
 * 生成当前代码的静态预览，用于截图核对 UI
 * 用法：node scripts/build-preview.js
 * 输出：docs/preview/after-*.html
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const outDir = path.join(root, 'docs', 'preview');
const equipmentsData = require(path.join(root, 'data', 'equipments.js'));
const muscleData = require(path.join(root, 'data', 'muscle_training.js'));
const fatlossData = require(path.join(root, 'data', 'fatloss.js'));
const { buildDetailView } = require(path.join(root, 'utils', 'detail.js'));
const { queryEquipments, popularEquipments } = require(path.join(root, 'utils', 'search.js'));

const css = `
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: #EDEDED; font-family: -apple-system, "Helvetica Neue", "PingFang SC", "Microsoft YaHei", sans-serif; padding: 16px; }
.phone { width: 375px; height: 780px; background: #fff; display: flex; flex-direction: column; overflow: hidden; }
.statusbar { height: 28px; flex-shrink: 0; }
.navbar { height: 44px; line-height: 44px; text-align: center; font-size: 16px; font-weight: 600; border-bottom: 1px solid #E8E8E8; flex-shrink: 0; position: relative; }
.navbar .back { position: absolute; left: 12px; top: 0; font-size: 20px; }
.content { flex: 1; overflow: hidden; padding: 12px 16px 36px; }
.section-head { font-size: 16px; font-weight: 700; margin: 12px 0 10px; }
.brand { margin: 8px 0 16px; }
.brand-name { font-size: 24px; font-weight: 800; letter-spacing: 1px; }
.brand-slogan { margin-top: 4px; font-size: 11px; letter-spacing: 1px; color: #777; }
.search-box { display: flex; align-items: center; background: #F5F5F5; border-radius: 999px; padding: 9px 14px; margin: 4px 0 12px; }
.search-icon { width: 13px; height: 13px; border: 1.5px solid #999; border-radius: 50%; margin-right: 8px; }
.search-input { flex: 1; font-size: 14px; color: #999; }
.search-clear { width: 20px; height: 20px; border-radius: 50%; background: #D8D8D8; color: #fff; font-size: 12px; line-height: 20px; text-align: center; }
.result-count { font-size: 12px; color: #777; margin-bottom: 12px; }
.chip-row { white-space: nowrap; overflow: hidden; margin-bottom: 12px; }
.chip { display: inline-block; padding: 6px 14px; margin-right: 8px; font-size: 13px; background: #F5F5F5; border-radius: 999px; }
.chip-active { background: #000; color: #fff; }
.popular-row { white-space: nowrap; overflow: hidden; margin-bottom: 12px; }
.popular-card { display: inline-block; width: 100px; margin-right: 12px; background: #F5F5F5; border-radius: 8px; padding: 12px; box-sizing: border-box; vertical-align: top; }
.popular-img { height: 76px; background: #fff; border-radius: 4px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #bbb; }
.popular-name { margin-top: 8px; font-size: 13px; font-weight: 600; text-align: center; }
.row-card { display: flex; align-items: center; background: #F5F5F5; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px; }
.row-img { width: 56px; height: 56px; flex-shrink: 0; background: #fff; border-radius: 4px; margin-right: 12px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #bbb; }
.row-main { flex: 1; min-width: 0; }
.row-title { font-size: 15px; font-weight: 700; }
.row-sub { margin-top: 3px; font-size: 12px; color: #777; }
.fav { font-size: 17px; color: #bbb; margin-left: 6px; }
.row-arrow { width: 8px; height: 8px; flex-shrink: 0; margin-left: 8px; border-right: 1.5px solid #999; border-bottom: 1.5px solid #999; transform: rotate(-45deg); }
.row-arrow.open { transform: rotate(45deg); }
.row-detail { background: #F5F5F5; border-radius: 8px; padding: 2px 14px 12px; margin: -6px 0 12px; }
.divider { height: 1px; background: #E8E8E8; margin: 12px 0; }
.card { background: #F5F5F5; border-radius: 8px; padding: 12px 14px; margin-bottom: 12px; }
.block-text { font-size: 13px; line-height: 1.7; margin-bottom: 3px; }
.correct { color: #777; }
.tag { display: inline-block; font-size: 12px; background: #F5F5F5; border-radius: 999px; padding: 4px 12px; margin: 0 6px 6px 0; }
.sub-head { font-size: 13px; font-weight: 700; margin: 12px 0 8px; }
.equip-row { display: flex; align-items: center; background: #fff; border-radius: 4px; padding: 8px 12px; margin-bottom: 8px; }
.equip-row-img { width: 44px; height: 44px; flex-shrink: 0; background: #F5F5F5; border-radius: 4px; margin-right: 12px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #bbb; }
.equip-row-main { flex: 1; min-width: 0; }
.equip-row-name { font-size: 14px; font-weight: 600; }
.equip-row-sub { margin-top: 2px; font-size: 12px; color: #777; }
.pending { font-size: 13px; color: #999; }
.tabbar { height: 52px; border-top: 1px solid #E8E8E8; display: flex; flex-shrink: 0; }
.tab { flex: 1; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #777; }
.tab.active { color: #111; font-weight: 700; }
.hero { background: #F5F5F5; border-radius: 8px; height: 180px; display: flex; align-items: center; justify-content: center; font-size: 12px; color: #bbb; margin-bottom: 12px; }
.title-row { display: flex; align-items: center; justify-content: space-between; }
.detail-name { font-size: 20px; font-weight: 700; }
.fav-btn { font-size: 12px; color: #777; background: #F5F5F5; border-radius: 999px; padding: 6px 14px; }
.fav-btn-active { color: #fff; background: #000; }
.detail-desc { margin-top: 6px; font-size: 13px; color: #777; line-height: 1.7; }
.muscle-row { margin-top: 12px; }
.muscle-label { font-size: 12px; color: #777; margin-bottom: 6px; }
.note { margin-top: 10px; font-size: 11px; color: #999; line-height: 1.6; }
.step-card { display: flex; background: #F5F5F5; border-radius: 8px; padding: 12px; margin-bottom: 12px; }
.step-img { width: 84px; height: 84px; flex-shrink: 0; background: #fff; border-radius: 4px; margin-right: 12px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #bbb; }
.step-name { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
.step-desc { font-size: 13px; line-height: 1.7; }
.mistake { margin-bottom: 6px; }
.action { display: flex; background: #fff; border-radius: 4px; padding: 10px; margin-bottom: 8px; }
.action-img { width: 60px; height: 60px; flex-shrink: 0; background: #F5F5F5; border-radius: 4px; margin-right: 10px; display: flex; align-items: center; justify-content: center; font-size: 10px; color: #bbb; }
.action-name { font-size: 14px; font-weight: 700; margin-bottom: 4px; }
.action-tips { font-size: 12px; line-height: 1.7; }
.group-intro { font-size: 13px; color: #777; margin-bottom: 10px; }
.empty { text-align: center; color: #777; font-size: 13px; padding: 36px 0 12px; line-height: 1.7; }
.empty-action { display: inline-block; margin-top: 8px; padding: 8px 20px; font-size: 13px; color: #111; background: #F5F5F5; border-radius: 999px; }
.entry-icon { width: 22px; height: 22px; flex-shrink: 0; margin-right: 12px; border: 1.5px solid #111; border-radius: 4px; }
`;

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

function page(title, { back = false, tabbar = false, activeIndex = 0, body }) {
  const tabs = ['器械', '增肌', '减脂', '我的']
    .map((t, i) => `<div class="tab ${i === activeIndex ? 'active' : ''}">${t}</div>`).join('');
  return `<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>${title}</title><style>${css}</style></head><body>
<div class="phone">
  <div class="statusbar"></div>
  <div class="navbar">${back ? '<span class="back">‹</span>' : ''}${title}</div>
  <div class="content">${body}</div>
  ${tabbar ? `<div class="tabbar">${tabs}</div>` : ''}
</div></body></html>`;
}

function equipCard(eq) {
  return `<div class="row-card">
    <div class="row-img">图片</div>
    <div class="row-main">
      <div class="row-title">${esc(eq.name)}<span class="fav">☆</span></div>
      <div class="row-sub">主要肌群：${esc(eq.mainMuscles[0])}</div>
    </div>
    <div class="row-arrow"></div>
  </div>`;
}

function equipmentHtml() {
  const list = queryEquipments(equipmentsData.equipments, {});
  const popular = popularEquipments(equipmentsData.equipments);
  const chips = (items) => items.map((i, idx) => `<div class="chip ${idx === 0 ? 'chip-active' : ''}">${esc(i.name)}</div>`).join('');
  const parts = [{ id: 'all', name: '全部' }].concat(equipmentsData.bodyParts);
  const types = [{ id: 'all', name: '全部' }].concat(equipmentsData.types);

  return `<div class="search-box"><div class="search-icon"></div><div class="search-input">搜索器械名称...</div></div>
  <div class="section-head">肌肉部位</div><div class="chip-row">${chips(parts)}</div>
  <div class="section-head">器械类型</div><div class="chip-row">${chips(types)}</div>
  <div class="section-head">热门器械</div>
  <div class="popular-row">${popular.map((eq) => `<div class="popular-card"><div class="popular-img">图片</div><div class="popular-name">${esc(eq.name)}</div></div>`).join('')}</div>
  <div class="row-card"><div class="row-main"><div class="row-title">新手入门指南</div><div class="row-sub">第一次来健身房？先看这里</div></div><div class="row-arrow"></div></div>
  <div class="section-head">全部器械</div>
  ${list.map(equipCard).join('')}`;
}

function detailHtml(view) {
  const tags = (list) => list.map((m) => `<span class="tag">${esc(m)}</span>`).join('') || '<span class="pending">待补充</span>';
  return `
  <div class="hero">器械主图</div>
  <div class="title-row"><div class="detail-name">${esc(view.name)}</div><div class="fav-btn fav-btn-active">★ 已收藏</div></div>
  <div class="detail-desc">${esc(view.description)}</div>
  <div class="muscle-row"><div class="muscle-label">主要锻炼肌群</div>${tags(view.mainMuscles)}</div>
  <div class="muscle-row"><div class="muscle-label">辅助锻炼肌群</div>${tags(view.secondaryMuscles)}</div>
  <div class="note">教学内容为通用说明，使用前请以器械铭牌与现场实际调整方式为准。</div>
  <div class="section-head">器械调整方法</div>
  <div class="card">${view.adjustment.steps.map((s, i) => `<div class="block-text">${i + 1}. ${esc(s)}</div>`).join('')}</div>
  <div class="section-head">正确动作教学</div>
  ${view.actions.steps.map((s) => `<div class="step-card"><div class="step-img">动作图</div><div><div class="step-name">${s.index}. ${esc(s.name)}</div><div class="step-desc">${esc(s.description)}</div></div></div>`).join('')}`;
}

function muscleHtml() {
  return muscleData.muscleGroups.map((g, i) => {
    const expanded = i === 0;
    const eqs = equipmentsData.equipments.filter((e) => (e.bodyParts || []).indexOf(g.id) !== -1);
    const eqHtml = eqs.length
      ? eqs.map((e) => `<div class="equip-row"><div class="equip-row-img">图片</div><div class="equip-row-main"><div class="equip-row-name">${esc(e.name)}</div><div class="equip-row-sub">主要肌群：${esc(e.mainMuscles[0])}</div></div><div class="row-arrow"></div></div>`).join('')
      : '<div class="pending">该部位的器械待现场核对后补充</div>';
    const actionHtml = (g.actions || []).length
      ? g.actions.map((a) => `<div class="action"><div class="action-img">动作图</div><div><div class="action-name">${esc(a.name)}</div><div class="action-tips">${esc(a.tips)}</div></div></div>`).join('')
      : '<div class="pending">该部位暂无动作内容</div>';
    const detail = expanded ? `<div class="row-detail"><div class="divider"></div>
      <div class="group-intro">${esc(g.intro)}</div>
      <div class="sub-head">相关器械</div>${eqHtml}
      <div class="sub-head">训练动作</div>${actionHtml}</div>` : '';
    return `<div class="row-card"><div class="row-img">图片</div><div class="row-main"><div class="row-title">${esc(g.name)}</div></div><div class="row-arrow ${expanded ? 'open' : ''}"></div></div>${detail}`;
  }).join('');
}

function fatlossHtml() {
  const row = (title, sub, withImg) => `<div class="row-card">${withImg ? '<div class="row-img">图片</div>' : ''}<div class="row-main"><div class="row-title">${esc(title)}</div><div class="row-sub">${esc(sub)}</div></div><div class="row-arrow"></div></div>`;
  return `<div class="section-head">减脂基础知识</div>${row(fatlossData.basics.title, fatlossData.basics.subtitle, false)}
  <div class="section-head">有氧运动方式</div>
  ${fatlossData.cardioGuide.map((c) => row(c.title, c.subtitle, true)).join('')}
  <div class="section-head">训练建议</div>${row(fatlossData.tips.title, fatlossData.tips.subtitle, false)}`;
}

function myHtml() {
  return ['我的收藏', '使用指南', '关于上电GYM']
    .map((t) => `<div class="row-card"><div class="entry-icon"></div><div class="row-main"><div class="row-title">${t}</div></div><div class="row-arrow"></div></div>`)
    .join('');
}

function favoritesHtml() {
  return '<div class="empty">还没有收藏的器械<div><div class="empty-action">去器械页看看</div></div></div>';
}

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const view = buildDetailView(equipmentsData.equipments[0]);
const screens = [
  ['equipment', '上电GYM', { tabbar: true, activeIndex: 0, body: equipmentHtml() }],
  ['equipment-detail', view.name, { back: true, body: detailHtml(view) }],
  ['muscle', '上电GYM', { tabbar: true, activeIndex: 1, body: muscleHtml() }],
  ['fatloss', '上电GYM', { tabbar: true, activeIndex: 2, body: fatlossHtml() }],
  ['my', '上电GYM', { tabbar: true, activeIndex: 3, body: myHtml() }],
  ['favorites', '我的收藏', { back: true, body: favoritesHtml() }]
];

for (const [name, title, opts] of screens) {
  fs.writeFileSync(path.join(outDir, `after-${name}.html`), page(title, opts), 'utf8');
}
console.log('generated', screens.length, 'after previews');
