<template>
  <div class="page-container page-container--narrow">
    <h1 class="heading-xl" style="text-align:center;margin-bottom:var(--space-xs)">确认支付</h1>
    <p class="body-sm" style="text-align:center;color:var(--color-ink-muted);margin-bottom:var(--space-2xl)">
      订单 {{ orderInfo?.orderNo || '' }}
    </p>

    <div class="payment-card">
      <!-- Amount -->
      <div class="payment-amount">
        <span class="body-sm" style="color:var(--color-ink-muted)">支付金额</span>
        <span class="payment-big-amount">¥{{ amount }}</span>
      </div>

      <!-- Method Selection -->
      <div class="payment-methods">
        <h3 class="body-sm" style="font-weight:var(--weight-bold);margin-bottom:var(--space-md)">选择支付方式</h3>
        <label class="pay-method" :class="{ 'pay-method--active': payMethod === 'wechat' }">
          <input type="radio" v-model="payMethod" value="wechat" class="pay-method__radio" />
          <span class="pay-method__icon">💚</span>
          <span class="pay-method__label">微信支付</span>
        </label>
        <label class="pay-method" :class="{ 'pay-method--active': payMethod === 'alipay' }">
          <input type="radio" v-model="payMethod" value="alipay" class="pay-method__radio" />
          <span class="pay-method__icon">💙</span>
          <span class="pay-method__label">支付宝</span>
        </label>
      </div>

      <!-- QR Code (simulated) -->
      <div v-if="paymentInfo?.qrCode" class="payment-qr">
        <div class="qr-box">
          <svg viewBox="0 0 200 200" width="200" height="200">
            <rect width="200" height="200" fill="var(--color-white)" rx="8"/>
            <!-- Simulated QR pattern -->
            <g fill="var(--color-ink)" opacity="0.15">
              <rect x="20" y="20" width="50" height="50" rx="4"/>
              <rect x="80" y="20" width="40" height="50" rx="4"/>
              <rect x="130" y="20" width="50" height="50" rx="4"/>
              <rect x="20" y="80" width="50" height="40" rx="4"/>
              <rect x="80" y="80" width="40" height="40" rx="4"/>
              <rect x="130" y="80" width="50" height="40" rx="4"/>
              <rect x="20" y="130" width="50" height="50" rx="4"/>
              <rect x="80" y="130" width="40" height="50" rx="4"/>
              <rect x="130" y="130" width="50" height="50" rx="4"/>
            </g>
            <circle cx="100" cy="100" r="24" fill="var(--color-amber)" opacity="0.12"/>
            <ellipse cx="100" cy="104" rx="10" ry="7" fill="var(--color-amber)" opacity="0.3"/>
            <circle cx="90" cy="95" r="4" fill="var(--color-amber)" opacity="0.3"/>
            <circle cx="100" cy="90" r="4" fill="var(--color-amber)" opacity="0.3"/>
            <circle cx="110" cy="95" r="4" fill="var(--color-amber)" opacity="0.3"/>
          </svg>
        </div>
        <p class="body-sm" style="color:var(--color-ink-muted);text-align:center">
          请使用{{ payMethod === 'wechat' ? '微信' : '支付宝' }}扫码支付
        </p>

        <!-- Simulate payment -->
        <FormButton variant="primary" block size="lg" :loading="paying" @click="simulatePay">
          模拟支付成功
        </FormButton>
        <p class="body-xs" style="text-align:center;margin-top:var(--space-sm)">
          （实际接入微信/支付宝 SDK）
        </p>
      </div>

      <!-- Before QR generated -->
      <div v-else>
        <FormButton variant="primary" block size="lg" :loading="generating" @click="generatePayment">
          生成支付订单
        </FormButton>
      </div>

      <div v-if="errorMsg" class="form-error" style="text-align:center;margin-top:var(--space-md)">{{ errorMsg }}</div>
    </div>

    <!-- Success overlay -->
    <div v-if="paid" class="success-overlay">
      <div class="success-card">
        <div class="success-check">✓</div>
        <h2 class="heading-xl">支付成功</h2>
        <p class="body-sm" style="color:var(--color-ink-muted);margin:var(--space-md) 0 var(--space-xl)">
          已支付 ¥{{ amount }}
        </p>
        <div style="display:flex;gap:var(--space-md);justify-content:center">
          <FormButton variant="outline" @click="router.push('/orders')">查看订单</FormButton>
          <FormButton variant="primary" @click="router.push('/')">返回首页</FormButton>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getOrderDetail } from '@/api/order'
import { createPayment } from '@/api/payment'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()

const orderInfo = ref(null)
const payMethod = ref('wechat')
const paymentInfo = ref(null)
const generating = ref(false)
const paying = ref(false)
const paid = ref(false)
const errorMsg = ref('')
const amount = ref(0)

async function generatePayment() {
  generating.value = true
  errorMsg.value = ''
  try {
    const res = await createPayment({
      orderId: Number(route.params.orderId),
      payMethod: payMethod.value,
    })
    paymentInfo.value = res
    amount.value = res.amount
  } catch (e) {
    errorMsg.value = e.message || '创建支付失败'
  } finally {
    generating.value = false
  }
}

async function simulatePay() {
  paying.value = true
  // 模拟支付 2 秒
  await new Promise(r => setTimeout(r, 1500))
  paying.value = false
  paid.value = true
}

onMounted(async () => {
  try {
    orderInfo.value = await getOrderDetail(Number(route.params.orderId))
    amount.value = orderInfo.value.amount
  } catch (e) {
    console.error('加载订单失败:', e)
  }
})
</script>

<style scoped>
.payment-card {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-2xl);
}

.payment-amount {
  text-align: center;
  padding-bottom: var(--space-xl);
  margin-bottom: var(--space-xl);
  border-bottom: 1px solid var(--color-cream-dark);
}

.payment-big-amount {
  display: block;
  font-family: var(--font-display);
  font-size: 3rem;
  font-weight: var(--weight-bold);
  color: var(--color-amber);
  margin-top: var(--space-sm);
}

.payment-methods {
  margin-bottom: var(--space-xl);
}

.pay-method {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-md);
  margin-bottom: var(--space-sm);
  cursor: pointer;
  transition: all var(--duration-normal);
}

.pay-method--active {
  border-color: var(--color-amber);
  background: var(--color-amber-glow);
}

.pay-method__radio { display: none; }
.pay-method__icon { font-size: 1.5rem; }
.pay-method__label {
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink);
}

.payment-qr {
  text-align: center;
}

.qr-box {
  display: inline-block;
  padding: var(--space-lg);
  background: var(--color-cream);
  border-radius: var(--radius-lg);
  margin-bottom: var(--space-lg);
}

.success-overlay {
  position: fixed;
  inset: 0;
  background: rgba(61, 43, 31, 0.5);
  backdrop-filter: blur(8px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  animation: fade-in 0.3s ease;
}

.success-card {
  background: var(--color-white);
  border-radius: var(--radius-xl);
  padding: var(--space-3xl);
  text-align: center;
  max-width: 400px;
  width: 100%;
  animation: scale-in 0.4s var(--ease-spring);
}

.success-check {
  width: 72px;
  height: 72px;
  border-radius: 50%;
  background: var(--color-success);
  color: white;
  font-size: 2rem;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto var(--space-lg);
}

@keyframes fade-in { from { opacity: 0; } to { opacity: 1; } }
@keyframes scale-in { from { opacity: 0; transform: scale(0.8); } to { opacity: 1; transform: scale(1); } }
</style>
