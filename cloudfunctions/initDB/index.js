// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    // 创建用户信息表
    await db.createCollection('users')
    console.log('创建用户信息表成功')
    
    // 创建扫雷游戏结果表
    await db.createCollection('mine_game_results')
    console.log('创建扫雷游戏结果表成功')
    
    // 创建2048游戏结果表
    await db.createCollection('game2048_results')
    console.log('创建2048游戏结果表成功')
    
    return {
      success: true,
      message: '数据库初始化成功'
    }
  } catch (error) {
    console.error('数据库初始化失败', error)
    return {
      success: false,
      message: '数据库初始化失败',
      error: error.message
    }
  }
}
