<template>
  <div class="page-container page-container--narrow" v-if="order">
    <router-link :to="userStore.isShop ? '/merchant/orders' : '/orders'" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
      返回订单列表
    </router-link>

    <div class="order-detail-card">
      <!-- Status Header -->
      <div class="order-status-header">
        <span class="status-tag" :class="`status-tag--${order.status}`">{{ statusLabel }}</span>
        <h1 class="display-md" style="margin-top:var(--space-md)">订单 {{ order.orderNo }}</h1>
      </div>

      <!-- Timeline -->
      <div class="order-timeline" v-if="timeline.length">
        <div class="timeline-step" v-for="(t, i) in timeline" :key="i" :class="{ 'timeline-step--active': i <= currentStep }">
          <div class="timeline-dot"></div>
          <div class="timeline-info">
            <span class="timeline-status">{{ t.label }}</span>
            <span class="timeline-time">{{ t.time }}</span>
          </div>
        </div>
      </div>

      <!-- Info -->
      <div class="order-info-grid">
        <div class="order-info-item">
          <span class="order-info-label">寄养商家</span>
          <router-link :to="`/shops/${order.shopId}`" class="order-info-value order-info-link">{{ order.shopName }}</router-link>
        </div>
        <div class="order-info-item">
          <span class="order-info-label">寄养宠物</span>
          <span class="order-info-value">{{ order.petName }}</span>
        </div>
        <div class="order-info-item">
          <span class="order-info-label">开始日期</span>
          <span class="order-info-value">{{ order.startDate }}</span>
        </div>
        <div class="order-info-item">
          <span class="order-info-label">结束日期</span>
          <span class="order-info-value">{{ order.endDate }}</span>
        </div>
        <div class="order-info-item">
          <span class="order-info-label">订单金额</span>
          <span class="price-tag">¥{{ order.amount }}</span>
        </div>
        <div class="order-info-item" v-if="order.remark">
          <span class="order-info-label">备注</span>
          <span class="order-info-value">{{ order.remark }}</span>
        </div>
      </div>

      <!-- Actions: 宠物主 -->
      <div class="order-actions" v-if="!userStore.isShop">
        <FormButton
          v-if="order.status === 'pending'"
          variant="primary"
          @click="router.push(`/payment/${order.orderId}`)"
        >去支付</FormButton>

        <FormButton
          v-if="order.status === 'boarding'"
          variant="outline"
          @click="router.push(`/photos/${order.orderId}`)"
        >查看寄养照片</FormButton>

        <FormButton
          v-if="order.status === 'completed'"
          variant="primary"
          @click="router.push(`/review/${order.orderId}`)"
        >评价服务</FormButton>

        <FormButton
          v-if="['pending', 'paid'].includes(order.status)"
          variant="outline"
          @click="cancelConfirm = true"
        >取消预约</FormButton>

        <FormButton
          v-if="['paid', 'boarding', 'completed'].includes(order.status)"
          variant="outline"
          @click="refundConfirm = true"
        >申请退款</FormButton>
      </div>

      <!-- Actions: 商家 -->
      <div class="order-actions" v-else>
        <FormButton
          v-if="order.status === 'boarding'"
          variant="outline"
          @click="router.push(`/photos/${order.orderId}`)"
        >查看寄养照片</FormButton>

        <template v-if="order.status === 'refunding'">
          <template v-if="!merchantRefundConfirm">
            <FormButton variant="primary" @click="merchantRefundConfirm = true">
              确认退款
            </FormButton>
          </template>
          <template v-else>
            <FormButton variant="danger" :loading="merchantRefunding" @click="handleMerchantRefund">
              确认退款？
            </FormButton>
            <FormButton variant="ghost" @click="merchantRefundConfirm = false">
              取消
            </FormButton>
          </template>
        </template>

        <span v-if="order.status === 'refunded'" class="body-sm" style="color:var(--color-sage);font-weight:var(--weight-medium)">
          ✅ 已退款
        </span>

        <span v-if="merchantRefundSuccess" class="refund-toast">✅ 退款成功</span>
      </div>
    </div>

    <!-- Cancel Modal -->
    <div v-if="cancelConfirm" class="modal-overlay" @click.self="cancelConfirm = false">
      <div class="modal">
        <h3 class="heading-md">确认取消</h3>
        <p class="body-sm" style="color:var(--color-ink-muted);margin-bottom:var(--space-lg)">确定要取消此预约吗？</p>
        <div style="display:flex;gap:var(--space-md);justify-content:flex-end">
          <FormButton variant="ghost" @click="cancelConfirm = false">再想想</FormButton>
          <FormButton variant="danger" :loading="cancelling" @click="handleCancel">确认取消</FormButton>
        </div>
      </div>
    </div>

    <!-- Refund Modal -->
    <div v-if="refundConfirm" class="modal-overlay" @click.self="refundConfirm = false">
      <div class="modal">
        <h3 class="heading-md">申请退款</h3>
        <FormInput v-model="refundReason" label="退款原因" type="textarea" placeholder="请说明退款原因..." />
        <div style="display:flex;gap:var(--space-md);justify-content:flex-end;margin-top:var(--space-lg)">
          <FormButton variant="ghost" @click="refundConfirm = false">取消</FormButton>
          <FormButton variant="danger" :loading="refunding" @click="handleRefund">提交申请</FormButton>
        </div>
      </div>
    </div>
  </div>

  <LoadingSpinner v-else fullscreen text="加载订单详情..." />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getOrderDetail, cancelOrder, getOrderStatus } from '@/api/order'
import { applyRefund } from '@/api/payment'
import { useUserStore } from '@/stores/user'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()

const order = ref(null)
const cancelConfirm = ref(false)
const cancelling = ref(false)
const refundConfirm = ref(false)
const refundReason = ref('')
const refunding = ref(false)
const merchantRefundConfirm = ref(false)
const merchantRefunding = ref(false)
const merchantRefundSuccess = ref(false)

const statusLabel = computed(() => {
  const map = {
    pending: '待支付', paid: '已支付', boarding: '寄养中',
    completed: '已完成', cancelled: '已取消', refunding: '退款中', refunded: '已退款',
  }
  return map[order.value?.status] || order.value?.status
})

const stepOrder = ['pending', 'paid', 'boarding', 'completed']
const currentStep = computed(() => {
  if (!order.value) return -1
  return stepOrder.indexOf(order.value.status)
})

const timeline = computed(() => {
  if (!order.value) return []
  const t = []
  const statuses = [
    { key: 'pending', label: '提交预约' },
    { key: 'paid', label: '支付完成' },
    { key: 'boarding', label: '开始寄养' },
    { key: 'completed', label: '寄养完成' },
  ]
  for (const s of statuses) {
    t.push({
      label: s.label,
      time: s.key === 'pending' ? order.value.createTime : order.value.payTime || '—',
      active: stepOrder.indexOf(s.key) <= currentStep.value,
    })
  }
  return t
})

async function handleCancel() {
  cancelling.value = true
  try {
    await cancelOrder(order.value.orderId)
    order.value.status = 'cancelled'
    cancelConfirm.value = false
  } catch (e) { console.error('取消失败:', e) }
  finally { cancelling.value = false }
}

async function handleRefund() {
  refunding.value = true
  try {
    await applyRefund({ orderId: order.value.orderId, reason: refundReason.value || undefined })
    order.value.status = 'refunding'
    refundConfirm.value = false
  } catch (e) { console.error('退款申请失败:', e) }
  finally { refunding.value = false }
}

/** 商家确认退款 */
async function handleMerchantRefund() {
  merchantRefunding.value = true
  try {
    await applyRefund({ orderId: order.value.orderId })
    order.value.status = 'refunded'
    merchantRefundConfirm.value = false
    merchantRefundSuccess.value = true
    setTimeout(() => { merchantRefundSuccess.value = false }, 2500)
  } catch (e) {
    console.error('退款操作失败:', e)
  } finally {
    merchantRefunding.value = false
  }
}

onMounted(async () => {
  try {
    order.value = await getOrderDetail(Number(route.params.id))
  } catch (e) { console.error('加载订单失败:', e) }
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

.order-detail-card {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-2xl);
}

.order-status-header {
  text-align: center;
  margin-bottom: var(--space-2xl);
  padding-bottom: var(--space-2xl);
  border-bottom: 1px solid var(--color-cream-dark);
}

/* Timeline */
.order-timeline {
  display: flex;
  justify-content: space-between;
  margin-bottom: var(--space-2xl);
  padding: 0 var(--space-sm);
}

.timeline-step {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-sm);
  flex: 1;
  position: relative;
}

.timeline-step::after {
  content: '';
  position: absolute;
  top: 8px;
  left: 50%;
  width: 100%;
  height: 2px;
  background: var(--color-cream-dark);
}

.timeline-step:last-child::after { display: none; }

.timeline-step--active::after {
  background: var(--color-amber);
}

.timeline-dot {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: var(--color-cream-dark);
  border: 3px solid var(--color-cream-dark);
  z-index: 1;
  position: relative;
}

.timeline-step--active .timeline-dot {
  background: var(--color-amber);
  border-color: var(--color-amber);
}

.timeline-info {
  text-align: center;
}

.timeline-status {
  display: block;
  font-size: var(--text-xs);
  font-weight: var(--weight-medium);
  color: var(--color-ink-muted);
}

.timeline-step--active .timeline-status {
  color: var(--color-amber);
}

.timeline-time {
  display: block;
  font-size: var(--text-2xs);
  color: var(--color-ink-muted);
}

/* Info */
.order-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--space-md);
  margin-bottom: var(--space-2xl);
}

.order-info-item {
  padding: var(--space-md);
  background: var(--color-cream);
  border-radius: var(--radius-sm);
}

.order-info-label {
  display: block;
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-2xs);
}

.order-info-value {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink);
}

.order-info-link {
  color: var(--color-amber);
  text-decoration: underline;
  text-underline-offset: 2px;
}

.order-actions {
  display: flex;
  gap: var(--space-md);
  flex-wrap: wrap;
  align-items: center;
  padding-top: var(--space-xl);
  border-top: 1px solid var(--color-cream-dark);
}

.refund-toast {
  font-size: var(--text-sm);
  color: var(--color-success);
  font-weight: var(--weight-medium);
  padding: var(--space-xs) var(--space-md);
  background: rgba(76, 175, 80, 0.1);
  border-radius: var(--radius-sm);
  animation: toast-in 0.3s var(--ease-out-expo);
}

@keyframes toast-in {
  from { opacity: 0; transform: translateY(-4px); }
  to   { opacity: 1; transform: translateY(0); }
}

/* Modals */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(61, 43, 31, 0.3);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: var(--space-xl);
}
.modal {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  padding: var(--space-2xl);
  max-width: 420px;
  width: 100%;
}

@media (max-width: 640px) {
  .order-info-grid { grid-template-columns: 1fr; }
}
</style>
