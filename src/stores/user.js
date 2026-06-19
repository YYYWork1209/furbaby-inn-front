/**
 * 用户状态管理 — Pinia Store
 *
 * 持久化: Token 和用户信息存储到 localStorage
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginAPI, getUserInfo, register as registerAPI } from '@/api/user'

export const useUserStore = defineStore('user', () => {
  // ── State ──
  const token = ref(localStorage.getItem('furBaby_token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('furBaby_user') || 'null'))

  // ── Getters ──
  const isLoggedIn = computed(() => !!token.value)
  const isOwner = computed(() => userInfo.value?.role === 'owner')
  const isShop = computed(() => userInfo.value?.role === 'shop')
  const userId = computed(() => userInfo.value?.id)
  const nickname = computed(() => userInfo.value?.nickname || '')
  const avatar = computed(() => userInfo.value?.avatar || '')

  // ── Actions ──

  /** 登录 */
  async function login({ phone, password }) {
    const res = await loginAPI({ phone, password })
    token.value = res.token
    userInfo.value = res.userInfo
    persist()
    return res
  }

  /** 注册 */
  async function register(params) {
    return await registerAPI(params)
  }

  /** 刷新用户信息 */
  async function fetchUserInfo() {
    const info = await getUserInfo()
    userInfo.value = info
    persist()
    return info
  }

  /** 退出登录 */
  function logout() {
    token.value = ''
    userInfo.value = null
    clearPersist()
  }

  /** 持久化到 localStorage */
  function persist() {
    localStorage.setItem('furBaby_token', token.value)
    localStorage.setItem('furBaby_user', JSON.stringify(userInfo.value))
  }

  /** 清除持久化 */
  function clearPersist() {
    localStorage.removeItem('furBaby_token')
    localStorage.removeItem('furBaby_user')
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isOwner,
    isShop,
    userId,
    nickname,
    avatar,
    login,
    register,
    fetchUserInfo,
    logout,
  }
})
