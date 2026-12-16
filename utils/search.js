/**
 * 本地关键词搜索与筛选工具（纯函数，便于测试）
 */
function normalize(text) {
  return String(text || '').toLowerCase().trim();
}

/**
 * 按关键词过滤：只匹配器械名称与别名
 */
function searchEquipments(equipments, keyword) {
  const kw = normalize(keyword);
  if (!kw) return [];
  return (equipments || []).filter((item) => {
    const haystack = [item.name].concat(item.aliases || []).join(' ');
    return normalize(haystack).indexOf(kw) !== -1;
  });
}

/**
 * 按肌肉部位筛选（bodyParts 含该部位 id）
 */
function filterByBodyPart(equipments, bodyPartId) {
  if (!bodyPartId || bodyPartId === 'all') return (equipments || []).slice();
  return (equipments || []).filter((item) =>
    (item.bodyParts || []).indexOf(bodyPartId) !== -1
  );
}

/**
 * 按器械类型筛选（fixed / free / cardio）
 */
function filterByType(equipments, typeId) {
  if (!typeId || typeId === 'all') return (equipments || []).slice();
  return (equipments || []).filter((item) => item.type === typeId);
}

/**
 * 组合查询：关键词与部位、类型可叠加生效
 * 例：选了「胸部」再输入关键词，只在胸部器械里搜索，而不是忽略筛选项
 */
function queryEquipments(equipments, { keyword = '', bodyPart = 'all', type = 'all' } = {}) {
  let list = equipments || [];
  if (normalize(keyword)) {
    list = searchEquipments(list, keyword);
  }
  return filterByType(filterByBodyPart(list, bodyPart), type);
}

/**
 * 热门器械
 */
function popularEquipments(equipments) {
  return (equipments || []).filter((item) => item.popular === true);
}

module.exports = {
  normalize,
  searchEquipments,
  filterByBodyPart,
  filterByType,
  queryEquipments,
  popularEquipments
};
