const { test } = require('node:test');
const assert = require('node:assert/strict');

const favorites = require('../utils/favorites.js');
const favoritesCloud = require('../utils/favorites-cloud.js');
const favoritesSync = require('../utils/favorites-sync.js');
const cloudMerge = require('../cloudfunctions/favorites/merge.js');
const { createFavoritesHandler, docIdFor, isValidEquipmentId } = require('../cloudfunctions/favorites/core.js');

const KEY = favorites.KEY;
const clone = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));

function createStorage(initial) {
  const map = new Map();
  for (const [k, v] of Object.entries(initial || {})) map.set(k, clone(v));
  let writeFailure = false;
  return {
    getStorageSync(k) { return clone(map.get(k)); },
    setStorageSync(k, v) {
      if (writeFailure) throw new Error('quota exceeded');
      map.set(k, clone(v));
    },
    failWrites(flag) { writeFailure = flag; },
    raw(k) { return map.get(k); }
  };
}

function createCollection() {
  const docs = new Map();
  const calls = { queries: 0, sets: 0, removes: 0 };
  return {
    docs,
    calls,
    where(query) {
      return {
        limit(limit) {
          return {
            async get() {
              calls.queries += 1;
              const rows = [];
              for (const doc of docs.values()) {
                if (Object.keys(query).every((key) => doc[key] === query[key])) rows.push(clone(doc));
                if (rows.length >= limit) break;
              }
              return { data: rows };
            }
          };
        }
      };
    },
    doc(id) {
      return {
        async set({ data }) {
          calls.sets += 1;
          docs.set(id, Object.assign({ _id: id }, clone(data)));
        },
        async remove() {
          calls.removes += 1;
          docs.delete(id);
        }
      };
    }
  };
}

function createServer(openid = 'user-a') {
  const collection = createCollection();
  const logs = [];
  const handler = createFavoritesHandler({
    collection,
    getOpenid: () => openid,
    now: () => 1760000000000,
    logger: { error: (...args) => logs.push(args) }
  });
  return { collection, logs, handler };
}

function clientFor(storage, handler) {
  return {
    getStorageSync: storage.getStorageSync,
    setStorageSync: storage.setStorageSync,
    cloud: {
      callFunction(options) {
        Promise.resolve()
          .then(() => handler(clone(options.data)))
          .then(
            (result) => options.success({ result }),
            (error) => options.fail({ errMsg: String(error && error.message || error) })
          );
      }
    }
  };
}

test('收藏合并：前端与云函数纯函数规则一致且限制上限', () => {
  const a = ['x', 'y', 'x', '', null, 'z'];
  const b = ['y', 'w', 42, 'v'];
  assert.deepStrictEqual(cloudMerge.mergeIds(a, b), ['x', 'y', 'z', 'w', 'v']);
  assert.deepStrictEqual(favorites.mergeIds(a, b), cloudMerge.mergeIds(a, b));
  const big = Array.from({ length: 600 }, (_, i) => 'id' + i);
  assert.equal(cloudMerge.mergeIds(big, []).length, cloudMerge.MAX_IDS);
  assert.equal(favorites.mergeIds(big, []).length, favorites.MAX_IDS);
});

test('云函数核心：未登录/非法参数/未知动作均被拒绝', async () => {
  const denied = createFavoritesHandler({
    collection: createCollection(),
    getOpenid: () => ''
  });
  assert.deepEqual(await denied({ action: 'get' }), { ok: false, reason: 'no_openid' });

  const { handler } = createServer();
  for (const event of [
    { action: 'set', id: 'chest-press', favorite: 'yes' },
    { action: 'set', id: 'Bad ID', favorite: true },
    { action: 'set', id: '../escape', favorite: true },
    { action: 'set', id: '', favorite: true }
  ]) {
    assert.deepEqual(await handler(event), { ok: false, reason: 'invalid_params' });
  }
  assert.deepEqual(await handler({ action: 'replace', ids: ['x'] }), { ok: false, reason: 'unknown_action' });
  assert.equal(isValidEquipmentId('chest-press'), true);
  assert.equal(isValidEquipmentId('a'.repeat(65)), false);
});

test('云函数核心：单项 set 幂等，get 只返回当前用户自己的收藏', async () => {
  const { collection, handler } = createServer('alice');
  await handler({ action: 'set', id: 'chest-press', favorite: true });
  await handler({ action: 'set', id: 'chest-press', favorite: true });
  await handler({ action: 'set', id: 'rower', favorite: true });
  assert.deepEqual((await handler({ action: 'get' })).ids.sort(), ['chest-press', 'rower']);
  assert.equal(collection.docs.size, 2, '同一用户同一器械只应有一条文档');

  const bob = createFavoritesHandler({
    collection,
    getOpenid: () => 'bob',
    now: () => 1
  });
  assert.deepEqual(await bob({ action: 'get' }), { ok: true, ids: [] });
  await bob({ action: 'set', id: 'dumbbell', favorite: true });
  assert.deepEqual((await handler({ action: 'get' })).ids.sort(), ['chest-press', 'rower']);

  await handler({ action: 'set', id: 'rower', favorite: false });
  assert.deepEqual((await handler({ action: 'get' })).ids, ['chest-press']);
  assert.equal(collection.docs.get(docIdFor('alice', 'rower')).favorite, false);
});

test('云函数核心：旧版 ids[] 文档会迁移到逐项文档并删除旧文档', async () => {
  const { collection, handler } = createServer('legacy-user');
  collection.docs.set('legacy-doc', {
    _id: 'legacy-doc',
    _openid: 'legacy-user',
    ids: ['chest-press', 'rower', 'chest-press', 'bad id']
  });
  const first = await handler({ action: 'get' });
  assert.deepEqual(first, { ok: true, ids: ['chest-press', 'rower'] });
  assert.equal(collection.docs.has('legacy-doc'), false, '旧文档迁移后应删除');
  assert.equal(collection.docs.size, 2);
  assert.deepEqual(await handler({ action: 'get' }), first, '重复 get 幂等');
});

test('云函数核心：数据库异常只记服务端日志，不把内部文本返回客户端', async () => {
  const logs = [];
  const handler = createFavoritesHandler({
    collection: {
      where() { throw new Error('internal collection path secret'); }
    },
    getOpenid: () => 'user-a',
    logger: { error: (...args) => logs.push(args) }
  });
  const result = await handler({ action: 'get' });
  assert.deepEqual(result, { ok: false, reason: 'db_error' });
  assert.equal('message' in result, false);
  assert.equal(logs.length, 1);
  assert.ok(String(logs[0][2]).includes('internal collection path secret'));
});

test('多设备：A 新增、B 新增与取消收藏都能同步，不会用旧整表覆盖新收藏', async () => {
  const server = createServer('shared-user');
  const sa = createStorage();
  const sb = createStorage();
  const a = clientFor(sa, server.handler);
  const b = clientFor(sb, server.handler);

  assert.equal(favorites.toggleFavorite(a, 'chest-press').ok, true);
  assert.equal((await favoritesCloud.syncFavorites(a)).ok, true);

  // B 是另一台首次使用的设备，应拉取 A 的收藏后再添加自己的。
  let pb = await favoritesCloud.syncFavorites(b);
  assert.deepEqual(pb.ids, ['chest-press']);
  assert.equal(favorites.toggleFavorite(b, 'rower').ok, true);
  await favoritesCloud.syncFavorites(b);

  const pa = await favoritesCloud.syncFavorites(a);
  assert.deepEqual(pa.ids, ['chest-press', 'rower']);
  assert.deepEqual(favorites.getFavorites(a), ['chest-press', 'rower']);

  // B 取消收藏，A 再次同步后也消失；A 的旧本地列表不能把 rower 带回来。
  assert.equal(favorites.toggleFavorite(b, 'rower').ok, true);
  await favoritesCloud.syncFavorites(b);
  const pa2 = await favoritesCloud.syncFavorites(a);
  assert.deepEqual(pa2.ids, ['chest-press']);
  assert.deepEqual((await server.handler({ action: 'get' })).ids, ['chest-press']);
});

test('断网：收藏立即生效并留在队列，恢复后自动补传且不丢云端已有收藏', async () => {
  const server = createServer('offline-user');
  const storage = createStorage();
  const online = clientFor(storage, server.handler);
  await favoritesCloud.syncFavorites(online);
  await server.handler({ action: 'set', id: 'old-cloud', favorite: true });

  const offline = {
    getStorageSync: storage.getStorageSync,
    setStorageSync: storage.setStorageSync,
    cloud: {
      callFunction(options) { options.fail({ errMsg: 'network down' }); }
    }
  };
  assert.equal(favorites.toggleFavorite(offline, 'local-new').ok, true);
  const failed = await favoritesCloud.pushFavorites(offline);
  assert.equal(failed.ok, false);
  assert.equal(favorites.isFavorite(storage, 'local-new'), true, '断网时本地收藏仍生效');
  assert.equal(favorites.getPending(storage).length, 1, '失败操作要保留待重试');

  const recovered = await favoritesCloud.syncFavorites(online);
  assert.equal(recovered.ok, true);
  assert.deepEqual(recovered.ids.sort(), ['local-new', 'old-cloud']);
  assert.equal(favorites.getPending(storage).length, 0);
  assert.deepEqual((await server.handler({ action: 'get' })).ids.sort(), ['local-new', 'old-cloud']);
});

test('旧版本地数组迁移：首次同步把旧收藏补到云端，再与远端合并', async () => {
  const server = createServer('upgrade-user');
  await server.handler({ action: 'set', id: 'remote-item', favorite: true });
  const storage = createStorage({ [KEY]: ['legacy-item'] });
  const client = clientFor(storage, server.handler);
  const result = await favoritesCloud.syncFavorites(client);
  assert.equal(result.ok, true);
  assert.deepEqual(result.ids.sort(), ['legacy-item', 'remote-item']);
  assert.equal(favorites.readState(storage).legacy, false);
  assert.equal(favorites.readState(storage).state.migrated, true);
});

test('竞态：首次同步在途时取消收藏，旧响应不能把取消操作恢复', async () => {
  const server = createServer('race-user');
  await server.handler({ action: 'set', id: 'remote-item', favorite: true });
  const storage = createStorage({ [KEY]: ['chest-press'] });
  let releaseFirstSet;
  let blocked = false;
  const client = {
    getStorageSync: storage.getStorageSync,
    setStorageSync: storage.setStorageSync,
    cloud: {
      callFunction(options) {
        const respond = () => Promise.resolve(server.handler(clone(options.data))).then(
          (result) => options.success({ result }),
          (error) => options.fail({ errMsg: String(error) })
        );
        if (!blocked && options.data.action === 'set' && options.data.favorite === true) {
          blocked = true;
          releaseFirstSet = respond;
          return;
        }
        respond();
      }
    }
  };

  const firstSync = favoritesCloud.syncFavorites(client);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(blocked, true, '首个新增请求应处于在途状态');

  assert.equal(favorites.toggleFavorite(client, 'chest-press').isFav, false);
  const queuedPush = favoritesCloud.pushFavorites(client);
  releaseFirstSet();
  await Promise.all([firstSync, queuedPush]);

  assert.equal(favorites.isFavorite(storage, 'chest-press'), false, '取消收藏不能被旧同步响应恢复');
  assert.deepEqual((await server.handler({ action: 'get' })).ids, ['remote-item']);
  assert.equal(favorites.getPending(storage).length, 0);
});

test('竞态：拉取响应在途时新增收藏，拉取结果必须叠加未确认操作', async () => {
  const server = createServer('pull-race-user');
  await server.handler({ action: 'set', id: 'old', favorite: true });
  const storage = createStorage();
  let releaseGet;
  let blocked = false;
  const client = {
    getStorageSync: storage.getStorageSync,
    setStorageSync: storage.setStorageSync,
    cloud: {
      callFunction(options) {
        const respond = () => Promise.resolve(server.handler(clone(options.data))).then(
          (result) => options.success({ result }),
          (error) => options.fail({ errMsg: String(error) })
        );
        if (!blocked && options.data.action === 'get') {
          blocked = true;
          releaseGet = respond;
          return;
        }
        respond();
      }
    }
  };

  const firstSync = favoritesCloud.syncFavorites(client);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(blocked, true, 'get 请求应处于在途状态');
  assert.equal(favorites.toggleFavorite(client, 'new-one').isFav, true);
  const queuedPush = favoritesCloud.pushFavorites(client);
  releaseGet();
  await Promise.all([firstSync, queuedPush]);

  assert.deepEqual(favorites.getFavorites(storage).sort(), ['new-one', 'old']);
  assert.deepEqual((await server.handler({ action: 'get' })).ids.sort(), ['new-one', 'old']);
});

test('损坏/无法写入的本地存储：不拿空列表清空云端，也不丢失待同步操作', async () => {
  const server = createServer('corrupt-user');
  await server.handler({ action: 'set', id: 'safe-item', favorite: true });
  const corrupt = createStorage({ [KEY]: 'not-valid-json-object' });
  const corruptClient = clientFor(corrupt, server.handler);
  const res = await favoritesCloud.syncFavorites(corruptClient);
  assert.equal(res.ok, false);
  assert.equal(res.reason, 'storage_corrupt');
  assert.equal(server.collection.calls.sets, 1, '损坏的本地数据不应触发任何云端写入');
  assert.deepEqual((await server.handler({ action: 'get' })).ids, ['safe-item']);

  const storage = createStorage();
  const client = clientFor(storage, server.handler);
  await favoritesCloud.syncFavorites(client);
  storage.failWrites(true);
  const toggled = favorites.toggleFavorite(client, 'unsaved');
  assert.equal(toggled.ok, false);
  assert.equal(favorites.isFavorite(storage, 'unsaved'), false);
  storage.failWrites(false);
  assert.equal(favorites.isFavorite(storage, 'unsaved'), false);
});

test('页面接入：详情页同步回调以当前本地状态为准，空结果也会二次拉取队列', async () => {
  const fs = require('node:fs');
  const path = require('node:path');
  const root = path.join(__dirname, '..');
  const detail = fs.readFileSync(path.join(root, 'pages/equipment-detail/equipment-detail.js'), 'utf8');
  assert.ok(detail.includes('favorites.getFavorites(wx)'), '详情页应读取当前收藏状态，而不是信任旧回调参数');
  assert.ok(detail.includes('pushFavorites(wx)'), '收藏变更后应触发同步');
  const cloudSrc = fs.readFileSync(path.join(root, 'utils/favorites-cloud.js'), 'utf8');
  assert.ok(!cloudSrc.includes("'replace'"), '不应再整表覆盖云端');
  for (const page of ['equipment', 'equipment-detail', 'my']) {
    const src = fs.readFileSync(path.join(root, `pages/${page}/${page}.js`), 'utf8');
    assert.ok(src.includes('syncOnShow'), `${page} 页应在 onShow 同步收藏`);
  }
});

test('syncOnShow：真实同步后把最新收藏回调给页面并返回同一结果', async () => {
  const server = createServer('show-user');
  await server.handler({ action: 'set', id: 'remote-only', favorite: true });
  const storage = createStorage();
  const client = clientFor(storage, server.handler);
  assert.equal(favorites.toggleFavorite(client, 'local-new').ok, true);
  let seen = null;
  const returned = await favoritesSync.syncOnShow(client, (ids) => { seen = ids; });
  assert.deepEqual(seen.slice().sort(), ['local-new', 'remote-only']);
  assert.deepEqual(returned, seen);
  assert.deepEqual(favorites.getFavorites(storage).sort(), ['local-new', 'remote-only']);

  const offline = {
    getStorageSync: storage.getStorageSync,
    setStorageSync: storage.setStorageSync
  };
  let fallback = null;
  const ids = await favoritesSync.syncOnShow(offline, (value) => { fallback = value; });
  assert.deepEqual(fallback, ids);
});
