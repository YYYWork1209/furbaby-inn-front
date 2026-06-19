/**
 * 用户服务 API — user-service
 *
 * 返回数据类型说明见各函数 JSDoc
 */

import request from './request'

/**
 * 用户登录
 * @param {Object} params
 * @param {string} params.phone    - 手机号
 * @param {string} params.password - 密码
 * @returns {Promise<{token: string, userInfo: {id: number, nickname: string, avatar: string, role: 'owner'|'shop', phone: string}}>}
 */
export function login(params) {
  return request.post('/user/login', params)
}

/**
 * 用户注册
 * @param {Object} params
 * @param {string} params.phone    - 手机号
 * @param {string} params.password - 密码
 * @param {string} params.nickname - 昵称
 * @param {'owner'|'shop'} params.role - 角色
 * @returns {Promise<{id: number, nickname: string, phone: string, role: string}>}
 */
export function register(params) {
  return request.post('/user/register', params)
}

/**
 * 获取当前登录用户信息
 * @returns {Promise<{id: number, nickname: string, avatar: string, role: string, phone: string, email: string|null, createTime: string}>}
 */
export function getUserInfo() {
  return request.get('/user/info')
}

/**
 * 更新用户信息
 * @param {Object} params
 * @param {string} [params.nickname] - 昵称
 * @param {string} [params.avatar]   - 头像URL
 * @param {string} [params.email]    - 邮箱
 * @returns {Promise<{id: number, nickname: string, avatar: string, role: string, phone: string, email: string}>}
 */
export function updateUserInfo(params) {
  return request.put('/user/info', params)
}

/**
 * 获取指定用户公开信息
 * @param {number} userId - 用户ID
 * @returns {Promise<{id: number, nickname: string, avatar: string}>}
 */
export function getUserById(userId) {
  return request.get(`/user/info/${userId}`)
}
