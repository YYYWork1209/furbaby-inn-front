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

// ── Mock 数据（后端接口就绪后删除）──
const MOCK = false
function sleep(ms) { return new Promise((r) => setTimeout(r, ms)) }

const MOCK_ORDERS = [
  { orderId: 101, orderNo: 'FB20260315001', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 1, petName: '豆豆', startDate: '2026-03-18', endDate: '2026-03-22', status: 'boarding', amount: 440, createTime: '2026-03-15 10:30', payTime: '2026-03-15 10:35', remark: '每天需要遛两次' },
  { orderId: 102, orderNo: 'FB20260316002', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 2, petName: '咪咪', startDate: '2026-03-20', endDate: '2026-03-25', status: 'paid', amount: 528, createTime: '2026-03-16 14:20', payTime: '2026-03-16 14:25', remark: '' },
  { orderId: 103, orderNo: 'FB20260317003', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 3, petName: '旺财', startDate: '2026-03-19', endDate: '2026-03-21', status: 'pending', amount: 264, createTime: '2026-03-17 09:15', payTime: null, remark: '比较胆小' },
  { orderId: 104, orderNo: 'FB20260312004', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 4, petName: '球球', startDate: '2026-03-10', endDate: '2026-03-14', status: 'completed', amount: 440, createTime: '2026-03-08 16:00', payTime: '2026-03-08 16:05', remark: '' },
  { orderId: 105, orderNo: 'FB20260310005', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 5, petName: 'Lucky', startDate: '2026-03-08', endDate: '2026-03-09', status: 'completed', amount: 176, createTime: '2026-03-06 11:45', payTime: '2026-03-06 11:50', remark: '' },
  { orderId: 106, orderNo: 'FB20260305006', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 6, petName: '小贝', startDate: '2026-03-05', endDate: '2026-03-07', status: 'cancelled', amount: 264, createTime: '2026-03-03 08:30', payTime: null, remark: '临时有事不能寄养' },
]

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
  if (MOCK) {
    console.warn('[MOCK] getOrderDetail', id)
    return sleep(300).then(() => {
      const order = MOCK_ORDERS.find((o) => o.orderId === id)
      if (!order) throw new Error('订单不存在')
      return { ...order }
    })
  }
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
  if (MOCK) {
    console.warn('[MOCK] cancelOrder', id)
    return sleep(300).then(() => {
      const order = MOCK_ORDERS.find((o) => o.orderId === id)
      if (order) order.status = 'cancelled'
      return { success: true, status: 'cancelled' }
    })
  }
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
  if (MOCK) {
    console.warn('[MOCK] getOrderStatus', id)
    return sleep(200).then(() => {
      const order = MOCK_ORDERS.find((o) => o.orderId === id)
      return {
        orderId: id,
        status: order?.status || 'pending',
        timeline: [
          { status: 'pending', time: order?.createTime || '—' },
          { status: 'paid', time: order?.payTime || '—' },
        ],
      }
    })
  }
  return request.get(`/order/status/${id}`)
}
