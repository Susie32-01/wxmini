Page({
  data: {},

  onLoad(options) {
    const sectionName = options.sectionName ? decodeURIComponent(options.sectionName) : '图片';
    wx.setNavigationBarTitle({
      title: sectionName
    });
  },
});