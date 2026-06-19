/**
 * 通知服务 API — notify-service
 */

import request from './request'

/**
 * 消息列表
 * @param {Object} [params]
 * @param {number} [params.page=1]
 * @param {number} [params.size=20]
 * @returns {Promise<{
 *   total: number,
 *   records: Array<{
 *     id: number, type: string, title: string,
 *     content: string, read: boolean, createTime: string
 *   }>
 * }>}
 */
export function getNotifyList(params) {
  return request.get('/notify/list', { params })
}

/**
 * 标记消息为已读
 * @param {number} id - 消息ID
 * @returns {Promise<{success: boolean}>}
 */
export function markAsRead(id) {
  return request.put(`/notify/read/${id}`)
}

/**
 * 获取未读消息数量
 * @returns {Promise<{count: number}>}
 */
export function getUnreadCount() {
  return request.get('/notify/unread-count')
}
