// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { gameType, limit = 10 } = event
    
    // 根据游戏类型获取排名
    let collectionName
    switch (gameType) {
      case 'mine':
        collectionName = 'mine_game_results'
        break
      case 'game2048':
        collectionName = 'game2048_results'
        break
      default:
        return {
          success: false,
          message: '游戏类型错误'
        }
    }
    
    // 获取排名数据，按分数降序排序，只返回前limit条
    const rankings = await db.collection(collectionName)
      .orderBy('score', 'desc')
      .limit(limit)
      .get()
    
    return {
      success: true,
      data: rankings.data
    }
  } catch (error) {
    console.error('获取游戏排名失败', error)
    return {
      success: false,
      message: '获取游戏排名失败',
      error: error.message
    }
  }
}
