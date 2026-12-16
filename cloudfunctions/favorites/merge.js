/**
 * 收藏合并纯函数（无 wx-server-sdk 依赖，便于本地测试）
 * 并集合并，避免新设备 / 旧设备互相覆盖；过滤无效 ID 并去重。
 */
const MAX_IDS = 500;

function mergeIds(local, remote) {
  const out = [];
  const seen = Object.create(null);
  for (const id of (local || []).concat(remote || [])) {
    if (typeof id !== 'string' || !id || seen[id]) continue;
    seen[id] = true;
    out.push(id);
    if (out.length >= MAX_IDS) break;
  }
  return out;
}

module.exports = { mergeIds, MAX_IDS };
