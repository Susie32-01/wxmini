Page({
  data: {},

  onLoad(options) {
    const sectionName = options.sectionName ? decodeURIComponent(options.sectionName) : '视频';
    wx.setNavigationBarTitle({
      title: sectionName
    });
  },
});