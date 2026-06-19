<template>
  <div class="page-container">
    <!-- Header -->
    <div class="shop-list-header">
      <div class="shop-list-header__info">
        <h1 class="heading-xl">发现商家</h1>
        <p class="body-sm" style="color:var(--color-ink-muted)">
          找到{{ total }}家寄养商家
        </p>
      </div>

      <!-- Search / Sort -->
      <div class="shop-list-controls">
        <div class="search-bar">
          <svg width="18" height="18" viewBox="0 0 20 20">
            <circle cx="8.5" cy="8.5" r="5.5" stroke="var(--color-ink-muted)" stroke-width="2" fill="none"/>
            <path d="M13 13l4.5 4.5" stroke="var(--color-ink-muted)" stroke-width="2" stroke-linecap="round"/>
          </svg>
          <input
            v-model="keyword"
            type="text"
            placeholder="搜索商家..."
            class="search-bar__input"
            @keyup.enter="doSearch"
          />
        </div>
        <select v-model="sortBy" class="sort-select" @change="doSearch">
          <option value="rating">评分最高</option>
          <option value="price_asc">价格从低到高</option>
          <option value="price_desc">价格从高到低</option>
          <option value="distance">距离最近</option>
        </select>
      </div>
    </div>

    <!-- Results -->
    <LoadingSpinner v-if="loading" text="正在搜索商家..." />
    <div v-else-if="shops.length" class="card-grid stagger-in">
      <ShopCard v-for="shop in shops" :key="shop.id" :shop="shop" />
    </div>
    <div v-else class="empty-state">
      <div class="empty-state__icon">🔍</div>
      <p class="empty-state__text">没有找到匹配的商家，试试其他关键词</p>
    </div>

    <!-- Pagination -->
    <div class="pagination" v-if="pages > 1">
      <button
        class="page-btn"
        :disabled="page <= 1"
        @click="goPage(page - 1)"
      >上一页</button>
      <span class="page-info">{{ page }} / {{ pages }}</span>
      <button
        class="page-btn"
        :disabled="page >= pages"
        @click="goPage(page + 1)"
      >下一页</button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getShopList } from '@/api/shop'
import ShopCard from '@/components/common/ShopCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()

const keyword = ref(route.query.keyword || '')
const sortBy = ref('rating')
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const shops = ref([])
const loading = ref(true)

function doSearch() {
  page.value = 1
  router.replace({ query: { keyword: keyword.value || undefined } })
  fetchShops()
}

function goPage(p) {
  page.value = p
  fetchShops()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

async function fetchShops() {
  loading.value = true
  try {
    const res = await getShopList({
      keyword: keyword.value || undefined,
      page: page.value,
      size: 12,
      sort: sortBy.value,
    })
    shops.value = res.records || []
    total.value = res.total || 0
    pages.value = res.pages || 1
  } catch (e) {
    console.error('加载商家失败:', e)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  fetchShops()
})
</script>

<style scoped>
.shop-list-header {
  margin-bottom: var(--space-2xl);
}

.shop-list-header__info {
  margin-bottom: var(--space-lg);
}

.shop-list-controls {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
}

.search-bar {
  flex: 1;
  min-width: 200px;
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  padding: var(--space-sm) var(--space-md);
  background: var(--color-white);
  border-radius: var(--radius-full);
  border: 2px solid var(--color-cream-deeper);
  transition: border-color var(--duration-normal);
}

.search-bar:focus-within {
  border-color: var(--color-amber);
}

.search-bar__input {
  flex: 1;
  border: none;
  outline: none;
  font-size: var(--text-sm);
  background: transparent;
}

.search-bar__input::placeholder {
  color: var(--color-cream-deeper);
}

.sort-select {
  padding: var(--space-sm) var(--space-lg);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-full);
  background: var(--color-white);
  font-size: var(--text-sm);
  color: var(--color-ink);
  cursor: pointer;
  outline: none;
}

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
