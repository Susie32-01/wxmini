Page({
  data: {},

  onLoad(options) {
    wx.setNavigationBarTitle({
      title: '首页'
    });
  },

  navigateToIdeas() {
    wx.navigateTo({
      url: '/pages/notes/index'
    });
  },

  navigateToNotes() {
    wx.navigateTo({
      url: '/pages/draw/index'
    });
  },

  navigateToTodo() {
    wx.navigateTo({
      url: '/pages/todo/index'
    });
  },

  navigateToGames() {
    wx.navigateTo({
      url: '/pages/games/index'
    });
  }
});