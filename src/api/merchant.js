/**
 * 商家管理端 API — Dashboard 统计
 *
 * 后端接口就绪后将 MOCK 改为 false 即可切换为真实数据
 */

import request from './request'

const MOCK = false

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

/**
 * 商家后台首页统计
 * @returns {Promise<{
 *   todayOrders: number,
 *   todayRevenue: number,
 *   pendingOrders: number,
 *   boardingCount: number,
 *   totalReviews: number,
 *   avgRating: number,
 * }>}
 */
export async function getDashboardStats() {
  if (MOCK) {
    console.warn('[MOCK] getDashboardStats')
    await sleep(400)
    return {
      todayOrders: 3,
      todayRevenue: 780,
      pendingOrders: 2,
      boardingCount: 4,
      totalReviews: 27,
      avgRating: 4.8,
    }
  }
  return request.get('/shop/my/dashboard')
}
