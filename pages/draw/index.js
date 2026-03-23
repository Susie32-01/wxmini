Page({
  data: {
    colors: ['#000000', '#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF', '#808080', '#800000', '#808000', '#008000', '#800080', '#008080', '#000080'],
    sizes: [4, 8, 12, 16, 20],
    currentColor: '#000000',
    currentSize: 8,
    isDrawing: false,
    lastX: 0,
    lastY: 0
  },

  onLoad(options) {
    wx.setNavigationBarTitle({
      title: '画图板'
    });
    this.initCanvas();
  },

  initCanvas() {
    const query = wx.createSelectorQuery();
    query.select('.draw-canvas').boundingClientRect();
    query.exec(res => {
      if (res[0]) {
        const canvasWidth = res[0].width;
        const canvasHeight = res[0].height;
        this.ctx = wx.createCanvasContext('drawCanvas');
        this.ctx.setLineCap('round');
        this.ctx.setLineJoin('round');
        this.clearCanvas();
      }
    });
  },

  startDrawing(e) {
    this.setData({
      isDrawing: true,
      lastX: e.touches[0].x,
      lastY: e.touches[0].y
    });
  },

  drawing(e) {
    if (!this.data.isDrawing) return;
    
    const currentX = e.touches[0].x;
    const currentY = e.touches[0].y;
    
    this.ctx.setStrokeStyle(this.data.currentColor);
    this.ctx.setLineWidth(this.data.currentSize);
    this.ctx.beginPath();
    this.ctx.moveTo(this.data.lastX, this.data.lastY);
    this.ctx.lineTo(currentX, currentY);
    this.ctx.stroke();
    this.ctx.draw(true);
    
    this.setData({
      lastX: currentX,
      lastY: currentY
    });
  },

  stopDrawing() {
    this.setData({
      isDrawing: false
    });
  },

  clearCanvas() {
    this.ctx.clearRect(0, 0, 375, 500);
    this.ctx.draw();
  },

  saveCanvas() {
    wx.canvasToTempFilePath({
      canvasId: 'drawCanvas',
      success: res => {
        wx.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            wx.showToast({
              title: '图片已保存',
              icon: 'success'
            });
          },
          fail: err => {
            console.error('保存失败', err);
            wx.showToast({
              title: '保存失败',
              icon: 'none'
            });
          }
        });
      },
      fail: err => {
        console.error('生成图片失败', err);
        wx.showToast({
          title: '生成图片失败',
          icon: 'none'
        });
      }
    });
  },

  selectColor(e) {
    this.setData({
      currentColor: e.currentTarget.dataset.color
    });
  },

  selectSize(e) {
    this.setData({
      currentSize: e.currentTarget.dataset.size
    });
  }
});