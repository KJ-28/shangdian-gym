/**
 * 列表卡片视图模型
 *
 * 为什么需要它：器械原始数据每台约 1.1KB（含 4 步教学、常见错误、安全提示等长文本），
 * 但列表卡片只用得到名称、缩略图、主肌群、收藏态这几个字段。
 * 直接把完整对象 setData 进视图层会让逻辑层→渲染层的数据量放大约 6 倍，
 * 低端安卓机上表现为切页/搜索卡顿。这里只挑卡片真正需要的字段。
 */

/**
 * 把器械转成列表卡片数据
 * @param {object} eq 器械原始数据
 * @param {boolean} isFav 是否已收藏
 * @param {boolean} imgError 图片是否已加载失败（保留失败态，避免反复重试）
 */
function toEquipmentItem(eq, isFav, imgError) {
  // 仅保留列表卡片模板实际读取的字段（见 pages/equipment/equipment.wxml）：
  // id / name / mainMuscles / thumb / image / isFav / imgError
  // type、bodyParts、popular 只在页面 JS 里参与筛选，无需下发到视图层
  return {
    id: eq.id,
    name: eq.name,
    mainMuscles: eq.mainMuscles,
    thumb: eq.thumb,
    image: eq.image,
    isFav: isFav === true,
    imgError: imgError === true
  };
}

module.exports = { toEquipmentItem };
