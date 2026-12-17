/**
 * 收藏云函数业务核心（与 wx-server-sdk 解耦，便于直接单测）。
 *
 * 每个用户收藏的每台器械是一条独立文档，文档 ID 由 openid + equipmentId
 * 哈希得到。set 操作是幂等的，不存在“先查后 add”的并发重复问题。
 *
 * action:
 *   - get: 迁移旧版 ids[] 文档（如有）并返回当前收藏 ID 列表
 *   - set { id, favorite }: 写入单个器械的收藏状态
 */
const crypto = require('crypto');
const { mergeIds } = require('./merge.js');

const MAX_ID_LENGTH = 64;
const ID_PATTERN = /^[a-z0-9][a-z0-9-]*$/;
const QUERY_LIMIT = 500;

function docIdFor(openid, equipmentId) {
  return crypto.createHash('sha256').update(`${openid}:${equipmentId}`).digest('hex');
}

function isValidEquipmentId(id) {
  return typeof id === 'string' && id.length > 0 && id.length <= MAX_ID_LENGTH && ID_PATTERN.test(id);
}

/**
 * @param {object} deps
 * @param {{where:Function, doc:Function}} deps.collection 云数据库集合
 * @param {Function} deps.getOpenid 从可信上下文读取 openid
 * @param {Function} [deps.now] 时间源（测试可注入）
 * @param {{error:Function}} [deps.logger] 服务端日志
 */
function createFavoritesHandler({ collection, getOpenid, now = () => Date.now(), logger = console }) {
  async function readDocs(openid) {
    const res = await collection.where({ _openid: openid }).limit(QUERY_LIMIT).get();
    return (res && Array.isArray(res.data)) ? res.data : [];
  }

  async function listFavorites(openid) {
    const docs = await readDocs(openid);
    return mergeIds([], docs.filter((doc) => doc && doc.favorite === true).map((doc) => doc.equipmentId));
  }

  async function migrateLegacy(openid) {
    const docs = await readDocs(openid);
    for (const doc of docs) {
      if (!doc || !Array.isArray(doc.ids)) continue;
      for (const id of mergeIds(doc.ids, [])) {
        if (!isValidEquipmentId(id)) continue;
        await collection.doc(docIdFor(openid, id)).set({
          data: {
            _openid: openid,
            equipmentId: id,
            favorite: true,
            updatedAt: now()
          }
        });
      }
      await collection.doc(doc._id).remove();
    }
  }

  return async function handle(event = {}) {
    const openid = getOpenid();
    if (!openid) return { ok: false, reason: 'no_openid' };
    const action = event.action || 'get';

    try {
      if (action === 'get') {
        await migrateLegacy(openid);
        return { ok: true, ids: await listFavorites(openid) };
      }

      if (action === 'set') {
        if (!isValidEquipmentId(event.id) || typeof event.favorite !== 'boolean') {
          return { ok: false, reason: 'invalid_params' };
        }
        // 客户端每次同步都会先 get（触发旧数据迁移），因此 set 本身无需再查询一次。
        await collection.doc(docIdFor(openid, event.id)).set({
          data: {
            _openid: openid,
            equipmentId: event.id,
            favorite: event.favorite,
            updatedAt: now()
          }
        });
        return { ok: true };
      }

      return { ok: false, reason: 'unknown_action' };
    } catch (e) {
      // 只写服务端日志，不把数据库内部错误文本透传给客户端。
      if (logger && typeof logger.error === 'function') {
        logger.error('[favorites] database operation failed:', action, e && e.message ? e.message : e);
      }
      return { ok: false, reason: 'db_error' };
    }
  };
}

module.exports = { createFavoritesHandler, docIdFor, isValidEquipmentId, MAX_ID_LENGTH, QUERY_LIMIT };
