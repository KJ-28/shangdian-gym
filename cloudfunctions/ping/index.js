// 云函数模板：ping
// 用于验证云环境连通性：wx.cloud.callFunction({ name: 'ping' })
const cloud = require('wx-server-sdk');

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });

exports.main = async () => {
  return {
    ok: true,
    message: '上电GYM 云环境连通成功',
    timestamp: Date.now()
  };
};
