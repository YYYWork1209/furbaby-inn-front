<template>
  <div class="home">
    <!-- Hero Section -->
    <section class="hero">
      <div class="hero__bg">
        <div class="hero__gradient"></div>
        <div class="hero__circles">
          <div class="hero-circle hero-circle--1"></div>
          <div class="hero-circle hero-circle--2"></div>
          <div class="hero-circle hero-circle--3"></div>
        </div>
        <div class="hero__paws">
          <span class="paw-print" style="top:15%;left:10%"></span>
          <span class="paw-print" style="top:70%;right:15%"></span>
          <span class="paw-print" style="top:40%;right:8%;transform:rotate(25deg)"></span>
        </div>
      </div>

      <div class="hero__content">
        <h1 class="hero__title stagger-in">
          <span>给毛孩子</span>
          <span class="hero__title-accent">一个温暖的家</span>
        </h1>
        <p class="hero__subtitle">
          精选全城优质寄养商家，让每一次出行都安心无忧
        </p>

        <!-- Search Bar -->
        <div class="hero__search">
          <div class="search-box">
            <svg class="search-icon" width="20" height="20" viewBox="0 0 20 20">
              <circle cx="8.5" cy="8.5" r="5.5" stroke="var(--color-ink-muted)" stroke-width="2" fill="none"/>
              <path d="M13 13l4.5 4.5" stroke="var(--color-ink-muted)" stroke-width="2" stroke-linecap="round"/>
            </svg>
            <input
              v-model="keyword"
              type="text"
              placeholder="搜索商家名称、地址或服务..."
              class="search-input"
              @keyup.enter="search"
            />
            <button class="search-btn" @click="search">搜索</button>
          </div>
        </div>

        <!-- Quick Stats -->
        <div class="hero__stats">
          <div class="hero-stat">
            <span class="hero-stat__num">500+</span>
            <span class="hero-stat__label">认证商家</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat__num">10,000+</span>
            <span class="hero-stat__label">毛孩子入住</span>
          </div>
          <div class="hero-stat">
            <span class="hero-stat__num">99.8%</span>
            <span class="hero-stat__label">好评率</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Featured Shops -->
    <section class="section page-container">
      <div class="section-header">
        <h2 class="section-header__title">推荐商家</h2>
        <p class="section-header__subtitle">经过严格筛选的优质寄养服务</p>
      </div>

      <LoadingSpinner v-if="loading" text="正在发现优质商家..." />
      <div v-else-if="shops.length" class="card-grid">
        <ShopCard v-for="shop in shops" :key="shop.id" :shop="shop" />
      </div>
      <div v-else class="empty-state">
        <div class="empty-state__icon">🏠</div>
        <p class="empty-state__text">暂无商家信息</p>
      </div>

      <div class="section-footer" v-if="shops.length">
        <router-link to="/shops" class="btn-link">
          查看全部商家
          <svg width="16" height="16" viewBox="0 0 16 16">
            <path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
          </svg>
        </router-link>
      </div>
    </section>

    <!-- How It Works -->
    <section class="section section--sage">
      <div class="page-container">
        <div class="section-header">
          <h2 class="section-header__title">如何使用</h2>
          <p class="section-header__subtitle">简单四步，安心寄养</p>
        </div>

        <div class="steps">
          <div class="step">
            <div class="step__icon">🔍</div>
            <h3 class="step__title">发现商家</h3>
            <p class="step__desc">搜索附近的寄养商家，查看评价和环境</p>
          </div>
          <div class="step-connector"></div>
          <div class="step">
            <div class="step__icon">📋</div>
            <h3 class="step__title">选择档期</h3>
            <p class="step__desc">选择寄养日期，填写宠物信息</p>
          </div>
          <div class="step-connector"></div>
          <div class="step">
            <div class="step__icon">💳</div>
            <h3 class="step__title">支付确认</h3>
            <p class="step__desc">安全支付，即时确认预约</p>
          </div>
          <div class="step-connector"></div>
          <div class="step">
            <div class="step__icon">📸</div>
            <h3 class="step__title">实时关注</h3>
            <p class="step__desc">查看寄养照片，随时了解爱宠动态</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getShopList } from '@/api/shop'
import ShopCard from '@/components/common/ShopCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const keyword = ref('')
const shops = ref([])
const loading = ref(true)

function search() {
  router.push({ name: 'ShopList', query: { keyword: keyword.value } })
}

onMounted(async () => {
  try {
    const res = await getShopList({ page: 1, size: 8, sort: 'rating' })
    shops.value = res.records || []
  } catch (e) {
    console.error('加载商家失败:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
/* ── Hero ── */
.hero {
  position: relative;
  min-height: 560px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.hero__bg {
  position: absolute;
  inset: 0;
  background: linear-gradient(170deg, var(--color-cream) 0%, var(--color-amber-glow) 50%, var(--color-cream) 100%);
}

.hero__gradient {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse at 20% 50%, rgba(232, 137, 75, 0.08) 0%, transparent 60%),
    radial-gradient(ellipse at 80% 20%, rgba(139, 168, 136, 0.06) 0%, transparent 50%);
}

.hero__circles {
  position: absolute;
  inset: 0;
}

.hero-circle {
  position: absolute;
  border-radius: 50%;
  border: 1px solid rgba(232, 137, 75, 0.1);
}

.hero-circle--1 {
  width: 400px;
  height: 400px;
  top: -100px;
  right: -100px;
}

.hero-circle--2 {
  width: 200px;
  height: 200px;
  bottom: -50px;
  left: 10%;
}

.hero-circle--3 {
  width: 300px;
  height: 300px;
  top: 20%;
  left: -100px;
}

.hero__paws {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero__paws .paw-print {
  position: absolute;
  opacity: 0.06;
}

.hero__content {
  position: relative;
  z-index: 2;
  text-align: center;
  padding: var(--space-4xl) var(--space-xl);
  max-width: 720px;
}

.hero__title {
  font-family: var(--font-display);
  font-size: var(--text-5xl);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  margin-bottom: var(--space-lg);
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}

.hero__title span {
  display: block;
  animation: fade-up 0.8s var(--ease-out-expo) forwards;
  opacity: 0;
}

.hero__title span:nth-child(1) { animation-delay: 0ms; }
.hero__title span:nth-child(2) { animation-delay: 150ms; }

.hero__title-accent {
  color: var(--color-amber);
}

.hero__subtitle {
  font-size: var(--text-lg);
  color: var(--color-ink-light);
  margin-bottom: var(--space-2xl);
  animation: fade-up 0.8s var(--ease-out-expo) 300ms forwards;
  opacity: 0;
}

/* Search */
.hero__search {
  animation: fade-up 0.8s var(--ease-out-expo) 450ms forwards;
  opacity: 0;
  margin-bottom: var(--space-3xl);
}

.search-box {
  display: flex;
  align-items: center;
  background: var(--color-white);
  border-radius: var(--radius-full);
  box-shadow: var(--shadow-raised);
  padding: var(--space-xs);
  padding-left: var(--space-lg);
}

.search-icon {
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  border: none;
  outline: none;
  font-size: var(--text-base);
  background: transparent;
  min-width: 0;
}

.search-input::placeholder {
  color: var(--color-cream-deeper);
}

.search-btn {
  padding: var(--space-sm) var(--space-xl);
  background: var(--color-amber);
  color: white;
  border-radius: var(--radius-full);
  font-weight: var(--weight-medium);
  font-size: var(--text-base);
  transition: all var(--duration-normal);
  flex-shrink: 0;
}

.search-btn:hover {
  background: var(--color-amber-deep);
}

/* Stats */
.hero__stats {
  display: flex;
  justify-content: center;
  gap: var(--space-3xl);
  animation: fade-up 0.8s var(--ease-out-expo) 600ms forwards;
  opacity: 0;
}

.hero-stat {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
}

.hero-stat__num {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
}

.hero-stat__label {
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
}

/* Sections */
.section {
  padding: var(--space-4xl) 0;
}

.section--sage {
  background: var(--color-sage-mist);
}

.section-footer {
  text-align: center;
  margin-top: var(--space-2xl);
}

.btn-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  font-family: var(--font-body);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  color: var(--color-amber);
  transition: gap var(--duration-normal);
}

.btn-link:hover {
  gap: var(--space-sm);
}

/* Steps */
.steps {
  display: flex;
  align-items: flex-start;
  justify-content: center;
  gap: var(--space-lg);
  flex-wrap: wrap;
}

.step {
  flex: 1;
  min-width: 160px;
  max-width: 220px;
  text-align: center;
}

.step__icon {
  font-size: 2.5rem;
  margin-bottom: var(--space-md);
}

.step__title {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  margin-bottom: var(--space-xs);
}

.step__desc {
  font-size: var(--text-sm);
  color: var(--color-ink-light);
  line-height: var(--leading-loose);
}

.step-connector {
  display: none;
}

@media (min-width: 769px) {
  .step-connector {
    display: block;
    width: 40px;
    height: 2px;
    background: var(--color-cream-deeper);
    margin-top: 36px;
    flex-shrink: 0;
  }
}

@media (max-width: 768px) {
  .hero__title {
    font-size: var(--text-3xl);
  }
  .hero__stats {
    gap: var(--space-xl);
  }
  .hero-stat__num {
    font-size: var(--text-xl);
  }
  .steps {
    flex-direction: column;
    align-items: center;
  }
  .step {
    max-width: 280px;
  }
}
</style>
