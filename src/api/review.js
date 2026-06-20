/**
 * 评价服务 API — review-service
 */

import request from './request'

/**
 * 提交评价
 * @param {Object} params
 * @param {number} params.orderId   - 订单ID
 * @param {number} params.rating    - 评分 (1-5)
 * @param {string} params.content   - 评价内容
 * @param {string[]} [params.photos] - 评价图片URL数组
 * @returns {Promise<{reviewId: number, rating: number, content: string, createTime: string}>}
 */
export function submitReview(params) {
  return request.post('/review/submit', params)
}

/**
 * 商家评价列表
 * @param {number} shopId            - 商家ID
 * @param {Object} [params]
 * @param {number} [params.page=1]   - 页码
 * @param {number} [params.size=10]  - 每页数量
 * @returns {Promise<{
 *   total: number, avgRating: number,
 *   records: Array<{
 *     reviewId: number, userId: number, nickname: string, avatar: string,
 *     rating: number, content: string, photos: string[], createTime: string
 *   }>
 * }>}
 */
export function getShopReviews(shopId, params) {
  return request.get(`/review/list/${shopId}`, { params })
}

/**
 * 我的评价列表
 * @param {Object} [params]
 * @param {number} [params.page=1]
 * @param {number} [params.size=10]
 * @returns {Promise<{
 *   total: number,
 *   records: Array<{
 *     reviewId: number, orderId: number, shopName: string,
 *     rating: number, content: string, photos: string[], createTime: string
 *   }>
 * }>}
 */
export function getMyReviews(params) {
  return request.get('/review/my-reviews', { params })
}

/**
 * 上传寄养照片（商家端）
 * @param {FormData} formData - 包含 orderId 和 file 字段
 * @returns {Promise<{photoId: number, url: string}>}
 */
export function uploadBoardingPhoto(formData) {
  return request.post('/review/upload-photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}

/**
 * 获取订单的寄养照片
 * @param {number} orderId - 订单ID
 * @returns {Promise<Array<{
 *   photoId: number, url: string, uploadTime: string, description: string|null
 * }>>}
 */
export function getBoardingPhotos(orderId) {
  return request.get(`/review/photos/${orderId}`)
}

/**
 * 商家回复评价
 * @param {Object} params
 * @param {number} params.reviewId  - 评价ID
 * @param {string} params.content   - 回复内容
 * @returns {Promise<{reviewId: number, reply: string, replyTime: string}>}
 */
export function replyToReview(params) {
  return request.post('/review/reply', params)
}
