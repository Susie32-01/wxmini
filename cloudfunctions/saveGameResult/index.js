// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { gameType, score, userInfo } = event
    
    // 确保用户信息存在
    let userId = userInfo?.openid || 'anonymous'
    let userName = userInfo?.nickName || '游客'
    
    // 检查用户是否已存在
    const userResult = await db.collection('users').where({
      _openid: userId
    }).get()
    
    // 如果用户不存在，创建新用户
    if (userResult.data.length === 0) {
      await db.collection('users').add({
        data: {
          _openid: userId,
          nickName: userName,
          avatarUrl: userInfo?.avatarUrl || '',
          createdAt: new Date()
        }
      })
    }
    
    // 根据游戏类型保存结果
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
    
    // 保存游戏结果
    await db.collection(collectionName).add({
      data: {
        userId,
        userName,
        score,
        gameType,
        createdAt: new Date()
      }
    })
    
    return {
      success: true,
      message: '游戏结果保存成功'
    }
  } catch (error) {
    console.error('保存游戏结果失败', error)
    return {
      success: false,
      message: '保存游戏结果失败',
      error: error.message
    }
  }
}
