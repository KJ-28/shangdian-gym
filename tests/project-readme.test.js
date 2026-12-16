/**
 * 公开项目展示的回归测试：README、真实截图、CI 与数量声明保持一致。
 */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const readmePath = path.join(root, 'README.md');
const readme = fs.readFileSync(readmePath, 'utf8');
const screenshotsDir = path.join(root, 'docs', 'screenshots');

const equipmentsData = require('../data/equipments.js');
const { muscleGroups } = require('../data/muscle_training.js');

const equipmentCount = equipmentsData.equipments.length;
const bodyPartCount = equipmentsData.bodyParts.length;
const actionCount = muscleGroups.reduce((sum, group) => sum + (group.actions || []).length, 0);
const stepCount = equipmentsData.equipments.reduce(
  (sum, item) => sum + (item.actionSteps || []).length,
  0
);

const expectedScreenshots = [
  'hero.png',
  'equipment-home.png',
  'equipment-detail.png',
  'action-steps.png',
  'muscle-training.png',
  'fat-loss.png',
  'favorites.png'
];

function localImageRefs() {
  const refs = new Set();
  for (const match of readme.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    if (!/^https?:\/\//.test(match[1])) refs.add(match[1]);
  }
  for (const match of readme.matchAll(/<img\b[^>]*\bsrc=["']([^"']+)["']/g)) {
    if (!/^https?:\/\//.test(match[1])) refs.add(match[1]);
  }
  return [...refs];
}

function localLinkRefs() {
  const refs = new Set();
  // 只检查正文里的 Markdown 链接，忽略代码块、图片和纯锚点。
  const body = readme.replace(/```[\s\S]*?```/g, '');
  for (const match of body.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    refs.add(target.split('#')[0]);
  }
  return [...refs];
}

test('README 是中文项目入口，包含核心章节', () => {
  assert.ok(fs.statSync(readmePath).size > 5000, 'README 应包含完整的项目介绍，而不是空占位');
  assert.match(readme, /上电GYM/);
  for (const heading of ['这是什么', '界面预览', '可以做什么', '技术实现', '快速开始', '运行测试', '反馈与参与']) {
    assert.ok(readme.includes(heading), `README 缺少「${heading}」章节`);
  }
});

test('README 展示真实截图并如实标注截图来源', () => {
  assert.match(readme, /真实运行画面/);
  assert.match(readme, /开发者工具.*模拟器/);
  assert.ok(!/效果图仅作示意|以实物为准.*图片来自网络/.test(readme), '不应把仓库实机截图标成网图/效果图');
  const refs = localImageRefs();
  for (const name of expectedScreenshots) {
    assert.ok(refs.includes(`docs/screenshots/${name}`), `README 未引用 docs/screenshots/${name}`);
  }
});

test('README 引用的本地图片均存在、为可读 PNG 且尺寸适合展示', () => {
  const refs = localImageRefs();
  assert.ok(refs.length >= expectedScreenshots.length, 'README 应包含主视觉和界面截图');
  for (const ref of refs) {
    const file = path.resolve(root, ref);
    assert.ok(file.startsWith(root + path.sep), `不允许引用仓库外的图片：${ref}`);
    assert.ok(fs.existsSync(file), `README 引用的图片不存在：${ref}`);
    const buf = fs.readFileSync(file);
    assert.ok(buf.length > 50 * 1024, `${ref} 不应为空图或占位图（${buf.length} bytes）`);
    assert.deepEqual([...buf.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], `${ref} 应为 PNG`);
    const width = buf.readUInt32BE(16);
    const height = buf.readUInt32BE(20);
    if (ref.endsWith('hero.png')) {
      assert.ok(width >= 1200 && height >= 600, `hero.png 尺寸过小：${width}x${height}`);
    } else {
      assert.ok(width >= 360 && height >= 760, `${ref} 应保留清晰手机截图尺寸，当前 ${width}x${height}`);
    }
  }
});

test('README 引用的本地文档与约定文件均存在', () => {
  for (const ref of localLinkRefs()) {
    const file = path.resolve(root, ref);
    assert.ok(file.startsWith(root + path.sep), `不允许链接仓库外路径：${ref}`);
    assert.ok(fs.existsSync(file), `README 链接指向不存在的本地文件：${ref}`);
  }
  assert.ok(readme.includes('docs/PRODUCT_DESIGN_v1.0.md'), 'README 应链接原始产品设计文档');
  assert.ok(readme.includes('AGENTS.md'), 'README 应链接仓库协作约定');
});

test('README 的功能数量声明与当前数据一致，截图素材脚本保持同步', () => {
  assert.ok(readme.includes(`${equipmentCount} 台器械`), 'README 的器械数量已过期');
  assert.ok(readme.includes(`${bodyPartCount} 个训练部位`), 'README 的训练部位数量已过期');
  assert.ok(readme.includes(`${actionCount} 个增肌动作`), 'README 的增肌动作数量已过期');
  assert.ok(readme.includes(`${stepCount} 条动作教学步骤`), 'README 的动作步骤数量已过期');

  const generator = fs.readFileSync(path.join(root, 'scripts', 'build-readme-assets.py'), 'utf8');
  const expectedStats = [
    `("${equipmentCount}", "台校园器械")`,
    `("${actionCount}", "个增肌动作")`,
    `("${stepCount}", "条动作教学步骤")`
  ];
  for (const entry of expectedStats) {
    assert.ok(generator.includes(entry), `README 主视觉脚本的数量已过期，缺少 ${entry}`);
  }
});

test('README 保留内容边界说明，不把规划写成已有功能', () => {
  assert.ok(!readme.includes('未声明开源许可证'), '项目已采用 MIT，README 不应还写未声明许可证');
  assert.match(readme, /不能替代医生/);
  assert.match(readme, /暂不做训练计划、热量统计、社交与 AI 教练/);
  assert.match(readme, /后续可能探索的方向而非当前已有功能/);
});

test('项目采用 MIT 许可证，LICENSE、README 与 package.json 保持一致', () => {
  const license = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8');
  assert.match(license, /^MIT License\r?\n/);
  assert.match(license, /Copyright \(c\) 2026 KJ-28/);
  assert.match(license, /Permission is hereby granted, free of charge/);
  assert.match(license, /The above copyright notice and this permission notice shall be included/);
  assert.match(license, /THE SOFTWARE IS PROVIDED "AS IS"/);
  assert.match(license, /OUT OF OR IN CONNECTION WITH THE SOFTWARE/);

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.license, 'MIT');

  assert.ok(readme.includes('本项目采用 [MIT License](LICENSE) 开源'), 'README 应明确声明并链接 MIT');
  assert.ok(readme.includes('版权所有 (c) 2026 KJ-28'), 'README 应写清版权年份与持有人');
  assert.ok(readme.includes('shields.io/badge/License-MIT'), 'README 应展示 MIT 徽章');
  assert.ok(!readme.includes('未声明开源许可证'), 'README 不应保留旧的未声明许可证说明');
});

test('根目录提供一键测试脚本与 CI 配置', () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.equal(pkg.private, true, '项目包应为 private，避免误发布到 npm');
  assert.match(pkg.scripts.test, /^node --test\b/, 'npm test 应直接使用 Node 内置测试框架');
  assert.ok(pkg.engines.node, '应声明 Node.js 版本要求');

  const workflow = fs.readFileSync(path.join(root, '.github', 'workflows', 'tests.yml'), 'utf8');
  assert.match(workflow, /name:\s*Tests/);
  assert.match(workflow, /npm test/);
  assert.match(workflow, /actions\/checkout@v4/);
  assert.match(workflow, /actions\/setup-node@v4/);
  assert.match(workflow, /node:\s*\[22,\s*24\]/);
  assert.ok(
    readme.includes('actions/workflows/tests.yml/badge.svg'),
    'README 应展示 CI 测试状态徽章'
  );
});

test('README 展示图生成脚本会生成所有被引用的图片', () => {
  const generator = fs.readFileSync(path.join(root, 'scripts', 'build-readme-assets.py'), 'utf8');
  for (const name of expectedScreenshots) {
    const stem = name.replace(/\.png$/, '');
    if (stem === 'hero') {
      assert.ok(generator.includes('"hero.png"'), '生成脚本应写出 hero.png');
    } else {
      assert.ok(generator.includes(`"${stem}"`), `生成脚本应包含 ${stem} 的截图映射`);
    }
  }
  for (const name of expectedScreenshots) {
    assert.ok(fs.existsSync(path.join(screenshotsDir, name)), `缺少已提交的展示图 ${name}`);
  }
});

test('打包配置排除新增的非运行文件，展示图不进入小程序主包', () => {
  const project = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'));
  const ignored = project.packOptions.ignore.map((entry) => `${entry.type}:${entry.value}`);
  for (const entry of ['folder:docs', 'folder:.github', 'file:README.md', 'file:package.json', 'file:package-lock.json']) {
    assert.ok(ignored.includes(entry), `小程序打包应忽略 ${entry}`);
  }
  const ignoredPaths = project.packOptions.ignore.map((entry) => entry.value);
  assert.ok(ignoredPaths.includes('docs'), 'README 展示图目录不应进入小程序包');
});
