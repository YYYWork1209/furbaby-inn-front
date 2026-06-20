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

// ── 商家端 API（管理后台）──

/** 是否为 Mock 模式：后端接口就绪后改为 false */
const MOCK = false

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms))
}

const MOCK_SHOP = {
  shopId: 1,
  name: '萌宠乐园寄养中心',
  avatar: '',
  phone: '13800138002',
  address: '北京市朝阳区望京街道10号',
  description: '专业宠物寄养，十年经验，温馨舒适的环境，让每一个毛孩子都有家的感觉。我们提供24小时看护、定时遛弯、健康监测等服务。',
  tags: ['宠物寄养', '狗狗乐园', '猫咪专属'],
  services: ['日常喂养', '遛狗服务', '健康监测', '洗澡护理'],
  notice: '请提前预约，携带疫苗证明。入住前请确保宠物健康。',
  rating: 4.8,
  price: 88,
  status: 'open',
}

/**
 * 获取当前商家自己的店铺信息
 * @returns {Promise<Object>}
 */
export async function getMyShop() {
  if (MOCK) {
    console.warn('[MOCK] getMyShop')
    await sleep(400)
    return MOCK_SHOP
  }
  return request.get('/shop/my')
}

/**
 * 更新店铺信息
 * @param {Object} params
 * @returns {Promise<Object>}
 */
export async function updateMyShop(params) {
  if (MOCK) {
    console.warn('[MOCK] updateMyShop', params)
    await sleep(400)
    Object.assign(MOCK_SHOP, params)
    return { ...MOCK_SHOP }
  }
  return request.put('/shop/my', params)
}

/**
 * 切换营业状态
 * @param {'open'|'closed'} status
 * @returns {Promise<{success: boolean, status: string}>}
 */
export async function updateShopStatus(status) {
  if (MOCK) {
    console.warn('[MOCK] updateShopStatus', status)
    await sleep(300)
    MOCK_SHOP.status = status
    return { success: true, status }
  }
  return request.put('/shop/my/status', { status })
}

/**
 * 获取店铺订单列表（商家视角）
 * @param {Object} [params]
 * @param {number} [params.page=1]
 * @param {number} [params.size=10]
 * @param {string} [params.status]  - 筛选状态
 * @returns {Promise<{total: number, pages: number, records: Object[]}>}
 */
export async function getShopOrders(params) {
  if (MOCK) {
    console.warn('[MOCK] getShopOrders', params)
    await sleep(500)
    const { page = 1, size = 10, status } = params || {}
    const allOrders = [
      { orderId: 101, orderNo: 'FB20260315001', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 1, petName: '豆豆', startDate: '2026-03-18', endDate: '2026-03-22', status: 'boarding', amount: 440, createTime: '2026-03-15 10:30', remark: '每天需要遛两次' },
      { orderId: 102, orderNo: 'FB20260316002', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 2, petName: '咪咪', startDate: '2026-03-20', endDate: '2026-03-25', status: 'paid', amount: 528, createTime: '2026-03-16 14:20', remark: '' },
      { orderId: 103, orderNo: 'FB20260317003', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 3, petName: '旺财', startDate: '2026-03-19', endDate: '2026-03-21', status: 'pending', amount: 264, createTime: '2026-03-17 09:15', remark: '比较胆小' },
      { orderId: 104, orderNo: 'FB20260312004', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 4, petName: '球球', startDate: '2026-03-10', endDate: '2026-03-14', status: 'completed', amount: 440, createTime: '2026-03-08 16:00', remark: '' },
      { orderId: 105, orderNo: 'FB20260310005', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 5, petName: 'Lucky', startDate: '2026-03-08', endDate: '2026-03-09', status: 'completed', amount: 176, createTime: '2026-03-06 11:45', remark: '' },
      { orderId: 106, orderNo: 'FB20260305006', shopId: 1, shopName: '萌宠乐园寄养中心', petId: 6, petName: '小贝', startDate: '2026-03-05', endDate: '2026-03-07', status: 'cancelled', amount: 264, createTime: '2026-03-03 08:30', remark: '临时有事不能寄养' },
    ]
    const filtered = status ? allOrders.filter((o) => o.status === status) : allOrders
    const total = filtered.length
    const pages = Math.ceil(total / size)
    const start = (page - 1) * size
    return { total, pages, records: filtered.slice(start, start + size) }
  }
  return request.get('/shop/my/orders', { params })
}
