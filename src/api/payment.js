/**
 * 支付服务 API — payment-service
 */

import request from './request'

/**
 * 创建支付单
 * @param {Object} params
 * @param {number} params.orderId                - 订单ID
 * @param {'wechat'|'alipay'} params.payMethod   - 支付方式
 * @returns {Promise<{
 *   paymentId: number, payNo: string, amount: number,
 *   qrCode: string|null, payUrl: string|null, expireTime: string
 * }>}
 */
export function createPayment(params) {
  return request.post('/payment/create', params)
}

/**
 * 查询支付状态
 * @param {number} paymentId - 支付单ID
 * @returns {Promise<{
 *   paymentId: number,
 *   status: 'pending'|'success'|'failed'|'closed',
 *   payTime: string|null
 * }>}
 */
export function getPaymentStatus(paymentId) {
  return request.get(`/payment/status/${paymentId}`)
}

/**
 * 申请退款
 * @param {Object} params
 * @param {number} params.orderId - 订单ID
 * @param {string} [params.reason] - 退款原因
 * @returns {Promise<{refundId: number, status: string, amount: number}>}
 */
export function applyRefund(params) {
  return request.post('/payment/refund', params)
}
