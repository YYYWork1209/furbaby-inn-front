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
      <h1 class="heading-xl">评价管理</h1>
      <p class="body-sm" style="color:var(--color-ink-muted)">
        {{ total }} 条评价 · 均分 {{ avgRating?.toFixed(1) || '—' }}
      </p>
    </div>

    <!-- 评分概览栏 -->
    <div class="rating-bar" v-if="total">
      <div class="rating-bar__star">
        <StarRating :value="avgRating" :showValue="true" />
      </div>
      <span class="body-xs" style="color:var(--color-ink-muted)">共 {{ total }} 条评价</span>
    </div>

    <!-- 列表 -->
    <LoadingSpinner v-if="loading" text="加载评价..." />
    <template v-else-if="reviews.length">
      <div class="review-list stagger-in">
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

          <!-- 已有回复 -->
          <div v-if="r.reply && replyingId !== r.reviewId" class="reply-bubble">
            <div class="reply-header">
              <span class="reply-label">🏪 商家回复</span>
              <span class="reply-time" v-if="r.replyTime">{{ formatDate(r.replyTime) }}</span>
            </div>
            <p class="reply-text">{{ r.reply }}</p>
          </div>

          <!-- 回复按钮 / 回复表单 -->
          <div v-if="replyingId === r.reviewId" class="reply-form">
            <textarea
              v-model="replyContent"
              class="reply-textarea"
              placeholder="输入回复内容..."
              rows="3"
            ></textarea>
            <div class="reply-actions">
              <FormButton variant="ghost" size="sm" @click="cancelReply">取消</FormButton>
              <FormButton variant="primary" size="sm" :loading="replySubmitting" @click="submitReply(r.reviewId)">提交回复</FormButton>
            </div>
          </div>
          <button
            v-else-if="!r.reply"
            class="reply-trigger"
            @click="startReply(r.reviewId)"
          >
            💬 回复评价
          </button>
        </div>
      </div>
      <!-- 分页 -->
      <div class="pagination" v-if="pages > 1">
        <button class="page-btn" :disabled="page <= 1" @click="changePage(page - 1)">上一页</button>
        <span class="page-info">{{ page }} / {{ pages }}</span>
        <button class="page-btn" :disabled="page >= pages" @click="changePage(page + 1)">下一页</button>
      </div>
    </template>
    <div v-else class="empty-state">
      <div class="empty-state__icon">⭐</div>
      <p class="empty-state__text">还没有收到评价</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { getShopReviews, replyToReview } from '@/api/review'
import StarRating from '@/components/common/StarRating.vue'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const userStore = useUserStore()

const reviews = ref([])
const page = ref(1)
const pages = ref(1)
const total = ref(0)
const avgRating = ref(null)
const loading = ref(true)
const replyingId = ref(null)        // 当前正在回复的评价ID
const replyContent = ref('')        // 回复内容
const replySubmitting = ref(false)  // 回复提交中

function changePage(p) {
  page.value = p
  fetchReviews()
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN')
}

async function fetchReviews() {
  loading.value = true
  try {
    const shopId = userStore.shopId || 1
    const res = await getShopReviews(shopId, { page: page.value, size: 10 })
    reviews.value = res.records || []
    total.value = res.total || 0
    avgRating.value = res.avgRating || 0
    pages.value = Math.ceil((res.total || 0) / 10)
  } catch (e) {
    console.error('加载评价失败:', e)
  } finally {
    loading.value = false
  }
}

function startReply(reviewId) {
  replyingId.value = reviewId
  replyContent.value = ''
}

function cancelReply() {
  replyingId.value = null
  replyContent.value = ''
}

async function submitReply(reviewId) {
  if (!replyContent.value.trim()) return
  replySubmitting.value = true
  try {
    const res = await replyToReview({ reviewId, content: replyContent.value })
    // 更新本地评价的回复数据
    const review = reviews.value.find((r) => r.reviewId === reviewId)
    if (review) {
      review.reply = replyContent.value
      review.replyTime = res.replyTime || new Date().toISOString()
    }
    cancelReply()
  } catch (e) {
    console.error('回复失败:', e)
  } finally {
    replySubmitting.value = false
  }
}

onMounted(() => fetchReviews())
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
  margin-bottom: var(--space-lg);
}

/* ── 评分概览 ── */
.rating-bar {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-lg);
  background: var(--color-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  margin-bottom: var(--space-2xl);
}

/* ── 评价列表 ── */
.review-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-lg);
}

.review-item {
  background: var(--color-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  padding: var(--space-xl);
}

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

/* ── 回复 ── */
.reply-bubble {
  margin-top: var(--space-md);
  padding: var(--space-md);
  background: var(--color-sage-mist);
  border-radius: var(--radius-md);
  border-left: 3px solid var(--color-sage);
}

.reply-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-xs);
}

.reply-label {
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-sage-deep);
}

.reply-time {
  font-size: var(--text-2xs);
  color: var(--color-ink-muted);
}

.reply-text {
  font-size: var(--text-sm);
  color: var(--color-ink-light);
  line-height: var(--leading-loose);
}

.reply-trigger {
  margin-top: var(--space-md);
  font-size: var(--text-xs);
  color: var(--color-sage-deep);
  background: none;
  border: 1px dashed var(--color-sage);
  border-radius: var(--radius-sm);
  padding: var(--space-xs) var(--space-md);
  cursor: pointer;
  transition: all var(--duration-fast);
}

.reply-trigger:hover {
  background: var(--color-sage-mist);
  border-style: solid;
}

.reply-form {
  margin-top: var(--space-md);
}

.reply-textarea {
  width: 100%;
  padding: var(--space-sm);
  font-size: var(--text-sm);
  font-family: var(--font-body);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-sm);
  resize: vertical;
  outline: none;
  background: var(--color-white);
  transition: border-color var(--duration-fast);
}

.reply-textarea:focus {
  border-color: var(--color-amber);
}

.reply-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--space-sm);
  margin-top: var(--space-sm);
}
</style>
