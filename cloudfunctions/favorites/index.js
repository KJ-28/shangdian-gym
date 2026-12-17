const cloud = require('wx-server-sdk');
const { createFavoritesHandler } = require('./core.js');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

const db = cloud.database();
const collection = db.collection('user_favorites');

exports.main = createFavoritesHandler({
  collection,
  getOpenid: () => cloud.getWXContext().OPENID
});
