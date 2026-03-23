Page({
  data: {
    board: [],
    rows: 9,
    cols: 9,
    mineCount: 10,
    time: 0,
    gameStatus: 'ready', // ready, playing, gameOver, win
    difficulty: 'easy',
    timer: null,
    rankings: {
      easy: [],
      medium: [],
      hard: []
    },
    showRankings: false,
    rankingTab: 'easy'
  },

  onLoad() {
    wx.setNavigationBarTitle({
      title: '扫雷'
    });
    this.initGame();
    this.loadRankings();
  },

  loadRankings() {
    try {
      const rankings = wx.getStorageSync('mineRankings');
      if (rankings) {
        this.setData({ rankings });
      }
    } catch (e) {
      console.error('Failed to load rankings:', e);
    }
  },

  saveRankings() {
    try {
      wx.setStorageSync('mineRankings', this.data.rankings);
    } catch (e) {
      console.error('Failed to save rankings:', e);
    }
  },

  addRanking() {
    const { time, difficulty, rankings } = this.data;
    
    // 自动获取用户名
    let username = '游客';
    try {
      // 尝试从本地存储获取用户信息
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo && userInfo.nickName) {
        username = userInfo.nickName;
      }
    } catch (e) {
      console.error('Failed to get user info:', e);
    }
    
    const newRankings = { ...rankings };
    
    // 添加新记录
    newRankings[difficulty].push({
      username,
      time,
      date: new Date().toLocaleString()
    });
    
    // 按用时排序
    newRankings[difficulty].sort((a, b) => a.time - b.time);
    
    // 只保留前10名
    newRankings[difficulty] = newRankings[difficulty].slice(0, 10);
    
    // 更新数据并保存
    this.setData({ 
      rankings: newRankings,
      showRankings: true
    });
    this.saveRankings();
  },

  toggleRankings() {
    this.setData({
      showRankings: !this.data.showRankings
    });
  },

  closeRankings() {
    this.setData({
      showRankings: false
    });
  },

  setRankingTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      rankingTab: tab
    });
  },

  initGame() {
    const { rows, cols, mineCount } = this.data;
    const board = [];
    
    // 初始化棋盘
    for (let i = 0; i < rows; i++) {
      const row = [];
      for (let j = 0; j < cols; j++) {
        row.push({
          isMine: false,
          isRevealed: false,
          isFlagged: false,
          isExploded: false,
          adjacentMines: 0
        });
      }
      board.push(row);
    }

    this.setData({
      board,
      time: 0,
      gameStatus: 'ready'
    });
  },

  startGame(firstRow, firstCol) {
    const { rows, cols, mineCount } = this.data;
    const board = JSON.parse(JSON.stringify(this.data.board));
    
    // 生成地雷，确保第一个点击的位置不是地雷
    let minesPlaced = 0;
    while (minesPlaced < mineCount) {
      const row = Math.floor(Math.random() * rows);
      const col = Math.floor(Math.random() * cols);
      
      // 确保不是第一个点击的位置
      if (!board[row][col].isMine && !(row === firstRow && col === firstCol)) {
        board[row][col].isMine = true;
        minesPlaced++;
      }
    }

    // 计算每个单元格的相邻地雷数
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (!board[i][j].isMine) {
          board[i][j].adjacentMines = this.countAdjacentMines(board, i, j);
        }
      }
    }

    this.setData({
      board,
      gameStatus: 'playing'
    });

    // 开始计时
    this.startTimer();
    
    // 返回生成的棋盘
    return board;
  },

  countAdjacentMines(board, row, col) {
    const { rows, cols } = this.data;
    let count = 0;
    
    // 检查周围8个方向
    for (let i = -1; i <= 1; i++) {
      for (let j = -1; j <= 1; j++) {
        if (i === 0 && j === 0) continue;
        
        const newRow = row + i;
        const newCol = col + j;
        
        if (newRow >= 0 && newRow < rows && newCol >= 0 && newCol < cols) {
          if (board[newRow][newCol].isMine) {
            count++;
          }
        }
      }
    }
    
    return count;
  },

  revealCell(e) {
    console.log('revealCell called', e);
    const { row, col } = e.currentTarget.dataset;
    console.log('row:', row, 'col:', col);
    const rowNum = parseInt(row);
    const colNum = parseInt(col);
    console.log('rowNum:', rowNum, 'colNum:', colNum);
    const { gameStatus, rows, cols, mineCount } = this.data;
    console.log('gameStatus:', gameStatus, 'rows:', rows, 'cols:', cols);
    
    if (gameStatus !== 'playing' && gameStatus !== 'ready') return;
    
    // 如果是第一次点击，开始游戏
    if (gameStatus === 'ready') {
      // 初始化棋盘
      const newBoard = [];
      for (let i = 0; i < rows; i++) {
        const row = [];
        for (let j = 0; j < cols; j++) {
          row.push({
            isMine: false,
            isRevealed: false,
            isFlagged: false,
            isExploded: false,
            adjacentMines: 0
          });
        }
        newBoard.push(row);
      }
      
      // 生成地雷，确保第一个点击的位置不是地雷
      let minesPlaced = 0;
      while (minesPlaced < mineCount) {
        const r = Math.floor(Math.random() * rows);
        const c = Math.floor(Math.random() * cols);
        
        // 确保不是第一个点击的位置
        if (!newBoard[r][c].isMine && !(r === rowNum && c === colNum)) {
          newBoard[r][c].isMine = true;
          minesPlaced++;
        }
      }

      // 计算每个单元格的相邻地雷数
      for (let i = 0; i < rows; i++) {
        for (let j = 0; j < cols; j++) {
          if (!newBoard[i][j].isMine) {
            newBoard[i][j].adjacentMines = this.countAdjacentMines(newBoard, i, j);
          }
        }
      }
      
      // 开始计时
      this.startTimer();
      
      // 直接揭示第一个点击的单元格
      if (!newBoard[rowNum][colNum].isMine) {
        this.revealCellRecursive(newBoard, rowNum, colNum);
      }
      
      // 检查是否赢了
      if (this.checkWin(newBoard)) {
        this.setData({ board: newBoard, gameStatus: 'win' });
        this.stopTimer();
        return;
      }
      
      // 更新界面
      this.setData({ 
        board: newBoard, 
        gameStatus: 'playing' 
      });
      console.log('Game started, board updated');
      return;
    }

    // 游戏已经开始，正常处理点击
    const newBoard = JSON.parse(JSON.stringify(this.data.board));
    console.log('Game in progress, board length:', newBoard.length);
    
    // 如果已经标记或已揭示，不处理
    if (newBoard[rowNum][colNum].isFlagged || newBoard[rowNum][colNum].isRevealed) {
      console.log('Cell already flagged or revealed');
      return;
    }

    // 点击到地雷，游戏结束
    if (newBoard[rowNum][colNum].isMine) {
      console.log('Hit mine! Game over');
      newBoard[rowNum][colNum].isRevealed = true;
      newBoard[rowNum][colNum].isExploded = true;
      // 只揭示被点击的那个地雷，不揭示所有地雷
      this.setData({ board: newBoard, gameStatus: 'gameOver' });
      this.stopTimer();
      return;
    }

    // 揭示当前单元格
    console.log('Revealing cell:', rowNum, colNum);
    this.revealCellRecursive(newBoard, rowNum, colNum);

    // 检查是否赢了
    if (this.checkWin(newBoard)) {
      console.log('Game won!');
      this.setData({ board: newBoard, gameStatus: 'win' });
      this.stopTimer();
      // 添加排名记录
      this.addRanking();
      return;
    }

    console.log('Updating board');
    this.setData({ board: newBoard });
  },

  revealCellRecursive(board, row, col) {
    const { rows, cols } = this.data;
    
    // 边界检查
    if (row < 0 || row >= rows || col < 0 || col >= cols) return;
    
    // 如果已经揭示或标记，不处理
    if (board[row][col].isRevealed || board[row][col].isFlagged) return;
    
    // 如果是地雷，不揭示
    if (board[row][col].isMine) return;
    
    // 揭示当前单元格
    board[row][col].isRevealed = true;
    
    // 如果相邻地雷数为0，递归揭示周围单元格
    if (board[row][col].adjacentMines === 0) {
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          if (i === 0 && j === 0) continue;
          this.revealCellRecursive(board, row + i, col + j);
        }
      }
    }
  },

  revealAllMines(board) {
    const { rows, cols } = this.data;
    
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (board[i][j].isMine) {
          board[i][j].isRevealed = true;
        }
      }
    }
  },

  toggleFlag(e) {
    const { row, col } = e.currentTarget.dataset;
    const rowNum = parseInt(row);
    const colNum = parseInt(col);
    const { gameStatus, board } = this.data;
    
    if (gameStatus !== 'playing') return;
    
    const newBoard = JSON.parse(JSON.stringify(board));
    
    // 如果已经揭示，不处理
    if (newBoard[rowNum][colNum].isRevealed) return;
    
    // 切换标记状态
    newBoard[rowNum][colNum].isFlagged = !newBoard[rowNum][colNum].isFlagged;
    this.setData({ board: newBoard });
  },

  checkWin(board) {
    const { rows, cols, mineCount } = this.data;
    let revealedCount = 0;
    
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (board[i][j].isRevealed) {
          revealedCount++;
        }
      }
    }
    
    // 所有非地雷单元格都被揭示
    return revealedCount === rows * cols - mineCount;
  },

  startTimer() {
    this.stopTimer();
    this.setData({ time: 0 });
    
    this.data.timer = setInterval(() => {
      this.setData({
        time: this.data.time + 1
      });
    }, 1000);
  },

  stopTimer() {
    if (this.data.timer) {
      clearInterval(this.data.timer);
      this.data.timer = null;
    }
  },

  restartGame() {
    this.stopTimer();
    this.initGame();
  },

  setDifficulty(e) {
    const { rows, cols, mineCount } = e.currentTarget.dataset;
    const rowsNum = parseInt(rows);
    const colsNum = parseInt(cols);
    const mineCountNum = parseInt(mineCount);
    
    let difficulty = 'easy';
    if (rowsNum === 16 && colsNum === 16 && mineCountNum === 40) {
      difficulty = 'medium';
    } else if (rowsNum === 30 && colsNum === 16 && mineCountNum === 99) {
      difficulty = 'hard';
    }
    
    this.setData({
      rows: rowsNum,
      cols: colsNum,
      mineCount: mineCountNum,
      difficulty
    });
    
    this.restartGame();
  },

  onUnload() {
    this.stopTimer();
  }
});