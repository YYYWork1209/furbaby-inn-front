<template>
  <div class="page-container page-container--narrow" v-if="shop">
    <router-link :to="`/shops/${shop.id}`" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
      返回商家详情
    </router-link>

    <h1 class="heading-xl" style="margin-bottom:var(--space-xs)">创建预约</h1>
    <p class="body-sm" style="color:var(--color-ink-muted);margin-bottom:var(--space-2xl)">
      {{ shop.name }}
    </p>

    <div class="booking-card">
      <!-- Pet Selection -->
      <div class="form-group">
        <label class="form-label">选择宠物 *</label>
        <select v-model="selectedPetId" class="form-select" v-if="pets.length">
          <option value="">请选择宠物</option>
          <option v-for="p in pets" :key="p.id" :value="p.id">{{ p.name }} ({{ p.breed }})</option>
        </select>
        <div v-else class="booking-hint">
          <p class="body-sm" style="color:var(--color-ink-muted)">
            还没有宠物档案，
            <router-link to="/pets/create" style="color:var(--color-amber)">去添加</router-link>
          </p>
        </div>
        <div v-if="errors.petId" class="form-error">{{ errors.petId }}</div>
      </div>

      <!-- Date Selection -->
      <div class="form-group">
        <label class="form-label">寄养时间 *</label>
        <div class="date-range">
          <div class="date-field">
            <span class="date-label">开始日期</span>
            <input type="date" v-model="startDate" class="date-input" :min="today" />
          </div>
          <span class="date-separator">→</span>
          <div class="date-field">
            <span class="date-label">结束日期</span>
            <input type="date" v-model="endDate" class="date-input" :min="startDate || today" />
          </div>
        </div>
        <div v-if="errors.date" class="form-error">{{ errors.date }}</div>
      </div>

      <!-- Price summary -->
      <div class="price-summary" v-if="days > 0">
        <div class="price-row">
          <span>寄养天数</span>
          <span>{{ days }} 天</span>
        </div>
        <div class="price-row">
          <span>单价</span>
          <span>¥{{ shop.price }}/天</span>
        </div>
        <div class="price-row price-row--total">
          <span>预估费用</span>
          <span class="price-tag">¥{{ totalPrice }}</span>
        </div>
      </div>

      <!-- Remark -->
      <FormInput v-model="remark" label="备注说明" type="textarea" placeholder="特殊需求、注意事项等（选填）" />

      <!-- Submit -->
      <div v-if="submitError" class="form-error" style="text-align:center;margin-bottom:var(--space-md)">{{ submitError }}</div>
      <FormButton variant="primary" block size="lg" :loading="loading" @click="handleSubmit">
        确认预约
      </FormButton>
    </div>
  </div>

  <LoadingSpinner v-else fullscreen text="加载商家信息..." />
</template>

<script setup>
import { ref, computed, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getShopDetail } from '@/api/shop'
import { getPetList } from '@/api/pet'
import { createOrder } from '@/api/order'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()

const shop = ref(null)
const pets = ref([])
const selectedPetId = ref('')
const startDate = ref('')
const endDate = ref('')
const remark = ref('')
const loading = ref(false)
const submitError = ref('')
const errors = reactive({ petId: '', date: '' })

const today = computed(() => new Date().toISOString().split('T')[0])

const days = computed(() => {
  if (!startDate.value || !endDate.value) return 0
  const s = new Date(startDate.value)
  const e = new Date(endDate.value)
  return Math.max(0, Math.ceil((e - s) / (1000 * 60 * 60 * 24)))
})

const totalPrice = computed(() => {
  if (!shop.value) return 0
  return days.value * shop.value.price
})

function validate() {
  let valid = true
  errors.petId = ''
  errors.date = ''
  if (!selectedPetId.value) { errors.petId = '请选择宠物'; valid = false }
  if (!startDate.value || !endDate.value) { errors.date = '请选择日期'; valid = false }
  else if (days.value <= 0) { errors.date = '结束日期必须晚于开始日期'; valid = false }
  return valid
}

async function handleSubmit() {
  if (!validate()) return
  loading.value = true
  submitError.value = ''
  try {
    const order = await createOrder({
      shopId: shop.value.id,
      petId: Number(selectedPetId.value),
      startDate: startDate.value,
      endDate: endDate.value,
      remark: remark.value || undefined,
    })
    router.push(`/payment/${order.orderId}`)
  } catch (e) {
    submitError.value = e.message || '创建预约失败'
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  const shopId = Number(route.params.shopId)
  try {
    shop.value = await getShopDetail(shopId)
  } catch (e) { console.error('加载商家失败:', e) }

  try {
    pets.value = await getPetList()
  } catch (e) { console.error('加载宠物列表失败:', e) }
})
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

.booking-card {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-2xl);
}

.form-select {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-md);
  font-size: var(--text-base);
  background: var(--color-white);
  color: var(--color-ink);
  outline: none;
}
.form-select:focus { border-color: var(--color-amber); }

.date-range {
  display: flex;
  align-items: center;
  gap: var(--space-md);
}
.date-field {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: var(--space-xs);
}
.date-label {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}
.date-input {
  padding: var(--space-sm) var(--space-md);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  background: var(--color-white);
  outline: none;
}
.date-input:focus { border-color: var(--color-amber); }
.date-separator {
  font-size: var(--text-lg);
  color: var(--color-ink-muted);
  padding-top: var(--space-lg);
}

.price-summary {
  background: var(--color-cream);
  border-radius: var(--radius-md);
  padding: var(--space-lg);
  margin-bottom: var(--space-lg);
}
.price-row {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-sm);
  color: var(--color-ink-light);
  padding: var(--space-xs) 0;
}
.price-row--total {
  border-top: 1px solid var(--color-cream-deeper);
  margin-top: var(--space-sm);
  padding-top: var(--space-md);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
}

.booking-hint {
  padding: var(--space-lg);
  text-align: center;
  background: var(--color-cream);
  border-radius: var(--radius-md);
}

@media (max-width: 640px) {
  .date-range {
    flex-direction: column;
  }
  .date-separator { padding-top: 0; }
}
</style>
