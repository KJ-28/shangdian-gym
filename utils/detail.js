/**
 * 器械详情视图构建（纯函数，便于测试）
 * 数据驱动：页面不硬编码教学内容，缺失内容统一返回 pending 状态
 */
function toArray(value) {
  return Array.isArray(value) ? value : [];
}

/**
 * @param {Object} equipment data/equipments.js 中的单台器械
 * @returns {Object} 详情页可直接渲染的视图模型
 */
function buildDetailView(equipment) {
  if (!equipment) {
    return { found: false };
  }

  const adjustmentSteps = toArray(equipment.adjustmentSteps);
  const actionSteps = toArray(equipment.actionSteps).map((step, index) => {
    // 占位图视为「暂无示意图」，视图层不渲染图片区块（避免显示灰色占位块）
    const rawImage = step.image || '';
    const image = rawImage.includes('placeholder') ? '' : rawImage;
    return {
      index: index + 1,
      name: step.name || `步骤 ${index + 1}`,
      description: step.description || '',
      image
    };
  });
  const commonMistakes = toArray(equipment.commonMistakes);
  const safetyTips = toArray(equipment.safetyTips);

  return {
    found: true,
    id: equipment.id,
    name: equipment.name,
    image: equipment.image || '',
    muscleMap: equipment.muscleMap || '',
    needsReview: equipment.needsReview === true,
    description: equipment.description || '',
    mainMuscles: toArray(equipment.mainMuscles),
    secondaryMuscles: toArray(equipment.secondaryMuscles),
    adjustment: {
      pending: adjustmentSteps.length === 0,
      steps: adjustmentSteps
    },
    actions: {
      pending: actionSteps.length === 0,
      steps: actionSteps
    },
    mistakes: {
      pending: commonMistakes.length === 0,
      items: commonMistakes
    },
    safety: {
      pending: safetyTips.length === 0,
      items: safetyTips
    }
  };
}

/**
 * 按 id 查找器械
 */
function findEquipmentById(equipments, id) {
  return toArray(equipments).find((item) => item.id === id) || null;
}

module.exports = { buildDetailView, findEquipmentById };
