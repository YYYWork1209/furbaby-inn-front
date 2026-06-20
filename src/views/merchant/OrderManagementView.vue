<template>
  <div class="page-container">
    <!-- 返回 -->
    <router-link to="/merchant" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>
      返回商家后台
    </router-link>

    <div class="page-header">
      <h1 class="heading-xl">订单管理</h1>
      <p class="body-sm" style="color:var(--color-ink-muted)">
        {{ total }} 笔订单
      </p>
    </div>

    <!-- 状态筛选 -->
    <div class="status-filters">
      <button
        v-for="f in filters"
        :key="f.value"
        class="filter-btn"
        :class="{ 'filter-btn--active': activeStatus === f.value }"
        @click="switchFilter(f.value)"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- 列表 -->
    <LoadingSpinner v-if="loading" text="加载订单..." />
    <template v-else-if="orders.length">
      <div class="order-list stagger-in">
        <OrderCard
          v-for="order in orders"
          :key="order.orderId"
          :order="order"
          @click="goDetail(order.orderId)"
        />
      </div>
      <!-- 分页 -->
      <div class="pagination" v-if="pages > 1">
        <button class="page-btn" :disabled="page <= 1" @click="changePage(page - 1)">上一页</button>
        <span class="page-info">{{ page }} / {{ pages }}</span>
        <button class="page-btn" :disabled="page >= pages" @click="changePage(page + 1)">下一页</button>
      </div>
    </template>
    <div v-else class="empty-state">
      <div class="empty-state__icon">📦</div>
      <p class="empty-state__text">暂无{{ activeStatus ? statusLabel(activeStatus) : '' }}订单</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getShopOrders } from '@/api/shop'
import OrderCard from '@/components/common/OrderCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()

const filters = [
  { label: '全部', value: '' },
  { label: '待支付', value: 'pending' },
  { label: '已支付', value: 'paid' },
  { label: '寄养中', value: 'boarding' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const activeStatus = ref(route.query.status || '')
const orders = ref([])
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const loading = ref(true)

function statusLabel(status) {
  return filters.find((f) => f.value === status)?.label || status
}

function switchFilter(status) {
  activeStatus.value = status
  page.value = 1
  fetchOrders()
}

function changePage(p) {
  page.value = p
  fetchOrders()
}

function goDetail(orderId) {
  router.push({ name: 'OrderDetail', params: { id: orderId } })
}

async function fetchOrders() {
  loading.value = true
  try {
    const res = await getShopOrders({
      page: page.value,
      size: 10,
      status: activeStatus.value || undefined,
    })
    orders.value = res.records || []
    total.value = res.total || 0
    pages.value = res.pages || 1
  } catch (e) {
    console.error('加载订单失败:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchOrders())
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-xl);
  transition: color var(--duration-fast);
}

.back-link:hover {
  color: var(--color-ink);
}

.page-header {
  margin-bottom: var(--space-xl);
}

/* ── 筛选按钮 ── */
.status-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-sm);
  margin-bottom: var(--space-xl);
}

.filter-btn {
  padding: var(--space-xs) var(--space-lg);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink-muted);
  background: var(--color-white);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all var(--duration-normal);
}

.filter-btn:hover {
  border-color: var(--color-amber);
  color: var(--color-amber);
}

.filter-btn--active {
  background: var(--color-amber);
  color: white;
  border-color: var(--color-amber);
}

/* ── 订单列表 ── */
.order-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

/* ── 分页 ── */
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: var(--space-lg);
  margin-top: var(--space-2xl);
  padding-top: var(--space-xl);
}

.page-btn {
  padding: var(--space-sm) var(--space-lg);
  font-size: var(--text-sm);
  border-radius: var(--radius-full);
  border: 2px solid var(--color-cream-deeper);
  color: var(--color-ink);
  background: var(--color-white);
  cursor: pointer;
  transition: all var(--duration-normal);
}

.page-btn:hover:not(:disabled) {
  border-color: var(--color-amber);
  color: var(--color-amber);
}

.page-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.page-info {
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
}
</style>
