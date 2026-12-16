/**
 * 云开发配置冒烟测试
 */
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');

test('project.config.json 已开启云开发', () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'));
  assert.strictEqual(config.setting.cloud, true, 'setting.cloud 应为 true');
  assert.strictEqual(config.cloudfunctionRoot, 'cloudfunctions/', '应指向 cloudfunctions/');
});

test('app.js 已初始化 wx.cloud', () => {
  const appJs = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(/wx\.cloud\.init\s*\(/.test(appJs), '应包含 wx.cloud.init 调用');
  assert.ok(/wx\.cloud\s*&&/.test(appJs) || /if \(!wx\.cloud\)/.test(appJs), '应包含低版本基础库降级判断');
});

test('ping 云函数结构完整', () => {
  const pingDir = path.join(root, 'cloudfunctions', 'ping');
  const indexJs = fs.readFileSync(path.join(pingDir, 'index.js'), 'utf8');
  const pkg = JSON.parse(fs.readFileSync(path.join(pingDir, 'package.json'), 'utf8'));
  assert.ok(/DYNAMIC_CURRENT_ENV/.test(indexJs), '云函数应使用当前环境变量');
  assert.ok(pkg.dependencies['wx-server-sdk'], '应依赖 wx-server-sdk');
});

test('app.json 注册的页面文件齐全', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  for (const p of app.pages) {
    for (const ext of ['.js', '.json', '.wxml', '.wxss']) {
      assert.ok(fs.existsSync(path.join(root, p + ext)), `缺少 ${p}${ext}`);
    }
  }
});

test('tabBar 固定为器械 / 增肌 / 减脂 / 我的', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  const texts = app.tabBar.list.map((t) => t.text);
  assert.deepStrictEqual(texts, ['器械', '增肌', '减脂', '我的']);
  for (const item of app.tabBar.list) {
    assert.ok(app.pages.includes(item.pagePath), `${item.text} 页面必须已注册`);
  }
});

test('四个主页面标题统一为上电GYM', () => {
  const pages = ['equipment', 'muscle', 'fatloss', 'my'];
  for (const name of pages) {
    const json = JSON.parse(
      fs.readFileSync(path.join(root, 'pages', name, `${name}.json`), 'utf8')
    );
    assert.strictEqual(json.navigationBarTitleText, '上电GYM', `${name} 标题应为上电GYM`);
  }
});

test('我的页三个入口为页内向下展开，不再跳转子页', () => {
  const wxml = fs.readFileSync(path.join(root, 'pages', 'my', 'my.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'pages', 'my', 'my.js'), 'utf8');
  for (const t of ['我的收藏', '使用指南', '关于上电GYM']) {
    assert.ok(js.includes(t), `缺少入口 ${t}`);
  }
  assert.ok(/onToggle/.test(js), '应支持展开/收起');
  assert.ok(/expandedId/.test(wxml), '展开状态应驱动页面渲染');
  assert.ok(/row-detail/.test(wxml), '展开内容应在页内显示');
  assert.ok(!/wx\.navigateTo\(\{ url: '\/pages\/my\//.test(js), '我的页入口不应再跳转子页');
});

test('自定义 TabBar：四项均带图标', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  assert.strictEqual(app.tabBar.custom, true, '应启用自定义 TabBar');
  for (const f of ['index.js', 'index.json', 'index.wxml', 'index.wxss']) {
    assert.ok(fs.existsSync(path.join(root, 'custom-tab-bar', f)), `缺少 custom-tab-bar/${f}`);
  }
  const wxml = fs.readFileSync(path.join(root, 'custom-tab-bar', 'index.wxml'), 'utf8');
  assert.ok(/<image/.test(wxml), '自定义 TabBar 应渲染图标');
  assert.ok(wxml.includes('item.activeIcon'), '选中态应切换图标');
  const wxss = fs.readFileSync(path.join(root, 'custom-tab-bar', 'index.wxss'), 'utf8');
  assert.ok(/font-weight:\s*800/.test(wxss), '选中项应为粗体');
});

test('四个 Tab 页均同步自定义 TabBar 选中态', () => {
  const map = { equipment: 0, muscle: 1, fatloss: 2, my: 3 };
  for (const [name, index] of Object.entries(map)) {
    const js = fs.readFileSync(path.join(root, 'pages', name, `${name}.js`), 'utf8');
    assert.ok(/getTabBar\(\)/.test(js), `${name} 未同步 TabBar 选中态`);
    assert.ok(new RegExp(`selected:\\s*${index}`).test(js), `${name} 选中索引应为 ${index}`);
  }
});

test('分区标题字号已加大', () => {
  const wxss = fs.readFileSync(path.join(root, 'app.wxss'), 'utf8');
  const tokens = wxss.match(/--f-title-lg:\s*(\d+)rpx/);
  assert.ok(tokens, '应定义 --f-title-lg 令牌');
  assert.ok(Number(tokens[1]) >= 40, `标题字号应不小于 40rpx，当前 ${tokens[1]}`);
  const headBlock = wxss.slice(wxss.indexOf('.section-head'), wxss.indexOf('.section-head') + 200);
  assert.ok(/font-weight:\s*800/.test(headBlock), '分区标题应加粗');
});

test('器械详情页已注册且不在 tabBar 中', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  const detailPath = 'pages/equipment-detail/equipment-detail';
  assert.ok(app.pages.includes(detailPath), '详情页必须注册');
  const tabPaths = app.tabBar.list.map((t) => t.pagePath);
  assert.ok(!tabPaths.includes(detailPath), '详情页不应出现在底部导航');
});

test('器械列表点击跳转详情页并携带 id', () => {
  const js = fs.readFileSync(path.join(root, 'pages', 'equipment', 'equipment.js'), 'utf8');
  assert.ok(/navigateTo/.test(js), '应使用 navigateTo 跳转');
  assert.ok(/equipment-detail\?id=\$\{id\}/.test(js), '应通过 id 传参');
  const wxml = fs.readFileSync(path.join(root, 'pages', 'equipment', 'equipment.wxml'), 'utf8');
  assert.ok(/bindtap="onOpenDetail"/.test(wxml), '卡片应绑定 onOpenDetail');
  assert.ok(!/onToggleExpand/.test(wxml), '列表页不应保留展开交互');
});

test('器械详情页不硬编码教学内容', () => {
  const wxml = fs.readFileSync(path.join(root, 'pages', 'equipment-detail', 'equipment-detail.wxml'), 'utf8');
  const js = fs.readFileSync(path.join(root, 'pages', 'equipment-detail', 'equipment-detail.js'), 'utf8');
  assert.ok(/buildDetailView/.test(js), '应通过视图构建函数渲染');
  assert.ok(/data\/equipments\.js/.test(js), '应从数据文件读取');
  // 页面中不应出现具体器械名称或具体动作描述
  for (const eq of require('../data/equipments.js').equipments) {
    assert.ok(!wxml.includes(eq.name), `页面不应硬编码 ${eq.name}`);
  }
});

test('器械详情页支持收藏与返回', () => {
  const js = fs.readFileSync(path.join(root, 'pages', 'equipment-detail', 'equipment-detail.js'), 'utf8');
  assert.ok(/toggleFavorite/.test(js), '应支持收藏切换');
  assert.ok(/navigateBack/.test(js), '应支持返回');
});

test('云开发环境：环境 ID 抽离到 config，公开仓库不含真实 ID', () => {
  const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8');
  assert.ok(src.includes("require('./config.js')"), 'app.js 应从 config.js 读取环境配置');
  assert.ok(src.includes('env: config.cloudEnv'), '应把 cloudEnv 传给 wx.cloud.init');
  assert.ok(src.includes('wx.cloud.init'), '应初始化云开发');
  assert.ok(!/cloud1-[a-z0-9]{8,}/.test(src), 'app.js 不应写死真实环境 ID');

  // 模板存在且用占位值；真实 config.js 被 gitignore
  const example = fs.readFileSync(path.join(root, 'config.example.js'), 'utf8');
  assert.ok(example.includes('cloudEnv'), '模板应声明 cloudEnv');
  assert.ok(/cloud1-x+/.test(example), '模板应使用占位环境 ID，不含真实值');
  const gi = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  assert.ok(gi.split(/\r?\n/).includes('config.js'), 'config.js 应被 gitignore 排除（兼容 Windows CRLF 行尾）');
});

test('主包体积：小于微信 1.5MB 限制', () => {
  const dirs = ['assets', 'pages', 'components', 'custom-tab-bar', 'data', 'utils'];
  let total = 0;
  for (const d of dirs) {
    const walk = (dir) => {
      for (const f of fs.readdirSync(dir)) {
        const p = path.join(dir, f);
        const st = fs.statSync(p);
        if (st.isDirectory()) walk(p);
        else total += st.size;
      }
    };
    walk(path.join(root, d));
  }
  for (const f of ['app.js', 'app.json', 'app.wxss', 'sitemap.json']) {
    const p = path.join(root, f);
    if (fs.existsSync(p)) total += fs.statSync(p).size;
  }
  const mb = total / 1024 / 1024;
  assert.ok(mb < 1.5, `主包 ${mb.toFixed(2)}MB 超过 1.5MB 限制`);
});

test('打包配置：非运行目录已排除，避免主包超限', () => {
  const config = JSON.parse(fs.readFileSync(path.join(root, 'project.config.json'), 'utf8'));
  const ignore = config.packOptions && config.packOptions.ignore || [];
  const ignoredFolders = new Set(ignore.filter(x => x.type === 'folder').map(x => x.value));
  for (const d of ['健身器材', 'docs', 'scripts', 'tests', '.workbuddy']) {
    assert.ok(ignoredFolders.has(d), `打包应忽略目录 ${d}（否则 100MB 原图会被打进主包）`);
  }
});

test('性能与仓库：启用组件按需注入，源素材不进仓库', () => {
  const app = JSON.parse(fs.readFileSync(path.join(root, 'app.json'), 'utf8'));
  assert.strictEqual(app.lazyCodeLoading, 'requiredComponents', '应启用组件按需注入以减小启动体积');
  const gi = fs.readFileSync(path.join(root, '.gitignore'), 'utf8');
  assert.ok(gi.includes('健身器材/'), '健身器材源素材不应进 git 仓库');
});
