/**
 * Axios 实例 — 统一请求封装
 *
 * 功能：
 * - 请求/响应拦截器
 * - Token 自动携带
 * - 统一错误处理
 * - 请求取消支持
 */

import axios from 'axios'
import { useUserStore } from '@/stores/user'

const request = axios.create({
  baseURL: '/api',
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
})

// 请求拦截器 — 携带 Token
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器 — 统一错误处理
request.interceptors.response.use(
  (response) => {
    const { code, message, data } = response.data

    // 网关层统一响应格式: { code: 200, message: 'success', data: {...} }
    if (code && code != 200) {
      handleBusinessError(code, message)
      return Promise.reject(new Error(message || '请求失败'))
    }

    // 直接返回 data 字段，简化调用方处理
    return data !== undefined ? data : response.data
  },
  (error) => {
    if (error.response) {
      const { status, data } = error.response
      handleHttpError(status, data?.message)
    } else if (error.code === 'ECONNABORTED') {
      console.error('请求超时')
    } else {
      console.error('网络错误', error.message)
    }
    return Promise.reject(error)
  }
)

function handleBusinessError(code, message) {
  const statusCode = Number(code)
  switch (statusCode) {
    case 401:
      // Token 过期，跳转登录（当前已在登录页时跳过，避免刷新页面丢失用户输入）
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('furBaby_token')
        localStorage.removeItem('furBaby_user')
        window.location.href = '/login'
      }
      break
    case 403:
      console.error('权限不足:', message)
      break
    case 429:
      console.error('请求过于频繁:', message)
      break
    default:
      console.error(`业务错误 [${code}]:`, message)
  }
}

function handleHttpError(status, message) {
  switch (status) {
    case 401:
      // Token 过期，跳转登录（当前已在登录页时跳过，避免刷新页面丢失用户输入）
      if (window.location.pathname !== '/login') {
        localStorage.removeItem('furBaby_token')
        localStorage.removeItem('furBaby_user')
        window.location.href = '/login'
      }
      break
    case 403:
      console.error('无权限访问')
      break
    case 404:
      console.error('资源不存在')
      break
    case 500:
      console.error('服务器错误')
      break
    default:
      console.error(`HTTP ${status}:`, message)
  }
}

export default request
