/**
 * 宠物服务 API — pet-service
 *
 * 返回数据类型说明见各函数 JSDoc
 */

import request from './request'

/**
 * 获取我的宠物列表
 * @returns {Promise<Array<{
 *   id: number, name: string, species: string, breed: string,
 *   avatar: string, age: number, gender: 'male'|'female', weight: number
 * }>>}
 */
export function getPetList() {
  return request.get('/pet/list')
}

/**
 * 创建宠物档案
 * @param {Object} params
 * @param {string} params.name         - 宠物名称
 * @param {string} params.species      - 物种 (dog/cat/...)
 * @param {string} params.breed        - 品种
 * @param {string} [params.avatar]     - 头像URL
 * @param {'male'|'female'} params.gender - 性别
 * @param {number} params.age          - 年龄（岁）
 * @param {number} params.weight       - 体重（kg）
 * @param {string} [params.healthNotes] - 健康备注
 * @returns {Promise<{
 *   id: number, name: string, species: string, breed: string,
 *   avatar: string, gender: string, age: number, weight: number, healthNotes: string
 * }>}
 */
export function createPet(params) {
  return request.post('/pet/create', params)
}

/**
 * 获取宠物详情
 * @param {number} id - 宠物ID
 * @returns {Promise<{
 *   id: number, name: string, species: string, breed: string,
 *   avatar: string, gender: string, age: number, weight: number,
 *   healthNotes: string, vaccines: Array<{name: string, date: string}>,
 *   createTime: string
 * }>}
 */
export function getPetDetail(id) {
  return request.get(`/pet/detail/${id}`)
}

/**
 * 更新宠物信息
 * @param {number} id - 宠物ID
 * @param {Object} params
 * @param {string} [params.name]        - 宠物名称
 * @param {string} [params.avatar]      - 头像URL
 * @param {number} [params.weight]      - 体重
 * @param {string} [params.healthNotes] - 健康备注
 * @param {Array<{name: string, date: string}>} [params.vaccines] - 疫苗记录
 * @returns {Promise<Object>} 更新后的宠物信息
 */
export function updatePet(id, params) {
  return request.put(`/pet/update/${id}`, params)
}

/**
 * 删除宠物档案
 * @param {number} id - 宠物ID
 * @returns {Promise<{success: boolean}>}
 */
export function deletePet(id) {
  return request.delete(`/pet/delete/${id}`)
}
