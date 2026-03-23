Page({
  data: {},

  onLoad(options) {
    const sectionName = options.sectionName ? decodeURIComponent(options.sectionName) : '阅读';
    wx.setNavigationBarTitle({
      title: sectionName
    });
  },
});