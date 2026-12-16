/**
 * 数据与工具测试：node --test tests/
 * 运行：node --test tests/
 */
const { test } = require('node:test');
const assert = require('node:assert');

const equipmentsData = require('../data/equipments.js');
const muscleData = require('../data/muscle_training.js');
const fatlossData = require('../data/fatloss.js');
const { searchEquipments, filterByBodyPart, filterByType, queryEquipments, popularEquipments } = require('../utils/search.js');
const favorites = require('../utils/favorites.js');
const { buildDetailView, findEquipmentById } = require('../utils/detail.js');

// ---------- 数据完整性 ----------

test('器械数据：每台器械字段完整且类型/部位合法', () => {
  const validTypes = new Set(equipmentsData.types.map((t) => t.id));
  const validParts = new Set(equipmentsData.bodyParts.map((p) => p.id));
  assert.ok(equipmentsData.equipments.length > 0, '至少收录一台器械');
  for (const eq of equipmentsData.equipments) {
    assert.ok(eq.id && eq.name && eq.type, `${eq.id}: 基础字段完整`);
    assert.ok(validTypes.has(eq.type), `${eq.id}: 类型 ${eq.type} 必须在类型表中`);
    assert.ok(Array.isArray(eq.bodyParts) && eq.bodyParts.length > 0, `${eq.id}: 至少一个训练部位`);
    for (const part of eq.bodyParts) {
      assert.ok(validParts.has(part), `${eq.id}: 部位 ${part} 必须在部位表中`);
    }
    assert.strictEqual(typeof eq.popular, 'boolean', `${eq.id}: popular 为布尔值`);
    assert.ok(Array.isArray(eq.aliases) && eq.aliases.length > 0, `${eq.id}: 至少一个别名`);
    assert.ok(eq.description, `${eq.id}: 有功能简介 description`);
    assert.ok(eq.image, `${eq.id}: 有主图路径`);
    assert.ok(eq.mainMuscles.length > 0, `${eq.id}: 至少一个主要肌群`);
    assert.ok(Array.isArray(eq.secondaryMuscles), `${eq.id}: 辅助肌群为数组`);
    assert.ok(Array.isArray(eq.adjustmentSteps), `${eq.id}: adjustmentSteps 为数组`);
    assert.ok(Array.isArray(eq.actionSteps), `${eq.id}: actionSteps 为数组`);
    assert.ok(Array.isArray(eq.commonMistakes), `${eq.id}: commonMistakes 为数组`);
    assert.ok(Array.isArray(eq.safetyTips), `${eq.id}: safetyTips 为数组`);
    for (const m of eq.commonMistakes) {
      assert.ok(m.wrong && m.correct, `${eq.id}: 错误/纠正成对出现`);
    }
  }
});

test('器械数据：类型与部位分类表覆盖规范范围', () => {
  const typeIds = equipmentsData.types.map((t) => t.id);
  for (const t of ['fixed', 'free', 'cardio']) {
    assert.ok(typeIds.includes(t), `缺少器械类型 ${t}`);
  }
  const partIds = equipmentsData.bodyParts.map((p) => p.id);
  for (const p of ['chest', 'back', 'shoulder', 'arm', 'abs', 'leg', 'glute', 'cardio']) {
    assert.ok(partIds.includes(p), `缺少部位 ${p}`);
  }
});

test('器械数据：动作教学步骤含名称、说明与图片', () => {
  for (const eq of equipmentsData.equipments) {
    for (const step of eq.actionSteps) {
      assert.ok(step.name && step.description && step.image, `${eq.id}: 步骤字段完整`);
    }
  }
});

test('图片路径：必须为项目根绝对路径（小程序 image 相对路径按页面目录解析）', () => {
  const collect = (obj, out = []) => {
    if (typeof obj === 'string') {
      if (/\.(png|jpe?g|gif|webp)$/i.test(obj)) out.push(obj);
    } else if (Array.isArray(obj)) {
      obj.forEach((v) => collect(v, out));
    } else if (obj && typeof obj === 'object') {
      Object.values(obj).forEach((v) => collect(v, out));
    }
    return out;
  };
  const paths = [
    ...collect(equipmentsData),
    ...collect(muscleData),
    ...collect(fatlossData)
  ];
  assert.ok(paths.length > 0, '应存在图片路径');
  for (const p of paths) {
    assert.ok(p.startsWith('/'), `图片路径必须以 / 开头：${p}`);
  }
});

test('器械数据：详情引用的图片文件均存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  for (const eq of equipmentsData.equipments) {
    assert.ok(fs.existsSync(path.join(root, eq.image)), `缺少主图 ${eq.image}`);
    assert.ok(eq.thumb, `${eq.id}: 应有缩略图字段`);
    assert.ok(fs.existsSync(path.join(root, eq.thumb)), `缺少缩略图 ${eq.thumb}`);
    for (const step of eq.actionSteps) {
      assert.ok(fs.existsSync(path.join(root, step.image)), `缺少步骤图 ${step.image}`);
    }
  }
});

test('器械数据：缩略图为正方形，避免列表变形', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  for (const eq of equipmentsData.equipments) {
    const buf = fs.readFileSync(path.join(root, eq.thumb));
    assert.strictEqual(buf[0], 0xff, `${eq.id}: 缩略图应为 JPEG`);
    assert.strictEqual(buf[1], 0xd8, `${eq.id}: 缩略图应为 JPEG`);
    let offset = 2;
    let parsed = false;
    while (offset < buf.length - 9) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      const size = buf.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        const height = buf.readUInt16BE(offset + 5);
        const width = buf.readUInt16BE(offset + 7);
        assert.strictEqual(width, height, `${eq.id}: 缩略图应为正方形`);
        parsed = true;
        break;
      }
      offset += 2 + size;
    }
    assert.ok(parsed, `${eq.id}: 未能解析缩略图尺寸`);
  }
});

test('器械数据：教学内容留空时不填未核实内容', () => {
  for (const eq of equipmentsData.equipments) {
    if (eq.actionSteps.length === 0) {
      assert.deepStrictEqual(eq.adjustmentSteps, [], `${eq.id}: 无教学步骤时调整方法应留空`);
      assert.deepStrictEqual(eq.commonMistakes, [], `${eq.id}: 无教学步骤时常见错误应留空`);
      assert.deepStrictEqual(eq.safetyTips, [], `${eq.id}: 无教学步骤时安全提示应留空`);
    }
  }
});

test('器械数据：needsReview 为布尔值', () => {
  for (const eq of equipmentsData.equipments) {
    assert.strictEqual(typeof eq.needsReview, 'boolean', `${eq.id}: needsReview 应为布尔值`);
  }
});

test('器械数据：固定力量 / 自由力量 / 有氧三类均有收录', () => {
  const types = new Set(equipmentsData.equipments.map((e) => e.type));
  for (const t of ['fixed', 'free', 'cardio']) {
    assert.ok(types.has(t), `缺少 ${t} 类型器械`);
  }
});

test('器械数据：id 唯一', () => {
  const ids = equipmentsData.equipments.map((e) => e.id);
  assert.strictEqual(new Set(ids).size, ids.length, '器械 id 不得重复');
});

// ---------- 详情视图构建 ----------

test('详情视图：完整数据不出现待补充状态', () => {
  const eq = equipmentsData.equipments[0];
  const view = buildDetailView(eq);
  assert.strictEqual(view.found, true);
  assert.strictEqual(view.name, eq.name);
  assert.deepStrictEqual(view.mainMuscles, eq.mainMuscles);
  assert.strictEqual(view.adjustment.pending, false);
  assert.strictEqual(view.actions.pending, false);
  assert.strictEqual(view.mistakes.pending, false);
  assert.strictEqual(view.safety.pending, false);
  assert.strictEqual(view.actions.steps[0].index, 1, '步骤序号从 1 开始');
});

test('详情视图：教学内容缺失时返回待补充状态', () => {
  const bare = { id: 'x', name: '测试器械', mainMuscles: ['胸大肌'] };
  const view = buildDetailView(bare);
  assert.strictEqual(view.found, true);
  assert.strictEqual(view.adjustment.pending, true);
  assert.strictEqual(view.actions.pending, true);
  assert.strictEqual(view.mistakes.pending, true);
  assert.strictEqual(view.safety.pending, true);
  assert.deepStrictEqual(view.secondaryMuscles, []);
});

test('详情视图：未找到器械时 found 为 false', () => {
  assert.strictEqual(buildDetailView(null).found, false);
  assert.strictEqual(findEquipmentById(equipmentsData.equipments, 'not-exist'), null);
  const eq = equipmentsData.equipments[0];
  assert.strictEqual(findEquipmentById(equipmentsData.equipments, eq.id).id, eq.id);
});

test('详情视图：每台器械生成各自内容', () => {
  const names = equipmentsData.equipments.map((e) => buildDetailView(e).name);
  assert.strictEqual(new Set(names).size, names.length, '不同器械名称不应重复');
});

test('肌肉数据：覆盖 8 个部位（含有氧训练）且字段完整', () => {
  const expected = ['chest', 'back', 'shoulder', 'arm', 'abs', 'leg', 'glute', 'cardio'];
  const ids = muscleData.muscleGroups.map((g) => g.id);
  for (const id of expected) {
    assert.ok(ids.includes(id), `缺少部位 ${id}`);
  }
  for (const g of muscleData.muscleGroups) {
    assert.ok(g.name && g.intro, `${g.id}: 名称与简介完整`);
    assert.ok(g.image, `${g.id}: 有图片字段`);
    assert.ok(Array.isArray(g.actions), `${g.id}: actions 为数组`);
    for (const a of g.actions) {
      assert.ok(a.id && a.name && a.tips && a.image, `${g.id}/${a.id}: 动作字段完整`);
    }
  }
});

test('肌肉数据：每个部位带英文名且与中文对应', () => {
  const expected = {
    chest: 'Chest',
    back: 'Back',
    shoulder: 'Shoulder',
    arm: 'Arms',
    abs: 'Abs',
    leg: 'Legs',
    glute: 'Glutes',
    cardio: 'Cardio'
  };
  for (const g of muscleData.muscleGroups) {
    assert.ok(g.en, `${g.id}: 缺少英文名`);
    assert.strictEqual(g.en, expected[g.id], `${g.id}: 英文名应为 ${expected[g.id]}`);
  }
});

test('肌肉数据：部位 id 与器械部位表一致，便于匹配器械', () => {
  const partIds = new Set(equipmentsData.bodyParts.map((p) => p.id));  for (const g of muscleData.muscleGroups) {
    assert.ok(partIds.has(g.id), `${g.id} 必须在器械部位表中存在`);
  }
});

test('肌肉数据：每个部位均有方形展示图（不使用占位图，不含全身）', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  for (const g of muscleData.muscleGroups) {
    assert.ok(g.image.indexOf('/assets/images/muscles/') === 0, `${g.id}: 应使用部位展示图`);
    assert.ok(!g.image.includes('placeholder'), `${g.id}: 不应使用占位图`);
    const file = path.join(root, g.image);
    assert.ok(fs.existsSync(file), `${g.id}: 图片文件缺失 ${g.image}`);
    const buf = fs.readFileSync(file);
    assert.strictEqual(buf[0], 0xff, `${g.id}: 图片应为 JPEG`);
    let offset = 2;
    let parsed = false;
    while (offset < buf.length - 9) {
      if (buf[offset] !== 0xff) break;
      const marker = buf[offset + 1];
      const size = buf.readUInt16BE(offset + 2);
      if (marker >= 0xc0 && marker <= 0xc3) {
        const h = buf.readUInt16BE(offset + 5);
        const w2 = buf.readUInt16BE(offset + 7);
        assert.strictEqual(w2, h, `${g.id}: 展示图应为正方形`);
        parsed = true;
        break;
      }
      offset += 2 + size;
    }
    assert.ok(parsed, `${g.id}: 无法解析图片尺寸`);
  }
  const names = muscleData.muscleGroups.map((g) => g.name);
  assert.ok(!names.includes('全身'), '不应包含全身分组');
});


test('器械数据：包含龙门架与椭圆机', () => {
  const cable = equipmentsData.equipments.find((e) => e.id === 'cable-crossover');
  const elliptical = equipmentsData.equipments.find((e) => e.id === 'elliptical');
  assert.ok(cable, '缺少龙门架');
  assert.strictEqual(cable.name, '龙门架（多功能训练器）');
  assert.strictEqual(cable.type, 'fixed');
  assert.strictEqual(elliptical.name, '椭圆机');
  assert.strictEqual(elliptical.type, 'cardio');
  assert.ok(cable.image.endsWith('cable-crossover.jpg'));
  assert.ok(elliptical.image.endsWith('elliptical.jpg'));
});

test('减脂数据：椭圆机使用实拍图而非占位图', () => {
  const item = fatlossData.cardioGuide.find((c) => c.id === 'elliptical');
  assert.ok(item, '缺少椭圆机条目');
  assert.ok(!item.image.includes('placeholder'), '椭圆机不应再使用占位图');
});


test('减脂数据：基础知识 / 有氧运动 / 训练建议结构符合视觉稿', () => {
  for (const key of ['basics', 'tips']) {
    const item = fatlossData[key];
    assert.ok(item.id && item.title && item.subtitle, `${key}: 标题与副标题完整`);
    assert.ok(Array.isArray(item.content) && item.content.length > 0, `${key}: 内容为非空数组`);
  }
  assert.ok(fatlossData.cardioGuide.length >= 3, '有氧运动至少 3 项');
  for (const item of fatlossData.cardioGuide) {
    assert.ok(item.id && item.title && item.subtitle && item.image, `${item.id}: 字段完整`);
    assert.ok(Array.isArray(item.content) && item.content.length > 0, `${item.id}: 内容为非空数组`);
  }
});

test('减脂数据：有氧运动覆盖视觉稿三项', () => {
  const titles = fatlossData.cardioGuide.map((c) => c.title);
  for (const t of ['跑步机', '动感单车', '椭圆机']) {
    assert.ok(titles.includes(t), `缺少 ${t}`);
  }
});

test('器械数据：与视觉稿四台器械一致', () => {
  const names = equipmentsData.equipments.map((e) => e.name);
  for (const n of ['坐姿推胸机', '多握位高位下拉机', '髋外展/内收机', '卷腹机']) {
    assert.ok(names.includes(n), `缺少 ${n}`);
  }
});

// ---------- 搜索工具 ----------

const mockEquipments = equipmentsData.equipments;

test('搜索：关键词命中器械名称', () => {
  const press = searchEquipments(mockEquipments, '推胸');
  assert.ok(press.length > 0, '应能搜到推胸类器械');
  for (const eq of press) {
    assert.ok(eq.name.includes('推胸') || (eq.aliases || []).some((a) => a.includes('推胸')), '结果应与关键词相关');
  }
  assert.ok(searchEquipments(mockEquipments, '卷腹').length >= 1);
  assert.strictEqual(searchEquipments(mockEquipments, '髋外展').length, 1);
});

test('搜索：关键词命中别名', () => {
  const row = searchEquipments(mockEquipments, '坐姿划船');
  assert.ok(row.some((e) => e.id === 'seated-row'), '坐姿划船机别名可被搜到');
  const pec = searchEquipments(mockEquipments, '蝴蝶机');
  assert.strictEqual(pec.length, 1);
  assert.strictEqual(pec[0].id, 'chest-press-pad');
  const assisted = searchEquipments(mockEquipments, '辅助引体');
  assert.ok(assisted.some((e) => e.id === 'lat-pulldown-2'));
});

test('搜索：只匹配名称与别名，不匹配肌群和功能描述', () => {
  assert.deepStrictEqual(searchEquipments(mockEquipments, '背阔肌'), [], '肌群不应被匹配');
  assert.deepStrictEqual(searchEquipments(mockEquipments, '热量缺口'), [], '功能描述不应被匹配');
});

test('搜索：空关键词返回空数组', () => {
  assert.deepStrictEqual(searchEquipments(mockEquipments, ''), []);
  assert.deepStrictEqual(searchEquipments(mockEquipments, '   '), []);
});

test('搜索：无命中返回空数组', () => {
  assert.deepStrictEqual(searchEquipments(mockEquipments, '不存在的器械xyz'), []);
});

// ---------- 分类筛选 ----------

test('筛选：按肌肉部位', () => {
  assert.strictEqual(filterByBodyPart(mockEquipments, 'all').length, mockEquipments.length);
  const chest = filterByBodyPart(mockEquipments, 'chest');
  assert.ok(chest.some((e) => e.id === 'chest-press'), '胸部应包含坐姿推胸机');
  const leg = filterByBodyPart(mockEquipments, 'leg');
  assert.ok(leg.length >= 1, '腿部应有器械');
  const glute = filterByBodyPart(mockEquipments, 'glute');
  assert.ok(glute.some((e) => e.id === 'leg-extension'), '臀部应包含髋外展/内收机');
  const cardio = filterByBodyPart(mockEquipments, 'cardio');
  assert.ok(cardio.length >= 3, '有氧应包含跑步机、动感单车、划船机');
});

test('筛选：按器械类型', () => {
  const fixed = filterByType(mockEquipments, 'fixed');
  const free = filterByType(mockEquipments, 'free');
  const cardio = filterByType(mockEquipments, 'cardio');
  assert.ok(fixed.length > 0 && free.length > 0 && cardio.length > 0, '三类均有器械');
  assert.strictEqual(fixed.length + free.length + cardio.length, mockEquipments.length, '每台器械归属唯一类型');
});

test('筛选：部位 + 类型组合', () => {
  const result = queryEquipments(mockEquipments, { bodyPart: 'chest', type: 'fixed' });
  assert.ok(result.length >= 1);
  for (const eq of result) {
    assert.strictEqual(eq.type, 'fixed');
    assert.ok(eq.bodyParts.includes('chest'));
  }
  const glute = queryEquipments(mockEquipments, { bodyPart: 'glute', type: 'fixed' });
  assert.ok(glute.some((e) => e.id === 'leg-extension'), '臀部固定器械应包含髋外展/内收机');
  const empty = queryEquipments(mockEquipments, { bodyPart: 'cardio', type: 'fixed' });
  assert.deepStrictEqual(empty, []);
});

test('筛选：关键词与部位/类型可叠加生效', () => {
  // 选「腿部 + 有氧」再搜「推胸」：不应返回胸部的推胸机（筛选项不应被忽略）
  const wrongScope = queryEquipments(mockEquipments, { keyword: '推胸', bodyPart: 'leg', type: 'cardio' });
  assert.ok(!wrongScope.some((e) => e.id === 'chest-press'), '筛选范围内不应出现胸部器械');

  // 选「胸部」再搜「推胸」：应命中，且都在胸部范围内
  const chestScope = queryEquipments(mockEquipments, { keyword: '推胸', bodyPart: 'chest' });
  assert.ok(chestScope.length > 0, '胸部范围内应能搜到推胸器械');
  for (const eq of chestScope) {
    assert.ok((eq.bodyParts || []).includes('chest'), '结果都应属于胸部');
  }

  // 只有关键词、无筛选：行为不变
  const keywordOnly = queryEquipments(mockEquipments, { keyword: '推胸' });
  assert.ok(keywordOnly.some((e) => e.id === 'chest-press'), '纯关键词搜索应命中坐姿推胸机');
});

test('热门器械：仅返回标记为热门的器械', () => {
  const popular = popularEquipments(mockEquipments);
  assert.ok(popular.length > 0, '至少一台热门器械');
  for (const eq of popular) {
    assert.strictEqual(eq.popular, true);
  }
});

// ---------- 收藏工具（mock 存储） ----------

function mockStorage() {
  const store = new Map();
  return {
    getStorageSync: (k) => store.get(k),
    setStorageSync: (k, v) => store.set(k, v)
  };
}

test('收藏：切换与查询', () => {
  const storage = mockStorage();
  assert.strictEqual(favorites.isFavorite(storage, 'chest-press'), false);
  assert.strictEqual(favorites.toggleFavorite(storage, 'chest-press'), true, '第一次切换后为已收藏');
  assert.strictEqual(favorites.isFavorite(storage, 'chest-press'), true);
  assert.strictEqual(favorites.toggleFavorite(storage, 'chest-press'), false, '第二次切换为取消');
  assert.strictEqual(favorites.isFavorite(storage, 'chest-press'), false);
});

test('收藏：存储异常时不抛错', () => {
  const broken = {
    getStorageSync: () => { throw new Error('boom'); },
    setStorageSync: () => { throw new Error('boom'); }
  };
  assert.deepStrictEqual(favorites.getFavorites(broken), []);
  assert.doesNotThrow(() => favorites.toggleFavorite(broken, 'x'));
});

test('收藏：脏数据（非数组）按空收藏处理', () => {
  const dirty = mockStorage();
  dirty.setStorageSync(favorites.KEY, 'corrupted');
  assert.deepStrictEqual(favorites.getFavorites(dirty), []);
});

test('器械数据：肌肉训练图谱路径有效（有则文件必须存在）', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  let withMap = 0;
  for (const eq of equipmentsData.equipments) {
    if (!eq.muscleMap) continue;
    withMap += 1;
    assert.ok(eq.muscleMap.indexOf('/assets/images/equipment-muscles/') === 0, `${eq.id}: 图谱路径应指向 equipment-muscles`);
    assert.ok(fs.existsSync(path.join(root, eq.muscleMap)), `${eq.id}: 缺少图谱文件 ${eq.muscleMap}`);
  }
  // 绝大多数器械应有图谱；新录入的器械可能暂无对应图谱，用比例约束（≥75%）
  const ratio = withMap / equipmentsData.equipments.length;
  assert.ok(ratio >= 0.75, `应有图谱的器械比例不足，当前 ${withMap}/${equipmentsData.equipments.length} (${(ratio * 100).toFixed(0)}%)`);
});

test('详情视图：透传肌肉训练图谱字段', () => {
  const eq = equipmentsData.equipments.find((e) => e.muscleMap);
  const view = buildDetailView(eq);
  assert.strictEqual(view.muscleMap, eq.muscleMap);
  const plain = buildDetailView({ id: 'x', name: '测试' });
  assert.strictEqual(plain.muscleMap, '', '无图谱时应返回空字符串');
});

test('肌肉图谱切图配置：使用整图绝对坐标，避免均分格子偏移导致标题条/残影', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const script = fs.readFileSync(path.join(root, 'scripts/import-muscle-maps.py'), 'utf8');
  assert.ok(/绝对坐标/.test(script), '脚本应说明使用绝对坐标');
  assert.ok(!/W \/\/ mapping\['cols'\]/.test(script), '不应再按列数均分格子');
  let total = 0;
  for (const name of ['muscle-map-sheet1.json', 'muscle-map-sheet2.json']) {
    const cfg = JSON.parse(fs.readFileSync(path.join(root, 'scripts', name), 'utf8'));
    assert.strictEqual(cfg.cells.length, 10, name + ' 应有 10 格');
    for (const cell of cfg.cells) {
      assert.ok(cell.id && Array.isArray(cell.box) && cell.box.length === 4, `${name}/${cell.id}: 应有绝对坐标 box`);
      const [x0, y0, x1, y1] = cell.box;
      assert.ok(x1 > x0 && y1 > y0 && x0 >= 0 && y0 >= 0, `${name}/${cell.id}: box 坐标有效`);
      total += 1;
    }
  }
  assert.strictEqual(total, 20, '两批配置共 20 格');
});

test('器械数据：卷腹训练凳归腹部、坐姿划船机名称准确', () => {
  const bench = equipmentsData.equipments.find((e) => e.id === 'adjustable-bench');
  assert.strictEqual(bench.name, '卷腹训练凳');
  assert.ok(bench.bodyParts.includes('abs'), '卷腹训练凳应归腹部');
  assert.ok(bench.mainMuscles.includes('腹直肌'), '主要肌群应为腹直肌');
  const row = equipmentsData.equipments.find((e) => e.id === 'seated-row');
  assert.strictEqual(row.name, '坐姿划船机');
});

test('器械数据：哑铃已加入且覆盖主要训练部位', () => {
  const db = equipmentsData.equipments.find((e) => e.id === 'dumbbell');
  assert.ok(db, '应存在哑铃器械');
  assert.strictEqual(db.name, '哑铃');
  assert.strictEqual(db.type, 'free', '哑铃属自由力量');
  for (const part of ['chest', 'back', 'shoulder', 'arm', 'leg', 'glute']) {
    assert.ok(db.bodyParts.includes(part), `哑铃应覆盖 ${part}`);
  }
});

test('肌肉数据：主要部位已加入哑铃动作且无重名', () => {
  const expect = { chest: '平板哑铃卧推', back: '单臂哑铃划船', leg: '哑铃深蹲', glute: '哑铃臀桥' };
  for (const g of muscleData.muscleGroups) {
    const names = g.actions.map((a) => a.name);
    assert.strictEqual(new Set(names).size, names.length, `${g.id}: 不应有重名动作`);
    if (expect[g.id]) {
      assert.ok(names.includes(expect[g.id]), `${g.id}: 应有 ${expect[g.id]}`);
    }
  }
  const arm = muscleData.muscleGroups.find((g) => g.id === 'arm');
  assert.ok(arm.actions.some((a) => /哑铃/.test(a.name)), '手臂应保留哑铃动作');
  const shoulder = muscleData.muscleGroups.find((g) => g.id === 'shoulder');
  assert.ok(shoulder.actions.some((a) => /哑铃/.test(a.name)), '肩部应保留哑铃动作');
});

test('胸部训练动作：与用户动作表一致（9 个动作及器械对应）', () => {
  const expected = [
    ['坐姿推胸', 'chest-press'],
    ['杠铃平板卧推', 'bench-press-rack'],
    ['史密斯平板卧推', 'smith-machine'],
    ['史密斯上斜卧推', 'smith-machine'],
    ['坐姿夹胸', 'chest-press-pad'],
    ['挂片式坐姿推胸', 'chest-press-plate'],
    ['杠铃上斜卧推', 'incline-bench'],
    ['平板哑铃卧推', 'dumbbell'],
    ['上斜哑铃卧推', 'dumbbell']
  ];
  const chest = muscleData.muscleGroups.find((g) => g.id === 'chest');
  assert.strictEqual(chest.actions.length, expected.length, '胸部应有 9 个动作');
  expected.forEach(([name, equipmentId], i) => {
    assert.strictEqual(chest.actions[i].name, name, `第 ${i + 1} 个动作名称应为 ${name}`);
    assert.strictEqual(chest.actions[i].equipmentId, equipmentId, `${name} 应关联器械 ${equipmentId}`);
    // 关联的器械必须在器械库中存在
    assert.ok(
      equipmentsData.equipments.some((e) => e.id === equipmentId),
      `${name}: 器械库中应存在 ${equipmentId}`
    );
  });
});

test('胸部动作示意图：9 个动作均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const chest = muscleData.muscleGroups.find((g) => g.id === 'chest');
  assert.strictEqual(chest.actions.length, 9);
  for (const a of chest.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-chest-action-images.py')), '应保留动作图切图脚本');
});

test('背部训练动作：包含引体向上且关联引体架', () => {
  const back = muscleData.muscleGroups.find((g) => g.id === 'back');
  const pullup = back.actions.find((a) => a.id === 'pull-up');
  assert.ok(pullup, '背部应有引体向上');
  assert.strictEqual(pullup.name, '引体向上');
  assert.strictEqual(pullup.equipmentId, 'pull-up-dip-tower', '应关联引体向上/双杠架');
  assert.ok(equipmentsData.equipments.some((e) => e.id === pullup.equipmentId), '器械库应存在该器械');
});

test('背部动作示意图：均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const back = muscleData.muscleGroups.find((g) => g.id === 'back');
  assert.ok(back.actions.length >= 4);
  for (const a of back.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-back-action-images.py')), '应保留背部动作图切图脚本');
});

test('肩部训练动作：包含哑铃俯身飞鸟且关联哑铃', () => {
  const shoulder = muscleData.muscleGroups.find((g) => g.id === 'shoulder');
  const fly = shoulder.actions.find((a) => a.id === 'dumbbell-rear-fly');
  assert.ok(fly, '肩部应有哑铃俯身飞鸟');
  assert.strictEqual(fly.name, '哑铃俯身飞鸟');
  assert.strictEqual(fly.equipmentId, 'dumbbell', '应关联哑铃');
});

test('肩部动作示意图：3 个动作均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const shoulder = muscleData.muscleGroups.find((g) => g.id === 'shoulder');
  assert.strictEqual(shoulder.actions.length, 3);
  for (const a of shoulder.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-shoulder-action-images.py')), '应保留肩部动作图切图脚本');
});

test('手臂训练动作：包含直臂下压且关联龙门架', () => {
  const arm = muscleData.muscleGroups.find((g) => g.id === 'arm');
  const pushdown = arm.actions.find((a) => a.id === 'straight-arm-pushdown');
  assert.ok(pushdown, '手臂应有直臂下压');
  assert.strictEqual(pushdown.name, '直臂下压');
  assert.strictEqual(pushdown.equipmentId, 'cable-crossover', '应关联龙门架');
  assert.ok(equipmentsData.equipments.some((e) => e.id === pushdown.equipmentId), '器械库应存在该器械');
});

test('手臂动作示意图：均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const arm = muscleData.muscleGroups.find((g) => g.id === 'arm');
  assert.ok(arm.actions.length >= 3);
  for (const a of arm.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-arm-action-images.py')), '应保留手臂动作图切图脚本');
});

test('腹部动作示意图：2 个动作均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const abs = muscleData.muscleGroups.find((g) => g.id === 'abs');
  assert.strictEqual(abs.actions.length, 2);
  for (const a of abs.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-abs-action-images.py')), '应保留腹部动作图切图脚本');
});

test('腿部训练动作：已删倒蹬，新增杠铃深蹲与硬拉', () => {
  const leg = muscleData.muscleGroups.find((g) => g.id === 'leg');
  const ids = leg.actions.map((a) => a.id);
  assert.ok(!ids.includes('leg-press'), '倒蹬应已删除');
  const squat = leg.actions.find((a) => a.id === 'barbell-squat');
  assert.ok(squat, '应有杠铃深蹲');
  assert.strictEqual(squat.name, '杠铃深蹲');
  assert.strictEqual(squat.equipmentId, 'power-rack', '杠铃深蹲应关联深蹲架');
  const deadlift = leg.actions.find((a) => a.id === 'deadlift');
  assert.ok(deadlift, '应有硬拉');
  assert.strictEqual(deadlift.name, '硬拉');
  assert.ok(equipmentsData.equipments.some((e) => e.id === deadlift.equipmentId), '硬拉关联器械应在库中存在');
});

test('腿部动作示意图：4 个动作均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const leg = muscleData.muscleGroups.find((g) => g.id === 'leg');
  assert.strictEqual(leg.actions.length, 4);
  for (const a of leg.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-leg-action-images.py')), '应保留腿部动作图切图脚本');
});

test('臀部训练动作：已删除跪姿后踢腿', () => {
  const glute = muscleData.muscleGroups.find((g) => g.id === 'glute');
  assert.ok(!glute.actions.some((a) => a.id === 'glute-kickback'), '跪姿后踢腿应已删除');
  assert.ok(glute.actions.some((a) => a.id === 'hip-thrust'), '应保留臀桥/髋冲');
  assert.ok(glute.actions.some((a) => a.id === 'dumbbell-hip-thrust'), '应保留哑铃臀桥');
});

test('臀部动作示意图：2 个动作均有真实动作图且文件存在', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const glute = muscleData.muscleGroups.find((g) => g.id === 'glute');
  assert.strictEqual(glute.actions.length, 2);
  for (const a of glute.actions) {
    assert.ok(a.image.indexOf('/assets/images/actions/') === 0, `${a.name}: 应使用动作示意图`);
    assert.ok(!a.image.includes('placeholder'), `${a.name}: 不应使用占位图`);
    assert.strictEqual(a.image, `/assets/images/actions/${a.id}.jpg`, `${a.name}: 图片名应与动作 id 对应`);
    assert.ok(fs.existsSync(path.join(root, a.image)), `${a.name}: 缺少动作图 ${a.image}`);
  }
  assert.ok(fs.existsSync(path.join(root, 'scripts/import-glute-action-images.py')), '应保留臀部动作图切图脚本');
});

test('全部部位动作图：不应再有占位图', () => {
  for (const g of muscleData.muscleGroups) {
    for (const a of g.actions) {
      assert.ok(!a.image.includes('placeholder'), `${g.name}/${a.name}: 仍使用占位图`);
    }
  }
});

test('坐姿推胸机：4 张动作教学步骤图均为真实图（非空占位）', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const eq = equipmentsData.equipments.find((e) => e.id === 'chest-press');
  assert.strictEqual(eq.actionSteps.length, 4);
  eq.actionSteps.forEach((step, i) => {
    assert.ok(step.image.indexOf(`/assets/images/actions/chest-press-${i + 1}.`) === 0, `步骤 ${i + 1} 图名应含序号`);
    const file = path.join(root, step.image);
    assert.ok(fs.existsSync(file), `缺少步骤图 ${step.image}`);
    assert.ok(fs.statSync(file).size > 2000, `${step.image}: 步骤图不应是空占位`);
  });
});

test('多握位高位下拉机：4 张动作教学步骤图均为真实图（非空占位）', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const eq = equipmentsData.equipments.find((e) => e.id === 'lat-pulldown');
  assert.strictEqual(eq.actionSteps.length, 4);
  eq.actionSteps.forEach((step, i) => {
    assert.ok(step.image.indexOf(`/assets/images/actions/lat-pulldown-${i + 1}.`) === 0, `步骤 ${i + 1} 图名应含序号`);
    const file = path.join(root, step.image);
    assert.ok(fs.existsSync(file), `缺少步骤图 ${step.image}`);
    assert.ok(fs.statSync(file).size > 2000, `${step.image}: 步骤图不应是空占位`);
  });
});

test('器械数据：髋外展/内收机归臀部，不再显示腿屈伸内容', () => {
  const eq = equipmentsData.equipments.find((e) => e.id === 'leg-extension');
  assert.strictEqual(eq.name, '髋外展/内收机');
  assert.deepStrictEqual(eq.bodyParts, ['glute'], '应归臀部');
  assert.ok(eq.mainMuscles.includes('臀中肌'), '主要肌群应为臀中肌');
  assert.ok(eq.aliases.some((a) => /髋外展|髋内收/.test(a)), '别名应含髋外展/内收');
  // 教学内容应为髋外展/内收的，不能再是腿屈伸的（腿屈伸会提到「踢起」「踢腿」「股四头肌」）
  assert.ok(eq.actionSteps.length === 4, '应有 4 步髋外展动作教学');
  const allText = JSON.stringify(eq);
  assert.ok(!/踢起|踢腿|股四头肌|膝关节伸直/.test(allText), '不应残留腿屈伸教学描述');
  assert.ok(/外展|内收/.test(allText), '教学内容应提到外展/内收');
  assert.strictEqual(eq.muscleMap, undefined, '不应保留股四头肌图谱');
  // 腿部动作「腿屈伸」仍独立存在（属于动作，不是这台器械）
  const leg = muscleData.muscleGroups.find((g) => g.id === 'leg');
  assert.ok(leg.actions.some((a) => a.id === 'leg-extension'), '腿部动作仍保留腿屈伸');
});

test('全部器械：调整方法 / 动作教学 / 常见错误 / 安全注意事项均已补全', () => {
  for (const e of equipmentsData.equipments) {
    assert.ok(e.adjustmentSteps.length >= 2, `${e.id}: 器械调整方法不足`);
    assert.strictEqual(e.actionSteps.length, 4, `${e.id}: 动作教学应为 4 步`);
    e.actionSteps.forEach((s, i) => {
      assert.ok(s.name && s.description, `${e.id}: 第 ${i + 1} 步缺少名称或描述`);
    });
    assert.ok(e.commonMistakes.length >= 2, `${e.id}: 常见错误不足`);
    e.commonMistakes.forEach((m) => {
      assert.ok(m.wrong && m.correct, `${e.id}: 常见错误需含 wrong 与 correct`);
    });
    assert.ok(e.safetyTips.length >= 2, `${e.id}: 安全注意事项不足`);
  }
});

test('详情视图：全部器械步骤图均为真实图，无占位残留', () => {
  for (const eq of equipmentsData.equipments) {
    const view = buildDetailView(eq);
    for (const s of view.actions.steps) {
      assert.ok(!s.image.includes('placeholder'), `${eq.id}: 步骤图仍为占位`);
      if (s.image) {
        assert.ok(s.image.indexOf(`/assets/images/actions/${eq.id}`) === 0, `${eq.id}: 步骤图路径应与器械 id 对应`);
      }
    }
  }
  // chest-press 的 4 步独立图应保留
  const chest = equipmentsData.equipments.find((e) => e.id === 'chest-press');
  const cv = buildDetailView(chest);
  assert.ok(cv.actions.steps[0].image.includes('chest-press-1'), '真实步骤图应保留');
});

test('自定义 TabBar：四项均有图标', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const src = fs.readFileSync(path.join(root, 'custom-tab-bar/index.js'), 'utf8');
  // 三个图标各两态，文件存在且被引用
  for (const name of ['equipment', 'muscle', 'fatloss', 'my']) {
    for (const suffix of ['', '-active']) {
      const rel = `/assets/images/tabbar/${name}${suffix}.png`;
      assert.ok(src.includes(rel), `tabbar 应引用 ${rel}`);
      assert.ok(fs.existsSync(path.join(root, rel)), `缺少图标文件 ${rel}`);
    }
  }
  // 「我的」也带图标（用户后续要求）
  const myIdx = src.indexOf("text: '我的'");
  const myBlock = src.slice(myIdx - 70, myIdx + 60);
  assert.ok(myBlock.includes('icon:'), '「我的」应配置图标');
  // 模板应按需渲染图标
  const wxml = fs.readFileSync(path.join(root, 'custom-tab-bar/index.wxml'), 'utf8');
  assert.ok(wxml.includes('item.activeIcon'), '模板应按选中态切换图标');
});

test('减脂数据：饮食指导内容完整（原则/食物/三餐/饮水作息）', () => {
  assert.ok(Array.isArray(fatlossData.diet) && fatlossData.diet.length >= 4, '饮食指导至少 4 组');
  const ids = fatlossData.diet.map((d) => d.id);
  for (const id of ['diet-principle', 'food-choice', 'meal-example', 'drink-sleep']) {
    assert.ok(ids.includes(id), `缺少饮食条目 ${id}`);
  }
  for (const d of fatlossData.diet) {
    assert.ok(d.id && d.title && d.subtitle, `${d.id}: 标题字段完整`);
    assert.ok(Array.isArray(d.content) && d.content.length >= 3, `${d.id}: 内容至少 3 条`);
  }
  const text = JSON.stringify(fatlossData.diet);
  for (const kw of ['热量缺口', '蛋白质', '主食', '早餐', '午餐', '晚餐', '饮水']) {
    assert.ok(text.includes(kw), `饮食内容缺少要点「${kw}」`);
  }
});

test('减脂数据：运动安排与常见误区完整', () => {
  assert.ok(Array.isArray(fatlossData.training) && fatlossData.training.length >= 3, '运动安排至少 3 组');
  const ids = fatlossData.training.map((t) => t.id);
  for (const id of ['cardio-strength', 'weekly-plan', 'intensity']) {
    assert.ok(ids.includes(id), `缺少运动条目 ${id}`);
  }
  for (const t of fatlossData.training) {
    assert.ok(t.id && t.title && t.subtitle, `${t.id}: 标题字段完整`);
    assert.ok(Array.isArray(t.content) && t.content.length >= 3, `${t.id}: 内容至少 3 条`);
  }
  assert.ok(Array.isArray(fatlossData.mistakes) && fatlossData.mistakes.length >= 5, '常见误区至少 5 条');
  for (const m of fatlossData.mistakes) {
    assert.ok(m.wrong && m.correct, '误区需包含错误与正确做法');
  }
});

test('减脂页面：饮食与运动板块均已渲染', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const wxml = fs.readFileSync(path.join(root, 'pages/fatloss/fatloss.wxml'), 'utf8');
  for (const field of ['diet', 'training', 'mistakes']) {
    assert.ok(wxml.includes('{{' + field + '}}'), `WXML 应渲染 ${field}`);
  }
  for (const head of ['饮食指导', '有氧运动方式', '运动安排', '常见误区', '训练建议']) {
    assert.ok(wxml.includes(head), `WXML 应包含板块「${head}」`);
  }
  const js = fs.readFileSync(path.join(root, 'pages/fatloss/fatloss.js'), 'utf8');
  for (const field of ['diet', 'training', 'mistakes']) {
    assert.ok(js.includes('fatlossData.' + field), `页面 JS 应加载 ${field}`);
  }
});

// ---------- 收藏云同步 ----------
const favoritesCloud = require('../utils/favorites-cloud.js');
const cloudMerge = require('../cloudfunctions/favorites/merge.js');

function mockStorage(initial) {
  const data = Object.assign({}, initial || {});
  return {
    getStorageSync(k) { return data[k]; },
    setStorageSync(k, v) { data[k] = v; },
    _data: data
  };
}

test('收藏云同步：合并纯函数去重且前后端规则一致', () => {
  const a = ['x', 'y', 'x', '', null, 'z'];
  const b = ['y', 'w', 42, 'v'];
  assert.deepStrictEqual(cloudMerge.mergeIds(a, b), ['x', 'y', 'z', 'w', 'v']);
  assert.deepStrictEqual(favorites.mergeIds(a, b), cloudMerge.mergeIds(a, b));
  // 上限保护
  const big = Array.from({ length: 600 }, (_, i) => 'id' + i);
  assert.strictEqual(cloudMerge.mergeIds(big, []).length, cloudMerge.MAX_IDS);
});

test('收藏云同步：首次用并集，之后用本地覆盖', () => {
  const store = mockStorage();
  assert.strictEqual(favoritesCloud.actionFor(store), 'sync', '首次应做并集迁移');
  favorites.markSynced(store);
  assert.strictEqual(favoritesCloud.actionFor(store), 'replace', '之后应以本地为准');
});

test('收藏云同步：首次合并云端旧收藏并写回本地', async () => {
  const store = mockStorage({ [favorites.KEY]: ['local1', 'shared'] });
  const cloudIds = ['cloud1', 'shared'];
  const wxMock = {
    cloud: { callFunction(o) { o.success({ result: { ok: true, ids: cloudIds } }); } }
  };
  // 用自定义 storage 注入：syncFavorites 依赖 wx.getStorageSync，补上
  wxMock.getStorageSync = store.getStorageSync.bind(store);
  wxMock.setStorageSync = store.setStorageSync.bind(store);

  const res = await favoritesCloud.syncFavorites(wxMock);
  assert.ok(res.ok);
  assert.deepStrictEqual(res.ids, ['local1', 'shared', 'cloud1']);
  assert.deepStrictEqual(favorites.getFavorites(store), res.ids);
  assert.ok(favorites.isSynced(store), '同步后应打标记');
});

test('收藏云同步：无云能力时静默降级到本地', async () => {
  const store = mockStorage({ [favorites.KEY]: ['a'] });
  const wxMock = {
    getStorageSync: store.getStorageSync.bind(store),
    setStorageSync: store.setStorageSync.bind(store)
  };
  assert.ok(!favoritesCloud.canSync(wxMock));
  const res = await favoritesCloud.syncFavorites(wxMock);
  assert.ok(!res.ok);
  assert.deepStrictEqual(res.ids, ['a'], '本地收藏不应丢失');
});

test('收藏云同步：云函数失败时不抛错、不丢本地数据', async () => {
  const store = mockStorage({ [favorites.KEY]: ['a', 'b'] });
  const wxMock = {
    getStorageSync: store.getStorageSync.bind(store),
    setStorageSync: store.setStorageSync.bind(store),
    cloud: { callFunction(o) { o.fail({ errMsg: 'network down' }); } }
  };
  const res = await favoritesCloud.syncFavorites(wxMock);
  assert.ok(!res.ok);
  assert.deepStrictEqual(res.ids, ['a', 'b']);
  assert.deepStrictEqual(favorites.getFavorites(store), ['a', 'b']);
});

test('收藏云同步：云函数结构与页面接入检查', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const fn = fs.readFileSync(path.join(root, 'cloudfunctions/favorites/index.js'), 'utf8');
  assert.ok(fn.includes('getWXContext'), '应通过 openid 识别用户，无需登录界面');
  assert.ok(fn.includes("action === 'sync' || action === 'replace'"), '应支持并集与覆盖两种同步');
  assert.ok(fs.existsSync(path.join(root, 'cloudfunctions/favorites/package.json')));
  for (const page of ['equipment', 'equipment-detail', 'my']) {
    const src = fs.readFileSync(path.join(root, `pages/${page}/${page}.js`), 'utf8');
    assert.ok(src.includes('syncOnShow'), `${page} 页应在 onShow 同步收藏`);
  }
  const detail = fs.readFileSync(path.join(root, 'pages/equipment-detail/equipment-detail.js'), 'utf8');
  const eq = fs.readFileSync(path.join(root, 'pages/equipment/equipment.js'), 'utf8');
  assert.ok(detail.includes('pushFavorites') && eq.includes('pushFavorites'), '收藏变更后应推送云端');
});

test('新增三台器械：坐式二头弯举 / 坐式臂屈伸机 / 挂片式坐式高位下拉机', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const expected = [
    { id: 'seated-biceps-curl', name: '坐式二头弯举', type: 'fixed', part: 'arm', muscle: '肱二头肌', img: 'seated-biceps-curl' },
    { id: 'seated-triceps-extension', name: '坐式臂屈伸机', type: 'fixed', part: 'arm', muscle: '肱三头肌', img: 'seated-triceps-extension' },
    { id: 'plate-lat-pulldown', name: '挂片式坐式高位下拉机', type: 'fixed', part: 'back', muscle: '背阔肌', img: 'plate-lat-pulldown' }
  ];
  for (const exp of expected) {
    const eq = equipmentsData.equipments.find((e) => e.id === exp.id);
    assert.ok(eq, `缺少器械 ${exp.name}`);
    assert.strictEqual(eq.name, exp.name, `${exp.id}: 名称不符`);
    assert.strictEqual(eq.type, exp.type, `${exp.id}: 分类不符`);
    assert.ok(eq.bodyParts.includes(exp.part), `${exp.id}: 部位不符`);
    assert.ok(eq.mainMuscles.includes(exp.muscle), `${exp.id}: 主肌群不符`);
    assert.ok(eq.aliases.length >= 2, `${exp.id}: 别名不足`);
    assert.ok(eq.description, `${exp.id}: 缺少描述`);
    // 图片文件存在
    assert.ok(fs.existsSync(path.join(root, eq.image)), `${exp.id}: 缺少主图`);
    assert.ok(fs.existsSync(path.join(root, eq.thumb)), `${exp.id}: 缺少缩略图`);
    // 四块教学内容完整
    assert.ok(eq.adjustmentSteps.length >= 2, `${exp.id}: 调整方法不足`);
    assert.strictEqual(eq.actionSteps.length, 4, `${exp.id}: 动作教学应为4步`);
    assert.ok(eq.commonMistakes.length >= 2, `${exp.id}: 常见错误不足`);
    assert.ok(eq.safetyTips.length >= 2, `${exp.id}: 安全提示不足`);
  }
  // 三台均为手臂/背部训练，归到固定力量
  assert.ok(equipmentsData.types.some((t) => t.id === 'fixed' && t.name === '固定力量'));
});

test('五台器械：保留文字步骤但不显示动作示意图', () => {
  const ids = ['pull-up-dip-tower', 'power-rack', 'cable-crossover', 'elliptical', 'dumbbell'];
  for (const id of ids) {
    const eq = equipmentsData.equipments.find((e) => e.id === id);
    assert.ok(eq, `缺少器械 ${id}`);
    // 数据层：仍保留 4 步文字教学
    assert.strictEqual(eq.actionSteps.length, 4, `${id}: 应保留 4 步文字教学`);
    for (const step of eq.actionSteps) {
      assert.ok(step.name && step.description, `${id}: 步骤文字完整`);
      assert.ok(step.image.includes('placeholder'), `${id}: 不应再引用真实示意图`);
    }
    // 视图层：图片被转为空字符串（不渲染图片块），但文字步骤仍展示
    const view = require('../utils/detail.js').buildDetailView(eq);
    assert.ok(!view.actions.pending, `${id}: 不应显示「待补充」`);
    assert.strictEqual(view.actions.steps.length, 4);
    for (const s of view.actions.steps) {
      assert.strictEqual(s.image, '', `${id}: 视图层示意图应为空（不渲染）`);
      assert.ok(s.description, `${id}: 文字步骤应保留`);
    }
  }
});

test('实拍步骤图：19 台均有 4 张真实图，步骤名含准备/开始/执行/还原', () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const ids = ['chest-press', 'lat-pulldown', 'leg-extension', 'ab-crunch', 'bench-press-rack',
    'smith-machine', 'treadmill', 'spin-bike', 'rower', 'chest-press-pad', 'press-plate-a',
    'chest-press-plate', 'lat-pulldown-2', 'seated-row', 'incline-bench', 'adjustable-bench',
    'seated-biceps-curl', 'seated-triceps-extension', 'plate-lat-pulldown'];
  for (const id of ids) {
    const eq = equipmentsData.equipments.find((e) => e.id === id);
    assert.ok(eq, `缺少器械 ${id}`);
    const names = eq.actionSteps.map((s) => s.name);
    assert.deepStrictEqual(names, ['准备姿势', '动作开始', '动作执行', '动作还原'], `${id}: 步骤名顺序错误`);
    for (let i = 1; i <= 4; i++) {
      const rel = `/assets/images/actions/${id}-${i}.jpg`;
      assert.strictEqual(eq.actionSteps[i - 1].image, rel, `${id}: 步骤${i}应指向实拍图`);
      const f = path.join(root, rel);
      assert.ok(fs.existsSync(f), `${id}: 缺少 ${rel}`);
      assert.ok(fs.statSync(f).size > 2000, `${id}: ${rel} 不应是空占位`);
    }
  }
});
