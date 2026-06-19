/**
 * Vue Router 配置
 *
 * 路由守卫: 检查登录状态，未登录跳转 /login
 */

import { createRouter, createWebHistory } from 'vue-router'
import { useUserStore } from '@/stores/user'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('@/views/HomeView.vue'),
    meta: { title: '毛孩驿站 — 宠物寄养服务平台' },
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/LoginView.vue'),
    meta: { title: '登录 — 毛孩驿站', guest: true },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { title: '注册 — 毛孩驿站', guest: true },
  },
  {
    path: '/shops',
    name: 'ShopList',
    component: () => import('@/views/ShopListView.vue'),
    meta: { title: '商家列表 — 毛孩驿站' },
  },
  {
    path: '/shops/:id',
    name: 'ShopDetail',
    component: () => import('@/views/ShopDetailView.vue'),
    meta: { title: '商家详情 — 毛孩驿站' },
  },
  {
    path: '/pets',
    name: 'PetList',
    component: () => import('@/views/PetListView.vue'),
    meta: { title: '我的宠物 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/pets/create',
    name: 'PetCreate',
    component: () => import('@/views/PetCreateView.vue'),
    meta: { title: '添加宠物 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/pets/:id',
    name: 'PetDetail',
    component: () => import('@/views/PetDetailView.vue'),
    meta: { title: '宠物详情 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/booking/:shopId',
    name: 'Booking',
    component: () => import('@/views/BookingView.vue'),
    meta: { title: '创建预约 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/orders',
    name: 'OrderList',
    component: () => import('@/views/OrderListView.vue'),
    meta: { title: '我的订单 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/orders/:id',
    name: 'OrderDetail',
    component: () => import('@/views/OrderDetailView.vue'),
    meta: { title: '订单详情 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/payment/:orderId',
    name: 'Payment',
    component: () => import('@/views/PaymentView.vue'),
    meta: { title: '支付 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/photos/:orderId',
    name: 'PhotoGallery',
    component: () => import('@/views/PhotoGalleryView.vue'),
    meta: { title: '寄养照片 — 毛孩驿站', requiresAuth: true },
  },
  {
    path: '/review/:orderId',
    name: 'Review',
    component: () => import('@/views/ReviewView.vue'),
    meta: { title: '服务评价 — 毛孩驿站', requiresAuth: true },
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

// 导航守卫
router.beforeEach((to, from, next) => {
  document.title = to.meta.title || '毛孩驿站'

  const userStore = useUserStore()

  if (to.meta.requiresAuth && !userStore.isLoggedIn) {
    next({ name: 'Login', query: { redirect: to.fullPath } })
  } else if (to.meta.guest && userStore.isLoggedIn) {
    next({ name: 'Home' })
  } else {
    next()
  }
})

export default router
