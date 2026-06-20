<template>
  <div class="page-container">
    <div class="dashboard-header">
      <h1 class="heading-xl">商家后台</h1>
      <p class="body-sm" style="color:var(--color-ink-muted)">
        {{ shopName }} — 欢迎回来
      </p>
    </div>

    <LoadingSpinner v-if="loading" text="加载统计数据..." />

    <template v-else-if="stats">
      <!-- 核心指标卡片 -->
      <div class="stat-grid">
        <div class="stat-card stat-card--amber" @click="goOrders('')">
          <div class="stat-card__icon">📋</div>
          <div class="stat-card__value">{{ stats.todayOrders }}</div>
          <div class="stat-card__label">今日订单</div>
        </div>
        <div class="stat-card stat-card--sage" @click="goOrders('')">
          <div class="stat-card__icon">💰</div>
          <div class="stat-card__value">¥{{ stats.todayRevenue }}</div>
          <div class="stat-card__label">今日营收</div>
        </div>
        <div class="stat-card stat-card--warning" @click="goOrders('pending')">
          <div class="stat-card__icon">⏳</div>
          <div class="stat-card__value">{{ stats.pendingOrders }}</div>
          <div class="stat-card__label">待处理订单</div>
        </div>
        <div class="stat-card stat-card--info" @click="goOrders('boarding')">
          <div class="stat-card__icon">🐾</div>
          <div class="stat-card__value">{{ stats.boardingCount }}</div>
          <div class="stat-card__label">寄养中</div>
        </div>
      </div>

      <!-- 评价概览 -->
      <div class="review-summary">
        <div class="summary-item">
          <StarRating :value="stats.avgRating" :showValue="true" />
          <span class="body-xs" style="color:var(--color-ink-muted)">
            {{ stats.totalReviews }} 条评价
          </span>
        </div>
        <router-link to="/merchant/reviews" class="btn-link">查看全部评价 →</router-link>
      </div>

      <!-- 快捷入口 -->
      <div class="quick-links">
        <h2 class="heading-md" style="margin-bottom:var(--space-lg)">快捷操作</h2>
        <div class="quick-grid">
          <router-link to="/merchant/orders" class="quick-card">
            <span class="quick-card__icon">📦</span>
            <span class="quick-card__title">订单管理</span>
            <span class="quick-card__desc">查看和处理店铺订单</span>
          </router-link>
          <router-link to="/merchant/reviews" class="quick-card">
            <span class="quick-card__icon">⭐</span>
            <span class="quick-card__title">评价管理</span>
            <span class="quick-card__desc">查看客户评价</span>
          </router-link>
          <router-link to="/merchant/settings" class="quick-card">
            <span class="quick-card__icon">⚙️</span>
            <span class="quick-card__title">店铺设置</span>
            <span class="quick-card__desc">管理营业状态和信息</span>
          </router-link>
          <router-link :to="`/shops/${userStore.shopId || 1}`" class="quick-card">
            <span class="quick-card__icon">👁️</span>
            <span class="quick-card__title">预览店铺</span>
            <span class="quick-card__desc">查看顾客视角的店铺页</span>
          </router-link>
        </div>
      </div>
    </template>

    <!-- 未创建店铺 -->
    <div v-else class="empty-state">
      <div class="empty-state__icon">🏪</div>
      <p class="empty-state__text">您还未创建商家店铺</p>
      <router-link to="/merchant/settings" class="btn btn--primary" style="margin-top:var(--space-lg);display:inline-flex">
        立即创建
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getDashboardStats } from '@/api/merchant'
import StarRating from '@/components/common/StarRating.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const userStore = useUserStore()

const stats = ref(null)
const loading = ref(true)

const shopName = computed(() => userStore.shopInfo?.name || '商家')

function goOrders(status) {
  const query = status ? { status } : {}
  router.push({ name: 'MerchantOrders', query })
}

onMounted(async () => {
  // 确保店铺信息已加载（登录时已调用 fetchMyShop）
  if (!userStore.shopInfo) {
    await userStore.fetchMyShop()
  }
  try {
    stats.value = await getDashboardStats()
  } catch (e) {
    console.error('加载统计数据失败:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.dashboard-header {
  margin-bottom: var(--space-2xl);
}

/* ── 统计卡片网格 ── */
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-lg);
  margin-bottom: var(--space-2xl);
}

.stat-card {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-xl);
  cursor: pointer;
  transition: all var(--duration-normal) var(--ease-out-expo);
  border-left: 4px solid transparent;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-raised);
}

.stat-card--amber  { border-left-color: var(--color-amber); }
.stat-card--sage   { border-left-color: var(--color-sage); }
.stat-card--warning { border-left-color: var(--color-warning); }
.stat-card--info   { border-left-color: var(--color-info); }

.stat-card__icon {
  font-size: 1.75rem;
  margin-bottom: var(--space-sm);
}

.stat-card__value {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  margin-bottom: var(--space-2xs);
}

.stat-card__label {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

/* ── 评价概览 ── */
.review-summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-lg) var(--space-xl);
  margin-bottom: var(--space-3xl);
}

.summary-item {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}

.btn-link {
  font-size: var(--text-sm);
  color: var(--color-amber);
  font-weight: var(--weight-medium);
}

.btn-link:hover {
  text-decoration: underline;
}

/* ── 快捷入口 ── */
.quick-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--space-md);
}

.quick-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-soft);
  padding: var(--space-xl);
  transition: all var(--duration-normal) var(--ease-out-expo);
}

.quick-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-card);
}

.quick-card__icon {
  font-size: 1.5rem;
}

.quick-card__title {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
}

.quick-card__desc {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

/* ── 按钮 ── */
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

.btn--primary {
  background: var(--color-amber);
  color: white;
  padding: var(--space-sm) var(--space-2xl);
  font-size: var(--text-base);
}

.btn--primary:hover {
  background: var(--color-amber-deep);
}

@media (max-width: 960px) {
  .stat-grid,
  .quick-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 640px) {
  .stat-grid,
  .quick-grid {
    grid-template-columns: 1fr;
  }
  .review-summary {
    flex-direction: column;
    gap: var(--space-md);
  }
}
</style>
