/**
 * 用户状态管理 — Pinia Store
 *
 * 持久化: Token 和用户信息存储到 localStorage
 */

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login as loginAPI, getUserInfo, register as registerAPI } from '@/api/user'
import { getMyShop } from '@/api/shop'

export const useUserStore = defineStore('user', () => {
  // ── State ──
  const token = ref(localStorage.getItem('furBaby_token') || '')
  const userInfo = ref(JSON.parse(localStorage.getItem('furBaby_user') || 'null'))
  const shopId = ref(localStorage.getItem('furBaby_shopId') || null)
  const shopInfo = ref(null)
  const shopLoading = ref(false)

  // ── Getters ──
  const isLoggedIn = computed(() => !!token.value)
  const isOwner = computed(() => userInfo.value?.role === 'owner')
  const isShop = computed(() => userInfo.value?.role === 'shop')
  const userId = computed(() => userInfo.value?.id)
  const nickname = computed(() => userInfo.value?.nickname || '')
  const avatar = computed(() => userInfo.value?.avatar || '')
  const isShopOpen = computed(() => shopInfo.value?.status === 'open')

  // ── Actions ──

  /** 登录 */
  async function login({ phone, password }) {
    const res = await loginAPI({ phone, password })
    token.value = res.token
    // 兼容后端不同返回格式: { userInfo: {...} } 或平铺 { role, nickname, ... }
    userInfo.value = res.userInfo || {
      id: res.userId || res.id,
      nickname: res.nickname,
      avatar: res.avatar,
      role: res.role,
      phone: res.phone || phone,
    }
    persist()

    // 后端登录接口可能不返回 role（返回 null），通过 /user/info 补充获取
    if (!userInfo.value?.role) {
      try {
        const info = await getUserInfo()
        if (info?.role) {
          userInfo.value = { ...userInfo.value, ...info }
          persist()
        }
      } catch (e) {
        console.warn('获取用户信息失败:', e)
      }
    }
    // 最终兜底：使用注册时保存的角色，或体验账号手机号映射
    if (!userInfo.value?.role) {
      const lastRole = localStorage.getItem('furBaby_lastRole')
      if (lastRole) {
        userInfo.value = { ...userInfo.value, role: lastRole }
        persist()
      } else if (userInfo.value.phone === '13800138002') {
        userInfo.value = { ...userInfo.value, role: 'shop' }
        persist()
      } else if (userInfo.value.phone === '13800138001') {
        userInfo.value = { ...userInfo.value, role: 'owner' }
        persist()
      }
    }

    // 商家登录后自动拉取店铺信息
    if (userInfo.value?.role === 'shop') {
      await fetchMyShop()
    }
    return res
  }

  /** 获取当前用户的店铺信息（仅商家） */
  async function fetchMyShop() {
    if (!isShop.value) return null
    shopLoading.value = true
    try {
      const shop = await getMyShop()
      shopInfo.value = shop
      shopId.value = shop.shopId || shop.id
      localStorage.setItem('furBaby_shopId', shopId.value)
      return shop
    } catch (e) {
      console.error('获取商家信息失败:', e)
      return null
    } finally {
      shopLoading.value = false
    }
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
    shopId.value = null
    shopInfo.value = null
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
    localStorage.removeItem('furBaby_shopId')
  }

  return {
    token,
    userInfo,
    shopId,
    shopInfo,
    shopLoading,
    isLoggedIn,
    isOwner,
    isShop,
    isShopOpen,
    userId,
    nickname,
    avatar,
    login,
    register,
    fetchMyShop,
    fetchUserInfo,
    logout,
  }
})
