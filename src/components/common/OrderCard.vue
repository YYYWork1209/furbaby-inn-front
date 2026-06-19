<template>
  <div class="order-card" @click="$emit('click')">
    <div class="order-card__header">
      <div class="order-card__shop">
        <span class="order-shop-name">{{ order.shopName }}</span>
        <span class="order-no">No. {{ order.orderNo }}</span>
      </div>
      <span class="status-tag" :class="`status-tag--${order.status}`">
        {{ statusLabel }}
      </span>
    </div>

    <div class="order-card__body">
      <div class="order-card__pet">
        <span class="order-label">寄养宠物</span>
        <span class="order-value">{{ order.petName }}</span>
      </div>
      <div class="order-card__date">
        <span class="order-label">寄养时间</span>
        <span class="order-value">
          {{ order.startDate }} ~ {{ order.endDate }}
          <span class="order-days">(共{{ days }}天)</span>
        </span>
      </div>
    </div>

    <div class="order-card__footer">
      <span class="order-amount">¥{{ order.amount }}</span>
      <span class="order-time">{{ order.createTime }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  order: { type: Object, required: true },
})

defineEmits(['click'])

const statusLabel = computed(() => {
  const map = {
    pending: '待支付',
    paid: '已支付',
    boarding: '寄养中',
    completed: '已完成',
    cancelled: '已取消',
    refunding: '退款中',
    refunded: '已退款',
  }
  return map[props.order.status] || props.order.status
})

const days = computed(() => {
  if (!props.order.startDate || !props.order.endDate) return 0
  const s = new Date(props.order.startDate)
  const e = new Date(props.order.endDate)
  return Math.max(1, Math.ceil((e - s) / (1000 * 60 * 60 * 24)))
})
</script>

<style scoped>
.order-card {
  background: var(--color-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  padding: var(--space-lg);
  cursor: pointer;
  transition: all var(--duration-normal);
}

.order-card:hover {
  box-shadow: var(--shadow-card);
  transform: translateY(-2px);
}

.order-card__header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-md);
  padding-bottom: var(--space-md);
  border-bottom: 1px solid var(--color-cream-dark);
}

.order-shop-name {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  display: block;
}

.order-no {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

.order-card__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
}

.order-label {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
  display: inline-block;
  width: 64px;
}

.order-value {
  font-size: var(--text-sm);
  color: var(--color-ink);
}

.order-days {
  color: var(--color-ink-muted);
  font-size: var(--text-xs);
}

.order-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: var(--space-md);
  padding-top: var(--space-md);
  border-top: 1px solid var(--color-cream-dark);
}

.order-amount {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-amber);
}

.order-time {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}
</style>
