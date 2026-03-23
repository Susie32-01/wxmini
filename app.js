// app.js
import createBus from './utils/eventBus';

App({
  onLaunch() {
    // 初始化云开发环境
    if (wx.cloud) {
      wx.cloud.init({
        env: 'cloud1-3g99z74972488578',
        traceUser: true
      });
      console.log('云开发环境初始化成功');
    } else {
      console.error('微信版本过低，不支持云开发');
    }
    
    const updateManager = wx.getUpdateManager();

    updateManager.onCheckForUpdate((res) => {
      // console.log(res.hasUpdate)
    });

    updateManager.onUpdateReady(() => {
      wx.showModal({
        title: '更新提示',
        content: '新版本已经准备好，是否重启应用？',
        success(res) {
          if (res.confirm) {
            updateManager.applyUpdate();
          }
        },
      });
    });
  },
  globalData: {
    userInfo: null,
  },

  /** 全局事件总线 */
  eventBus: createBus(),
});
