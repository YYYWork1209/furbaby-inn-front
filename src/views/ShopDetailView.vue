<template>
  <div class="page-container" v-if="shop">
    <!-- Back -->
    <router-link to="/shops" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>
      返回列表
    </router-link>

    <!-- Header -->
    <div class="shop-hero">
      <div class="shop-hero__images">
        <img
          v-if="shop.photos?.[0] || shop.avatar"
          :src="shop.photos?.[0] || shop.avatar"
          :alt="shop.name"
          class="shop-hero__main"
        />
        <div v-else class="shop-hero__placeholder">
          <svg viewBox="0 0 120 80" width="120" height="80">
            <circle cx="60" cy="40" r="30" fill="var(--color-amber)" opacity="0.1"/>
            <ellipse cx="60" cy="46" rx="14" ry="10" fill="var(--color-amber)" opacity="0.4"/>
            <circle cx="46" cy="34" r="6" fill="var(--color-amber)" opacity="0.4"/>
            <circle cx="60" cy="28" r="6" fill="var(--color-amber)" opacity="0.4"/>
            <circle cx="74" cy="34" r="6" fill="var(--color-amber)" opacity="0.4"/>
          </svg>
        </div>
      </div>

      <div class="shop-hero__info">
        <div class="shop-hero__header">
          <h1 class="display-md">{{ shop.name }}</h1>
          <div class="shop-rating">
            <StarRating :value="shop.rating" :showValue="true" />
          </div>
        </div>

        <div class="shop-tags">
          <span v-for="tag in shop.tags" :key="tag" class="shop-tag">{{ tag }}</span>
        </div>

        <div class="shop-meta">
          <div class="shop-meta__item">
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M8 1C5.2 1 3 3.2 3 6c0 4 5 9 5 9s5-5 5-9c0-2.8-2.2-5-5-5zm0 7a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" fill="var(--color-amber)"/></svg>
            {{ shop.address }}
          </div>
          <div class="shop-meta__item">
            <svg width="16" height="16" viewBox="0 0 16 16"><path d="M2 3h12c.6 0 1 .4 1 1v8c0 .6-.4 1-1 1H2c-.6 0-1-.4-1-1V4c0-.6.4-1 1-1z" fill="none" stroke="var(--color-amber)" stroke-width="1.2"/><path d="M1 5h14" stroke="var(--color-amber)" stroke-width="1.2"/></svg>
            {{ shop.phone }}
          </div>
          <div class="shop-meta__item shop-meta__price">
            <span class="price-tag" style="font-size:var(--text-2xl)">{{ shop.price }}</span>
            <span class="body-xs">/天起</span>
          </div>
        </div>

        <div v-if="shop.status === 'closed'" class="closed-notice">
          🏪 本店已打烊，暂不接受预约
        </div>
      </div>
    </div>

    <!-- Content Grid -->
    <div class="shop-content">
      <!-- Main -->
      <div class="shop-main">
        <!-- Description -->
        <section class="shop-section">
          <h2 class="heading-lg">商家介绍</h2>
          <p class="body-base" style="color:var(--color-ink-light)">{{ shop.description }}</p>
        </section>

        <!-- Services -->
        <section class="shop-section" v-if="shop.services?.length">
          <h2 class="heading-lg">服务项目</h2>
          <div class="service-list">
            <div v-for="svc in shop.services" :key="svc" class="service-item">
              <svg width="20" height="20" viewBox="0 0 20 20"><circle cx="10" cy="10" r="8" fill="var(--color-sage-mist)"/><path d="M6 10l3 3 5-5" stroke="var(--color-sage)" stroke-width="2" fill="none" stroke-linecap="round"/></svg>
              {{ svc }}
            </div>
          </div>
        </section>

        <!-- Schedule: 打烊时不展示 -->
        <section class="shop-section" v-if="shop.status !== 'closed'">
          <h2 class="heading-lg">可预约档期</h2>
          <LoadingSpinner v-if="scheduleLoading" text="加载档期..." />
          <div v-else-if="schedules.length" class="schedule-grid">
            <div
              v-for="s in schedules"
              :key="s.date"
              class="schedule-item"
              :class="{ 'schedule-item--full': s.available <= 0 }"
            >
              <div class="schedule-date">{{ formatScheduleDate(s.date) }}</div>
              <div class="schedule-info">
                <span class="schedule-available" v-if="s.available > 0">
                  余 {{ s.available }} 位
                </span>
                <span class="schedule-full" v-else>已满</span>
                <span class="schedule-price">¥{{ s.price }}/天</span>
              </div>
            </div>
          </div>
          <p v-else class="body-sm" style="color:var(--color-ink-muted);text-align:center">
            暂无档期信息
          </p>
        </section>

        <!-- Notice -->
        <section class="shop-section shop-notice" v-if="shop.notice">
          <h2 class="heading-lg">寄养须知</h2>
          <p class="body-sm" style="color:var(--color-ink-light)">{{ shop.notice }}</p>
        </section>

        <!-- Reviews -->
        <section class="shop-section">
          <h2 class="heading-lg">用户评价</h2>
          <LoadingSpinner v-if="reviewLoading" />
          <div v-else-if="reviews.length" class="review-list">
            <div v-for="r in reviews" :key="r.reviewId" class="review-item">
              <div class="review-item__header">
                <div class="review-user">
                  <div class="review-avatar">
                    <img v-if="r.avatar" :src="r.avatar" alt="" />
                    <span v-else>{{ r.nickname?.charAt(0) }}</span>
                  </div>
                  <span class="review-nickname">{{ r.nickname }}</span>
                </div>
                <StarRating :value="r.rating" />
                <span class="review-time">{{ formatDate(r.createTime) }}</span>
              </div>
              <p class="review-content">{{ r.content }}</p>
              <div v-if="r.photos?.length" class="review-photos">
                <img v-for="(p, i) in r.photos" :key="i" :src="p" alt="" />
              </div>
            </div>
          </div>
          <div v-else class="body-sm" style="color:var(--color-ink-muted);text-align:center">
            暂无评价
          </div>
        </section>
      </div>

      <!-- Sidebar: Booking (商家查看自己店铺或已打烊时不显示) -->
      <aside class="shop-sidebar" v-if="!isOwnShop && shop.status !== 'closed'">
        <div class="booking-box">
          <h3 class="heading-md">预约寄养</h3>
          <p class="body-sm" style="color:var(--color-ink-muted);margin-bottom:var(--space-lg)">
            选择日期，为毛孩子预约温馨的寄养时光
          </p>
          <FormButton
            variant="primary"
            block
            size="lg"
            @click="goBooking"
          >
            立即预约
          </FormButton>
        </div>
      </aside>
    </div>
  </div>

  <LoadingSpinner v-else fullscreen text="加载商家信息..." />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getShopDetail, getShopSchedule } from '@/api/shop'
import { getShopReviews } from '@/api/review'
import StarRating from '@/components/common/StarRating.vue'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const shop = ref(null)
const reviews = ref([])
const reviewLoading = ref(true)
const schedules = ref([])
const scheduleLoading = ref(true)

// 商家查看自己店铺时不显示预约入口
const isOwnShop = computed(() => {
  if (!userStore.isShop || !shop.value) return false
  return userStore.shopId == shop.value.id
})

function goBooking() {
  if (!userStore.isLoggedIn) {
    router.push({ name: 'Login', query: { redirect: `/booking/${route.params.id}` } })
  } else {
    router.push({ name: 'Booking', params: { shopId: route.params.id } })
  }
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

function formatScheduleDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const weekNames = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return `${d.getMonth() + 1}/${d.getDate()} ${weekNames[d.getDay()]}`
}

onMounted(async () => {
  const shopId = Number(route.params.id)
  try {
    shop.value = await getShopDetail(shopId)
  } catch (e) {
    console.error('加载商家详情失败:', e)
  }

  try {
    const res = await getShopReviews(shopId, { page: 1, size: 5 })
    reviews.value = res.records || []
  } catch (e) {
    console.error('加载评价失败:', e)
  } finally {
    reviewLoading.value = false
  }

  // 加载近14天档期
  try {
    const today = new Date().toISOString().slice(0, 10)
    const end = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10)
    const data = await getShopSchedule(shopId, { startDate: today, endDate: end })
    schedules.value = data.schedules || []
  } catch (e) {
    console.error('加载档期失败:', e)
  } finally {
    scheduleLoading.value = false
  }
})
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

/* Hero */
.shop-hero {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-2xl);
  margin-bottom: var(--space-3xl);
  align-items: start;
}

.shop-hero__images {
  border-radius: var(--radius-xl);
  overflow: hidden;
  aspect-ratio: 4/3;
  background: var(--color-cream-dark);
}

.shop-hero__main {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.shop-hero__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.shop-hero__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-md);
}

.shop-tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
  margin-bottom: var(--space-lg);
}

.shop-tag {
  font-size: var(--text-xs);
  padding: var(--space-2xs) var(--space-sm);
  background: var(--color-sage-mist);
  color: var(--color-sage-deep);
  border-radius: var(--radius-full);
}

.shop-meta {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  padding: var(--space-lg);
  background: var(--color-cream);
  border-radius: var(--radius-md);
}

.shop-meta__item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--text-sm);
  color: var(--color-ink);
}

.shop-meta__price {
  padding-top: var(--space-sm);
  margin-top: var(--space-sm);
  border-top: 1px solid var(--color-cream-deeper);
}

.closed-notice {
  margin-top: var(--space-md);
  padding: var(--space-md);
  background: rgba(212, 105, 90, 0.08);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--color-error);
  text-align: center;
  font-weight: var(--weight-medium);
}

/* Content */
.shop-content {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: var(--space-2xl);
}

.shop-section {
  margin-bottom: var(--space-2xl);
  padding-bottom: var(--space-2xl);
  border-bottom: 1px solid var(--color-cream-dark);
}

.shop-section:last-child {
  border-bottom: none;
}

.service-list {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: var(--space-sm);
}

.service-item {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  font-size: var(--text-sm);
  color: var(--color-ink);
}

.shop-notice {
  background: var(--color-sage-mist);
  padding: var(--space-lg);
  border-radius: var(--radius-md);
  border-bottom: none;
}

/* ── Schedule ── */
.schedule-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: var(--space-sm);
}

.schedule-item {
  background: var(--color-cream);
  border-radius: var(--radius-md);
  padding: var(--space-md);
  text-align: center;
  transition: all var(--duration-normal);
}

.schedule-item--full {
  opacity: 0.5;
}

.schedule-date {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  margin-bottom: var(--space-xs);
}

.schedule-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.schedule-available {
  font-size: var(--text-xs);
  color: var(--color-sage);
  font-weight: var(--weight-medium);
}

.schedule-full {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

.schedule-price {
  font-size: var(--text-xs);
  color: var(--color-amber);
  font-weight: var(--weight-medium);
}

/* Reviews */
.review-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.review-item {
  padding-bottom: var(--space-lg);
  border-bottom: 1px solid var(--color-cream-dark);
}

.review-item:last-child { border-bottom: none; }

.review-item__header {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  margin-bottom: var(--space-sm);
}

.review-user {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.review-avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-amber-glow);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: var(--text-sm);
  color: var(--color-amber);
}

.review-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.review-nickname {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
}

.review-time {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
  margin-left: auto;
}

.review-content {
  font-size: var(--text-sm);
  color: var(--color-ink-light);
  line-height: var(--leading-loose);
  margin-bottom: var(--space-sm);
}

.review-photos {
  display: flex;
  gap: var(--space-sm);
}

.review-photos img {
  width: 80px;
  height: 80px;
  object-fit: cover;
  border-radius: var(--radius-sm);
}

/* Sidebar */
.booking-box {
  position: sticky;
  top: calc(var(--header-height) + var(--space-xl));
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-xl);
  border: 1px solid var(--color-cream-dark);
}

@media (max-width: 960px) {
  .shop-hero {
    grid-template-columns: 1fr;
  }
  .shop-content {
    grid-template-columns: 1fr;
  }
  .booking-box {
    position: static;
  }
}
</style>
