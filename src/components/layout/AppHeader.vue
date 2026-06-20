<template>
  <header class="app-header" :class="{ 'app-header--scrolled': scrolled }">
    <div class="app-header__inner">
      <!-- Logo -->
      <router-link to="/" class="app-header__logo">
        <span class="logo-icon">
          <svg viewBox="0 0 40 40" width="40" height="40">
            <circle cx="20" cy="20" r="18" fill="var(--color-amber)" opacity="0.15"/>
            <ellipse cx="20" cy="24" rx="7" ry="5.5" fill="var(--color-amber)"/>
            <circle cx="13" cy="16" r="3" fill="var(--color-amber)"/>
            <circle cx="20" cy="13" r="3" fill="var(--color-amber)"/>
            <circle cx="27" cy="16" r="3" fill="var(--color-amber)"/>
          </svg>
        </span>
        <span class="logo-text">毛孩驿站</span>
      </router-link>

      <!-- Navigation -->
      <nav class="app-header__nav" v-if="!isMobile">
        <!-- 商家导航 -->
        <template v-if="userStore.isLoggedIn && userStore.isShop">
          <router-link to="/merchant" class="nav-link">商家后台</router-link>
          <router-link to="/merchant/orders" class="nav-link">订单管理</router-link>
          <router-link to="/merchant/reviews" class="nav-link">评价管理</router-link>
        </template>
        <!-- 宠物主导航 -->
        <template v-else-if="userStore.isLoggedIn && userStore.isOwner">
          <router-link to="/shops" class="nav-link">发现商家</router-link>
          <router-link to="/orders" class="nav-link">我的订单</router-link>
          <router-link to="/pets" class="nav-link">宠物档案</router-link>
        </template>
        <!-- 未登录 -->
        <router-link v-else to="/shops" class="nav-link">发现商家</router-link>
      </nav>

      <!-- Actions -->
      <div class="app-header__actions">
        <template v-if="userStore.isLoggedIn">
          <div class="user-menu" @click="toggleMenu">
            <div class="user-avatar">
              <img v-if="userStore.avatar" :src="userStore.avatar" alt="" />
              <span v-else class="avatar-placeholder">
                {{ userStore.nickname?.charAt(0) || '爪' }}
              </span>
            </div>
            <span class="user-name">{{ userStore.nickname }}</span>
            <svg class="chevron" :class="{ rotated: menuOpen }" width="12" height="12" viewBox="0 0 12 12">
              <path d="M3 5l3 3 3-3" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
            </svg>
          </div>
          <!-- Dropdown -->
          <transition name="dropdown">
            <div v-if="menuOpen" class="user-dropdown">
              <!-- 商家菜单 -->
              <template v-if="userStore.isShop">
                <router-link to="/merchant" class="dropdown-item" @click="menuOpen = false">
                  商家后台
                </router-link>
                <router-link to="/merchant/orders" class="dropdown-item" @click="menuOpen = false">
                  订单管理
                </router-link>
                <router-link to="/merchant/reviews" class="dropdown-item" @click="menuOpen = false">
                  评价管理
                </router-link>
                <router-link to="/merchant/settings" class="dropdown-item" @click="menuOpen = false">
                  店铺设置
                </router-link>
              </template>
              <!-- 宠物主菜单 -->
              <template v-else>
                <router-link to="/orders" class="dropdown-item" @click="menuOpen = false">
                  我的订单
                </router-link>
                <router-link to="/pets" class="dropdown-item" @click="menuOpen = false">
                  宠物档案
                </router-link>
              </template>
              <div class="dropdown-divider"></div>
              <button class="dropdown-item dropdown-item--danger" @click="handleLogout">
                退出登录
              </button>
            </div>
          </transition>
        </template>
        <template v-else>
          <router-link to="/login" class="btn btn--text">登录</router-link>
          <router-link to="/register" class="btn btn--primary btn--sm">注册</router-link>
        </template>

        <!-- Mobile hamburger -->
        <button class="hamburger" @click="mobileMenuOpen = !mobileMenuOpen" v-if="isMobile">
          <span></span><span></span><span></span>
        </button>
      </div>
    </div>

    <!-- Mobile nav -->
    <transition name="slide-down">
      <nav v-if="isMobile && mobileMenuOpen" class="mobile-nav">
        <!-- 商家手机菜单 -->
        <template v-if="userStore.isLoggedIn && userStore.isShop">
          <router-link to="/merchant" class="mobile-nav__link" @click="mobileMenuOpen = false">商家后台</router-link>
          <router-link to="/merchant/orders" class="mobile-nav__link" @click="mobileMenuOpen = false">订单管理</router-link>
          <router-link to="/merchant/reviews" class="mobile-nav__link" @click="mobileMenuOpen = false">评价管理</router-link>
          <router-link to="/merchant/settings" class="mobile-nav__link" @click="mobileMenuOpen = false">店铺设置</router-link>
          <button class="mobile-nav__link mobile-nav__link--danger" @click="handleLogout">退出登录</button>
        </template>
        <!-- 宠物主手机菜单 -->
        <template v-else-if="userStore.isLoggedIn && userStore.isOwner">
          <router-link to="/shops" class="mobile-nav__link" @click="mobileMenuOpen = false">发现商家</router-link>
          <router-link to="/orders" class="mobile-nav__link" @click="mobileMenuOpen = false">我的订单</router-link>
          <router-link to="/pets" class="mobile-nav__link" @click="mobileMenuOpen = false">宠物档案</router-link>
          <button class="mobile-nav__link mobile-nav__link--danger" @click="handleLogout">退出登录</button>
        </template>
        <!-- 未登录 -->
        <router-link v-else to="/shops" class="mobile-nav__link" @click="mobileMenuOpen = false">发现商家</router-link>
      </nav>
    </transition>
  </header>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const scrolled = ref(false)
const menuOpen = ref(false)
const mobileMenuOpen = ref(false)
const isMobile = ref(window.innerWidth < 768)

function toggleMenu() {
  menuOpen.value = !menuOpen.value
}

function handleLogout() {
  userStore.logout()
  menuOpen.value = false
  mobileMenuOpen.value = false
  router.push('/')
}

function onScroll() {
  scrolled.value = window.scrollY > 20
}

function onResize() {
  isMobile.value = window.innerWidth < 768
}

function onClickOutside(e) {
  if (menuOpen.value && !e.target.closest('.user-menu') && !e.target.closest('.user-dropdown')) {
    menuOpen.value = false
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll)
  window.addEventListener('resize', onResize)
  document.addEventListener('click', onClickOutside)
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onResize)
  document.removeEventListener('click', onClickOutside)
})
</script>

<style scoped>
.app-header {
  position: sticky;
  top: 0;
  z-index: 1000;
  background: rgba(255, 248, 240, 0.85);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  border-bottom: 1px solid transparent;
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.app-header--scrolled {
  border-bottom-color: var(--color-cream-dark);
  box-shadow: var(--shadow-soft);
}

.app-header__inner {
  max-width: var(--max-width);
  margin: 0 auto;
  height: var(--header-height);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 var(--space-xl);
}

/* Logo */
.app-header__logo {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.logo-icon svg {
  display: block;
}

.logo-text {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
}

/* Nav */
.app-header__nav {
  display: flex;
  align-items: center;
  gap: var(--space-xl);
}

.nav-link {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink-light);
  position: relative;
  padding: var(--space-xs) 0;
  transition: color var(--duration-fast);
}

.nav-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: var(--color-amber);
  border-radius: 2px;
  transition: width var(--duration-normal) var(--ease-out-expo);
}

.nav-link:hover,
.nav-link.router-link-exact-active {
  color: var(--color-ink);
}

.nav-link:hover::after,
.nav-link.router-link-exact-active::after {
  width: 100%;
}

/* Actions */
.app-header__actions {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  position: relative;
}

.user-menu {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  cursor: pointer;
  padding: var(--space-xs) var(--space-sm);
  border-radius: var(--radius-full);
  transition: background var(--duration-fast);
}

.user-menu:hover {
  background: var(--color-cream-dark);
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-amber-glow);
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-placeholder {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  color: var(--color-amber);
  font-weight: var(--weight-bold);
}

.user-name {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink);
}

.chevron {
  transition: transform var(--duration-normal);
  color: var(--color-ink-muted);
}

.chevron.rotated {
  transform: rotate(180deg);
}

/* Dropdown */
.user-dropdown {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  min-width: 180px;
  background: var(--color-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-raised);
  padding: var(--space-xs);
  border: 1px solid var(--color-cream-dark);
}

.dropdown-item {
  display: block;
  padding: var(--space-sm) var(--space-md);
  font-size: var(--text-sm);
  color: var(--color-ink);
  border-radius: var(--radius-sm);
  transition: background var(--duration-fast);
  cursor: pointer;
  width: 100%;
  text-align: left;
}

.dropdown-item:hover {
  background: var(--color-cream);
}

.dropdown-item--danger {
  color: var(--color-error);
}

.dropdown-divider {
  height: 1px;
  background: var(--color-cream-dark);
  margin: var(--space-xs) 0;
}

/* Dropdown transition */
.dropdown-enter-active {
  animation: dropdown-in var(--duration-fast) var(--ease-out-expo);
}
.dropdown-leave-active {
  animation: dropdown-in var(--duration-fast) var(--ease-in-out) reverse;
}

@keyframes dropdown-in {
  from { opacity: 0; transform: translateY(-8px) scale(0.95); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
  border-radius: var(--radius-full);
  transition: all var(--duration-normal);
  cursor: pointer;
}

.btn--text {
  font-size: var(--text-sm);
  color: var(--color-ink-light);
  padding: var(--space-xs) var(--space-sm);
}

.btn--text:hover {
  color: var(--color-ink);
}

.btn--primary {
  background: var(--color-amber);
  color: white;
  box-shadow: var(--shadow-button);
}

.btn--primary:hover {
  background: var(--color-amber-deep);
  transform: translateY(-1px);
}

.btn--sm {
  padding: var(--space-xs) var(--space-lg);
  font-size: var(--text-sm);
}

/* Hamburger */
.hamburger {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: var(--space-xs);
}

.hamburger span {
  display: block;
  width: 22px;
  height: 2px;
  background: var(--color-ink);
  border-radius: 1px;
  transition: all var(--duration-normal);
}

/* Mobile nav */
.mobile-nav {
  padding: var(--space-md) var(--space-xl) var(--space-lg);
  border-top: 1px solid var(--color-cream-dark);
  background: var(--color-white);
}

.mobile-nav__link {
  display: block;
  padding: var(--space-md) 0;
  font-size: var(--text-base);
  color: var(--color-ink);
  border-bottom: 1px solid var(--color-cream-dark);
  width: 100%;
  text-align: left;
}

.mobile-nav__link--danger {
  color: var(--color-error);
  border-bottom: none;
}

.slide-down-enter-active {
  animation: slide-down var(--duration-normal) var(--ease-out-expo);
}
.slide-down-leave-active {
  animation: slide-down var(--duration-fast) var(--ease-in-out) reverse;
}

@keyframes slide-down {
  from { opacity: 0; max-height: 0; }
  to   { opacity: 1; max-height: 400px; }
}
</style>
