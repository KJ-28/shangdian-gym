// app.js
// 云环境 ID 放在 config.js（本地真实值，已 gitignore）；公开仓库只有 config.example.js 模板
const config = require('./config.js');

App({
  onLaunch() {
    if (!wx.cloud) {
      console.error('基础库版本过低，请升级到 2.2.1 及以上以使用云能力');
      return;
    }
    wx.cloud.init({
      env: config.cloudEnv,
      traceUser: true
    });
  },
  globalData: {}
})
