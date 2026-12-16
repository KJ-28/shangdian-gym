/**
 * 收藏云同步云函数
 *
 * 用户身份由微信云函数上下文 OPENID 提供，无需登录界面。
 * 数据结构：user_favorites 集合中每人一个文档 { _openid, ids: [] }。
 *
 * action:
 *   - sync { ids }: 首次同步，本地与云端取并集（迁移旧收藏）
 *   - replace { ids }: 常规同步/收藏变更后，以本地列表为准覆盖云端
 *   - get: 仅读取云端收藏列表
 *
 * 设计原则：并集合并，避免新设备 / 旧设备互相覆盖；
 * 任何异常都返回 ok:false，由前端回退到本地缓存，不阻断使用。
 */
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const { mergeIds } = require('./merge.js');
const COLLECTION = 'user_favorites';

exports.main = async (event = {}) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  if (!openid) return { ok: false, reason: 'no_openid' };

  const action = event.action || 'get';
  const collection = db.collection(COLLECTION);

  try {
    const query = collection.where({ _openid: openid });
    const res = await query.limit(1).get();
    const doc = res.data && res.data[0];
    const remoteIds = (doc && Array.isArray(doc.ids)) ? doc.ids : [];

    if (action === 'get') {
      return { ok: true, ids: remoteIds };
    }

    if (action === 'sync' || action === 'replace') {
      // 首次 sync 取并集（迁移旧设备收藏）；replace 以本地为准（保证取消收藏生效）
      const resultIds = action === 'sync'
        ? mergeIds(event.ids, remoteIds)
        : mergeIds(event.ids, []);
      const changed = resultIds.length !== remoteIds.length ||
        resultIds.some((id, i) => id !== remoteIds[i]);

      if (!doc) {
        await collection.add({ data: { _openid: openid, ids: resultIds } });
      } else if (changed) {
        await collection.doc(doc._id).update({ data: { ids: resultIds } });
      }
      return { ok: true, ids: resultIds };
    }

    return { ok: false, reason: 'unknown_action' };
  } catch (e) {
    return { ok: false, reason: 'db_error', message: String(e && e.message || e) };
  }
};
