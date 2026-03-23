Page({
  data: {
    grid: [],
    score: 0,
    bestScore: 0,
    gameOver: false,
    gameWon: false,
    previousState: null,
    previousScore: 0,
    touchStartX: 0,
    touchStartY: 0,
    tiles: [],
    showRankingsPanel: false,
    rankings: []
  },

  onLoad() {
    this.initGame();
  },

  initGame() {
    // 初始化网格
    const grid = Array(4).fill().map(() => Array(4).fill(0));
    
    // 随机生成两个数字
    this.addRandomTile(grid);
    this.addRandomTile(grid);
    
    console.log('初始化后的网格:', grid);
    
    // 从本地存储获取最高分
    const bestScore = wx.getStorageSync('2048BestScore') || 0;
    
    // 初始化tiles数据
    const tiles = this.createTilesFromGrid(grid);
    
    this.setData({
      grid,
      tiles,
      score: 0,
      bestScore,
      gameOver: false,
      gameWon: false,
      previousState: null,
      previousScore: 0
    }, () => {
      console.log('setData完成后的网格:', this.data.grid);
    });
  },

  createTilesFromGrid(grid) {
    const tiles = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] !== 0) {
          tiles.push({
            value: grid[i][j],
            row: i,
            col: j,
            id: Date.now() + Math.random(),
            merged: false,
            new: false
          });
        }
      }
    }
    return tiles;
  },

  addRandomTile(grid) {
    // 找出所有空位置
    const emptyCells = [];
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 0) {
          emptyCells.push({ i, j });
        }
      }
    }
    
    if (emptyCells.length > 0) {
      // 随机选择一个空位置
      const randomCell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
      // 70%概率生成2，30%概率生成4
      grid[randomCell.i][randomCell.j] = Math.random() < 0.7 ? 2 : 4;
    }
  },

  moveLeft(grid) {
    let scoreIncrease = 0;
    const newGrid = grid.map(row => {
      // 移除所有0
      let filteredRow = row.filter(cell => cell !== 0);
      // 合并相同的数字
      let i = 0;
      while (i < filteredRow.length - 1) {
        if (filteredRow[i] === filteredRow[i + 1]) {
          filteredRow[i] *= 2;
          scoreIncrease += filteredRow[i];
          filteredRow.splice(i + 1, 1);
        } else {
          i++;
        }
      }
      // 补0
      while (filteredRow.length < 4) {
        filteredRow.push(0);
      }
      return filteredRow;
    });
    return { grid: newGrid, scoreIncrease };
  },

  moveRight(grid) {
    let scoreIncrease = 0;
    const newGrid = grid.map(row => {
      // 移除所有0
      let filteredRow = row.filter(cell => cell !== 0);
      // 合并相同的数字
      let i = filteredRow.length - 1;
      while (i > 0) {
        if (filteredRow[i] === filteredRow[i - 1]) {
          filteredRow[i] *= 2;
          scoreIncrease += filteredRow[i];
          filteredRow.splice(i - 1, 1);
        } else {
          i--;
        }
      }
      // 补0
      while (filteredRow.length < 4) {
        filteredRow.unshift(0);
      }
      return filteredRow;
    });
    return { grid: newGrid, scoreIncrease };
  },

  moveUp(grid) {
    let scoreIncrease = 0;
    const newGrid = Array(4).fill().map(() => Array(4).fill(0));
    // 对每一列进行处理
    for (let j = 0; j < 4; j++) {
      // 提取列
      const column = [];
      for (let i = 0; i < 4; i++) {
        if (grid[i][j] !== 0) {
          column.push(grid[i][j]);
        }
      }
      // 合并相同的数字
      let i = 0;
      while (i < column.length - 1) {
        if (column[i] === column[i + 1]) {
          column[i] *= 2;
          scoreIncrease += column[i];
          column.splice(i + 1, 1);
        } else {
          i++;
        }
      }
      // 补0
      while (column.length < 4) {
        column.push(0);
      }
      // 写回列
      for (let i = 0; i < 4; i++) {
        newGrid[i][j] = column[i];
      }
    }
    return { grid: newGrid, scoreIncrease };
  },

  moveDown(grid) {
    let scoreIncrease = 0;
    const newGrid = Array(4).fill().map(() => Array(4).fill(0));
    // 对每一列进行处理
    for (let j = 0; j < 4; j++) {
      // 提取列
      const column = [];
      for (let i = 0; i < 4; i++) {
        if (grid[i][j] !== 0) {
          column.push(grid[i][j]);
        }
      }
      // 合并相同的数字
      let i = column.length - 1;
      while (i > 0) {
        if (column[i] === column[i - 1]) {
          column[i] *= 2;
          scoreIncrease += column[i];
          column.splice(i - 1, 1);
        } else {
          i--;
        }
      }
      // 补0
      while (column.length < 4) {
        column.unshift(0);
      }
      // 写回列
      for (let i = 0; i < 4; i++) {
        newGrid[i][j] = column[i];
      }
    }
    return { grid: newGrid, scoreIncrease };
  },



  isGridEqual(grid1, grid2) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid1[i][j] !== grid2[i][j]) {
          return false;
        }
      }
    }
    return true;
  },

  canMove(grid) {
    // 检查是否有空位置
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 0) {
          return true;
        }
      }
    }
    
    // 检查是否有相邻的相同数字
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const current = grid[i][j];
        // 检查右侧
        if (j < 3 && current === grid[i][j + 1]) {
          return true;
        }
        // 检查下方
        if (i < 3 && current === grid[i + 1][j]) {
          return true;
        }
      }
    }
    
    return false;
  },

  checkGameWon(grid) {
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (grid[i][j] === 2048) {
          return true;
        }
      }
    }
    return false;
  },

  performMove(direction) {
    // 保存当前状态用于撤销
    this.data.previousState = JSON.parse(JSON.stringify(this.data.grid));
    this.data.previousScore = this.data.score;
    
    let result;
    switch (direction) {
      case 'left':
        result = this.moveLeft(JSON.parse(JSON.stringify(this.data.grid)));
        break;
      case 'right':
        result = this.moveRight(JSON.parse(JSON.stringify(this.data.grid)));
        break;
      case 'up':
        result = this.moveUp(JSON.parse(JSON.stringify(this.data.grid)));
        break;
      case 'down':
        result = this.moveDown(JSON.parse(JSON.stringify(this.data.grid)));
        break;
    }
    
    const newGrid = result.grid;
    const scoreIncrease = result.scoreIncrease;
    
    // 检查网格是否发生变化
    if (!this.isGridEqual(this.data.grid, newGrid)) {
      // 计算新的tiles状态
      const newTiles = this.calculateNewTiles(this.data.grid, newGrid, direction);
      
      // 先更新tiles，触发动画
      this.setData({
        tiles: newTiles
      });
      
      // 延迟添加新数字，等待动画完成
      setTimeout(() => {
        // 添加新数字
        this.addRandomTile(newGrid);
        
        // 检查游戏是否胜利
        const gameWon = this.checkGameWon(newGrid);
        
        // 检查游戏是否结束
        const gameOver = !this.canMove(newGrid);
        
        // 更新分数
        const newScore = this.data.score + scoreIncrease;
        
        // 更新最高分
        let bestScore = this.data.bestScore;
        if (newScore > bestScore) {
          bestScore = newScore;
          wx.setStorageSync('2048BestScore', bestScore);
        }
        
        // 重新创建tiles，移除动画状态
        const finalTiles = this.createTilesFromGrid(newGrid);
        
        this.setData({
          grid: newGrid,
          tiles: finalTiles,
          score: newScore,
          bestScore,
          gameWon: gameWon || this.data.gameWon, // 保持胜利状态
          gameOver
        });
        
        // 如果游戏结束，保存分数
        if (gameOver) {
          this.saveScore();
        }
      }, 200);
    }
  },

  calculateNewTiles(oldGrid, newGrid, direction) {
    const newTiles = [];
    const mergedTiles = new Set();
    
    // 遍历新网格，找到移动后的数字
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        if (newGrid[i][j] !== 0) {
          // 找到这个数字在旧网格中的位置
          let oldRow = i, oldCol = j;
          let found = false;
          
          // 根据方向查找旧位置
          switch (direction) {
            case 'left':
              for (let k = j + 1; k < 4; k++) {
                if (oldGrid[i][k] === newGrid[i][j] && !mergedTiles.has(`${i},${k}`)) {
                  oldRow = i;
                  oldCol = k;
                  mergedTiles.add(`${i},${k}`);
                  found = true;
                  break;
                }
              }
              break;
            case 'right':
              for (let k = j - 1; k >= 0; k--) {
                if (oldGrid[i][k] === newGrid[i][j] && !mergedTiles.has(`${i},${k}`)) {
                  oldRow = i;
                  oldCol = k;
                  mergedTiles.add(`${i},${k}`);
                  found = true;
                  break;
                }
              }
              break;
            case 'up':
              for (let k = i + 1; k < 4; k++) {
                if (oldGrid[k][j] === newGrid[i][j] && !mergedTiles.has(`${k},${j}`)) {
                  oldRow = k;
                  oldCol = j;
                  mergedTiles.add(`${k},${j}`);
                  found = true;
                  break;
                }
              }
              break;
            case 'down':
              for (let k = i - 1; k >= 0; k--) {
                if (oldGrid[k][j] === newGrid[i][j] && !mergedTiles.has(`${k},${j}`)) {
                  oldRow = k;
                  oldCol = j;
                  mergedTiles.add(`${k},${j}`);
                  found = true;
                  break;
                }
              }
              break;
          }
          
          // 如果没找到，可能是合并后的数字
          if (!found) {
            // 检查是否是合并产生的数字
            switch (direction) {
              case 'left':
                for (let k = j + 1; k < 4; k++) {
                  for (let l = k + 1; l < 4; l++) {
                    if (oldGrid[i][k] + oldGrid[i][l] === newGrid[i][j]) {
                      oldRow = i;
                      oldCol = k;
                      mergedTiles.add(`${i},${k}`);
                      mergedTiles.add(`${i},${l}`);
                      found = true;
                      break;
                    }
                  }
                  if (found) break;
                }
                break;
              case 'right':
                for (let k = j - 1; k >= 0; k--) {
                  for (let l = k - 1; l >= 0; l--) {
                    if (oldGrid[i][k] + oldGrid[i][l] === newGrid[i][j]) {
                      oldRow = i;
                      oldCol = k;
                      mergedTiles.add(`${i},${k}`);
                      mergedTiles.add(`${i},${l}`);
                      found = true;
                      break;
                    }
                  }
                  if (found) break;
                }
                break;
              case 'up':
                for (let k = i + 1; k < 4; k++) {
                  for (let l = k + 1; l < 4; l++) {
                    if (oldGrid[k][j] + oldGrid[l][j] === newGrid[i][j]) {
                      oldRow = k;
                      oldCol = j;
                      mergedTiles.add(`${k},${j}`);
                      mergedTiles.add(`${l},${j}`);
                      found = true;
                      break;
                    }
                  }
                  if (found) break;
                }
                break;
              case 'down':
                for (let k = i - 1; k >= 0; k--) {
                  for (let l = k - 1; l >= 0; l--) {
                    if (oldGrid[k][j] + oldGrid[l][j] === newGrid[i][j]) {
                      oldRow = k;
                      oldCol = j;
                      mergedTiles.add(`${k},${j}`);
                      mergedTiles.add(`${l},${j}`);
                      found = true;
                      break;
                    }
                  }
                  if (found) break;
                }
                break;
            }
          }
          
          // 计算移动距离和方向
          const deltaRow = i - oldRow;
          const deltaCol = j - oldCol;
          
          // 检查是否是新数字（在旧网格中不存在）
          const isNew = !found && oldGrid[i][j] === 0;
          
          // 只有在位置或值发生变化时才添加动画
          const hasChanged = deltaRow !== 0 || deltaCol !== 0 || isNew;
          
          newTiles.push({
            value: newGrid[i][j],
            row: i,
            col: j,
            oldRow: oldRow,
            oldCol: oldCol,
            deltaRow: deltaRow,
            deltaCol: deltaCol,
            id: Date.now() + Math.random(),
            merged: hasChanged && (deltaRow !== 0 || deltaCol !== 0),
            new: hasChanged && isNew
          });
        }
      }
    }
    
    return newTiles;
  },

  touchStart(e) {
    this.data.touchStartX = e.touches[0].clientX;
    this.data.touchStartY = e.touches[0].clientY;
  },

  touchEnd(e) {
    if (this.data.gameOver || this.data.gameWon) return;
    
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    
    const deltaX = touchEndX - this.data.touchStartX;
    const deltaY = touchEndY - this.data.touchStartY;
    
    let gestureDir = '无';
    let moveDir = '无';
    
    // 确定移动方向
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      // 垂直移动
      if (Math.abs(deltaY) > 10) { // 最小移动距离
        if (deltaY > 0) {
          gestureDir = '向下';
          moveDir = '向下';
          this.performMove('down');
        } else {
          gestureDir = '向上';
          moveDir = '向上';
          this.performMove('up');
        }
      }
    } else {
      // 水平移动
      if (Math.abs(deltaX) > 10) { // 最小移动距离
        if (deltaX > 0) {
          gestureDir = '向右';
          moveDir = '向右';
          this.performMove('right');
        } else {
          gestureDir = '向左';
          moveDir = '向左';
          this.performMove('left');
        }
      }
    }
    

  },

  restartGame() {
    // 保存当前分数
    this.saveScore();
    this.initGame();
  },

  undoMove() {
    if (this.data.previousState) {
      const previousGrid = this.data.previousState;
      const previousScore = this.data.previousScore;
      
      // 重新生成tiles数组
      const tiles = this.createTilesFromGrid(previousGrid);
      
      this.setData({
        grid: previousGrid,
        score: previousScore,
        tiles: tiles,
        previousState: null,
        previousScore: 0
      });
    }
  },

  continueGame() {
    this.setData({
      gameWon: false
    });
  },

  // 保存分数到排名
  saveScore() {
    if (this.data.score <= 0) return;
    
    // 调用云函数保存游戏结果
    wx.cloud.callFunction({
      name: 'saveGameResult',
      data: {
        gameType: 'game2048',
        score: this.data.score,
        userInfo: getApp().globalData.userInfo
      },
      success: res => {
        console.log('保存游戏结果成功', res);
      },
      fail: err => {
        console.error('保存游戏结果失败', err);
        // 失败时使用本地存储作为备份
        this.saveScoreLocal();
      }
    });
  },

  // 本地存储备份
  saveScoreLocal() {
    if (this.data.score <= 0) return;
    
    // 获取现有的排名
    let rankings = wx.getStorageSync('2048Rankings') || [];
    
    // 添加新分数
    rankings.push({
      score: this.data.score,
      date: new Date().toLocaleString('zh-CN')
    });
    
    // 按分数降序排序
    rankings.sort((a, b) => b.score - a.score);
    
    // 只保留前10名
    rankings = rankings.slice(0, 10);
    
    // 保存到本地存储
    wx.setStorageSync('2048Rankings', rankings);
    console.log('保存排名到本地:', rankings);
  },

  // 显示排名面板
  showRankings() {
    // 调用云函数获取排名数据
    wx.cloud.callFunction({
      name: 'getGameRankings',
      data: {
        gameType: 'game2048',
        limit: 10
      },
      success: res => {
        console.log('获取排名成功', res);
        if (res.result && res.result.success) {
          let rankings = res.result.data || [];
          // 格式化排名数据
          rankings = rankings.map(item => ({
            score: item.score,
            date: new Date(item.createdAt).toLocaleString('zh-CN'),
            userName: item.userName || '游客'
          }));
          this.setData({
            rankings,
            showRankingsPanel: true
          });
        } else {
          // 失败时使用本地存储作为备份
          this.showRankingsLocal();
        }
      },
      fail: err => {
        console.error('获取排名失败', err);
        // 失败时使用本地存储作为备份
        this.showRankingsLocal();
      }
    });
  },

  // 显示本地排名
  showRankingsLocal() {
    // 加载本地排名数据
    const rankings = wx.getStorageSync('2048Rankings') || [];
    console.log('加载本地排名:', rankings);
    
    this.setData({
      rankings,
      showRankingsPanel: true
    });
  },

  // 隐藏排名面板
  hideRankings() {
    this.setData({
      showRankingsPanel: false
    });
  }
});