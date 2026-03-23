Page({
  data: {},

  onLoad(options) {
    const sectionName = options.sectionName ? decodeURIComponent(options.sectionName) : '小游戏';
    wx.setNavigationBarTitle({
      title: sectionName
    });
  },

  navigateToMineGame() {
    wx.navigateTo({
      url: '/pages/mine/index'
    });
  },

  navigateTo2048Game() {
    wx.navigateTo({
      url: '/pages/game2048/index'
    });
  },
});