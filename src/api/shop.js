/**
 * 商家服务 API — shop-service
 *
 * 返回数据类型说明见各函数 JSDoc
 */

import request from './request'

/**
 * 商家列表（搜索/筛选）
 * @param {Object} params
 * @param {string} [params.keyword] - 搜索关键词
 * @param {number} [params.page=1]  - 页码
 * @param {number} [params.size=10] - 每页数量
 * @param {string} [params.sort]    - 排序方式: 'rating'|'price_asc'|'price_desc'|'distance'
 * @returns {Promise<{
 *   total: number,
 *   pages: number,
 *   records: Array<{
 *     id: number, name: string, avatar: string, rating: number,
 *     price: number, tags: string[], address: string, distance: number|null
 *   }>
 * }>}
 */
export function getShopList(params) {
  return request.get('/shop/list', { params })
}

/**
 * 商家详情
 * @param {number} id - 商家ID
 * @returns {Promise<{
 *   id: number, name: string, avatar: string, photos: string[],
 *   rating: number, price: number, tags: string[], address: string,
 *   phone: string, description: string, services: string[], notice: string
 * }>}
 */
export function getShopDetail(id) {
  return request.get(`/shop/detail/${id}`)
}

/**
 * 商家档期查询
 * @param {number} shopId                    - 商家ID
 * @param {string} [params.startDate]        - 开始日期 (YYYY-MM-DD)
 * @param {string} [params.endDate]          - 结束日期 (YYYY-MM-DD)
 * @returns {Promise<{
 *   shopId: number,
 *   schedules: Array<{date: string, available: number, price: number}>
 * }>}
 */
export function getShopSchedule(shopId, params) {
  return request.get(`/shop/schedule/${shopId}`, { params })
}

/**
 * 发布/更新档期（商家端）
 * @param {Array<{date: string, available: number, price: number}>} dates
 * @returns {Promise<{success: boolean, count: number}>}
 */
export function publishSchedule(dates) {
  return request.post('/shop/schedule', { dates })
}

/**
 * 扣减档期库存
 * @param {string} date     - 日期 (YYYY-MM-DD)
 * @param {number} delta    - 扣减数量（负数表示释放）
 * @returns {Promise<{success: boolean, available: number}>}
 */
export function deductSchedule(date, delta) {
  return request.put(`/shop/schedule/${date}`, { date, delta })
}

/**
 * 商家入驻申请
 * @param {Object} params
 * @param {string} params.name        - 门店名称
 * @param {string} params.phone       - 联系电话
 * @param {string} params.address     - 门店地址
 * @param {string} params.description - 门店描述
 * @param {string[]} params.tags      - 标签
 * @param {string[]} params.services  - 服务项目
 * @returns {Promise<{shopId: number, status: 'pending'}>}
 */
export function registerShop(params) {
  return request.post('/shop/register', params)
}
