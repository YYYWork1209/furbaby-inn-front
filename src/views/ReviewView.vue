<template>
  <div class="page-container page-container--narrow">
    <router-link :to="`/orders/${orderId}`" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
      返回订单详情
    </router-link>

    <h1 class="heading-xl" style="text-align:center;margin-bottom:var(--space-xs)">服务评价</h1>
    <p class="body-sm" style="text-align:center;color:var(--color-ink-muted);margin-bottom:var(--space-2xl)">
      你的反馈能帮助更多毛孩子家长
    </p>

    <div class="review-card">
      <!-- Rating -->
      <div class="form-group" style="text-align:center">
        <label class="form-label">评分</label>
        <div class="rating-block">
          <StarRating v-model="rating" interactive :showValue="true" />
        </div>
      </div>

      <!-- Content -->
      <FormInput
        v-model="content"
        label="评价内容"
        type="textarea"
        placeholder="分享你的寄养体验..."
        rows="4"
        :error="errors.content"
      />

      <!-- Submit -->
      <div v-if="submitError" class="form-error" style="text-align:center;margin-bottom:var(--space-md)">{{ submitError }}</div>

      <FormButton
        variant="primary"
        block
        size="lg"
        :loading="loading"
        @click="handleSubmit"
      >
        提交评价
      </FormButton>

      <div v-if="submitted" class="success-message">
        <span>🎉</span>
        <p>评价提交成功！感谢你的反馈。</p>
        <router-link to="/orders" class="success-link">返回订单列表</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, reactive } from 'vue'
import { useRoute } from 'vue-router'
import { submitReview } from '@/api/review'
import StarRating from '@/components/common/StarRating.vue'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'

const route = useRoute()
const orderId = computed(() => Number(route.params.orderId))

const rating = ref(5)
const content = ref('')
const loading = ref(false)
const submitted = ref(false)
const submitError = ref('')
const errors = reactive({ content: '' })

function validate() {
  errors.content = ''
  if (!content.value.trim()) {
    errors.content = '请输入评价内容'
    return false
  }
  return true
}

async function handleSubmit() {
  if (!validate()) return
  loading.value = true
  submitError.value = ''
  try {
    await submitReview({
      orderId: orderId.value,
      rating: rating.value,
      content: content.value,
    })
    submitted.value = true
  } catch (e) {
    submitError.value = e.message || '提交失败'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-lg);
}
.back-link:hover { color: var(--color-ink); }

.review-card {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-2xl);
}

.rating-block {
  display: flex;
  justify-content: center;
  padding: var(--space-md) 0;
}

.success-message {
  text-align: center;
  padding: var(--space-2xl);
  margin-top: var(--space-xl);
  background: var(--color-sage-mist);
  border-radius: var(--radius-md);
  font-size: var(--text-lg);
  color: var(--color-sage-deep);
}

.success-message p {
  margin: var(--space-md) 0;
}

.success-link {
  color: var(--color-sage-deep);
  font-weight: var(--weight-medium);
  text-decoration: underline;
  text-underline-offset: 2px;
}
</style>
