/**
 * 预约服务 API — order-service
 *
 * 订单状态枚举:
 *   pending   → 待支付
 *   paid      → 已支付
 *   boarding  → 寄养中
 *   completed → 已完成
 *   cancelled → 已取消
 *   refunding → 退款中
 *   refunded  → 已退款
 */

import request from './request'

/**
 * 创建预约订单
 * @param {Object} params
 * @param {number} params.shopId     - 商家ID
 * @param {number} params.petId      - 宠物ID
 * @param {string} params.startDate  - 开始日期 (YYYY-MM-DD)
 * @param {string} params.endDate    - 结束日期 (YYYY-MM-DD)
 * @param {string} [params.remark]   - 备注说明
 * @returns {Promise<{
 *   orderId: number, orderNo: string, status: string,
 *   amount: number, createTime: string
 * }>}
 */
export function createOrder(params) {
  return request.post('/order/create', params)
}

/**
 * 我的订单列表
 * @param {Object} [params]
 * @param {string} [params.status]   - 订单状态筛选
 * @param {number} [params.page=1]   - 页码
 * @param {number} [params.size=10]  - 每页数量
 * @returns {Promise<{
 *   total: number, pages: number,
 *   records: Array<{
 *     orderId: number, orderNo: string, shopName: string, petName: string,
 *     startDate: string, endDate: string, status: string,
 *     amount: number, createTime: string
 *   }>
 * }>}
 */
export function getOrderList(params) {
  return request.get('/order/list', { params })
}

/**
 * 订单详情
 * @param {number} id - 订单ID
 * @returns {Promise<{
 *   orderId: number, orderNo: string, shopId: number, shopName: string,
 *   petId: number, petName: string, startDate: string, endDate: string,
 *   status: string, amount: number, remark: string,
 *   createTime: string, payTime: string|null, cancelTime: string|null
 * }>}
 */
export function getOrderDetail(id) {
  return request.get(`/order/detail/${id}`)
}

/**
 * 取消预约
 * @param {number} id       - 订单ID
 * @param {Object} [params]
 * @param {string} [params.reason] - 取消原因
 * @returns {Promise<{success: boolean, status: 'cancelled'}>}
 */
export function cancelOrder(id, params) {
  return request.put(`/order/cancel/${id}`, params)
}

/**
 * 查询订单状态（轻量接口，用于轮询）
 * @param {number} id - 订单ID
 * @returns {Promise<{
 *   orderId: number, status: string,
 *   timeline: Array<{status: string, time: string}>
 * }>}
 */
export function getOrderStatus(id) {
  return request.get(`/order/status/${id}`)
}
