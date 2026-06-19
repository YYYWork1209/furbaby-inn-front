<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="heading-xl">我的订单</h1>

      <!-- Status Filter -->
      <div class="status-filters">
        <button
          v-for="s in statusFilters"
          :key="s.value"
          class="filter-btn"
          :class="{ 'filter-btn--active': activeStatus === s.value }"
          @click="filterByStatus(s.value)"
        >{{ s.label }}</button>
      </div>
    </div>

    <LoadingSpinner v-if="loading" text="加载订单..." />
    <div v-else-if="orders.length" class="order-list stagger-in">
      <OrderCard
        v-for="order in orders"
        :key="order.orderId"
        :order="order"
        @click="router.push(`/orders/${order.orderId}`)"
      />
    </div>
    <div v-else class="empty-state">
      <div class="empty-state__icon">📋</div>
      <p class="empty-state__text">暂无订单</p>
      <router-link to="/shops" class="btn btn--primary" style="margin-top:var(--space-lg)">去发现商家</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getOrderList } from '@/api/order'
import OrderCard from '@/components/common/OrderCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()

const statusFilters = [
  { label: '全部', value: '' },
  { label: '待支付', value: 'pending' },
  { label: '已支付', value: 'paid' },
  { label: '寄养中', value: 'boarding' },
  { label: '已完成', value: 'completed' },
  { label: '已取消', value: 'cancelled' },
]

const activeStatus = ref('')
const orders = ref([])
const loading = ref(true)

function filterByStatus(status) {
  activeStatus.value = status
  fetchOrders()
}

async function fetchOrders() {
  loading.value = true
  try {
    const params = { page: 1, size: 20 }
    if (activeStatus.value) params.status = activeStatus.value
    const res = await getOrderList(params)
    orders.value = res.records || []
  } catch (e) {
    console.error('加载订单失败:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => fetchOrders())
</script>

<style scoped>
.page-header {
  margin-bottom: var(--space-2xl);
}

.status-filters {
  display: flex;
  gap: var(--space-sm);
  margin-top: var(--space-lg);
  flex-wrap: wrap;
}

.filter-btn {
  padding: var(--space-xs) var(--space-lg);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink-muted);
  border-radius: var(--radius-full);
  background: var(--color-white);
  border: 2px solid var(--color-cream-deeper);
  transition: all var(--duration-normal);
  cursor: pointer;
}

.filter-btn:hover {
  border-color: var(--color-amber);
  color: var(--color-amber);
}

.filter-btn--active {
  background: var(--color-amber);
  border-color: var(--color-amber);
  color: white;
}

.order-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  max-width: 720px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--weight-medium);
  border-radius: var(--radius-full);
  transition: all var(--duration-normal);
  cursor: pointer;
}

.btn--primary {
  background: var(--color-amber);
  color: white;
  box-shadow: var(--shadow-button);
  padding: var(--space-sm) var(--space-xl);
  font-size: var(--text-sm);
  text-decoration: none;
}
</style>
