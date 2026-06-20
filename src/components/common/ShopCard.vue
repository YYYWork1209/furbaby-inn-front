<template>
  <router-link :to="`/shops/${shop.id}`" class="shop-card">
    <div class="shop-card__image">
      <img v-if="shop.avatar" :src="shop.avatar" :alt="shop.name" />
      <div v-else class="shop-card__placeholder">
        <svg viewBox="0 0 48 48" width="48" height="48">
          <circle cx="24" cy="24" r="20" fill="var(--color-amber)" opacity="0.15"/>
          <ellipse cx="24" cy="28" rx="8" ry="6" fill="var(--color-amber)" opacity="0.5"/>
          <circle cx="16" cy="19" r="3" fill="var(--color-amber)" opacity="0.5"/>
          <circle cx="24" cy="16" r="3" fill="var(--color-amber)" opacity="0.5"/>
          <circle cx="32" cy="19" r="3" fill="var(--color-amber)" opacity="0.5"/>
        </svg>
      </div>
      <div v-if="shop.status === 'closed'" class="shop-card__closed-overlay">
        <span>已打烊</span>
      </div>
    </div>

    <div class="shop-card__body">
      <div class="shop-card__header">
        <h3 class="shop-card__name">{{ shop.name }}</h3>
        <div class="shop-card__rating">
          <svg width="14" height="14" viewBox="0 0 14 14">
            <path d="M7 1l1.8 3.6 4 .6-2.9 2.8.7 4L7 10.2 3.4 12l.7-4-2.9-2.8 4-.6L7 1z"
                  fill="var(--color-amber)" />
          </svg>
          <span>{{ shop.rating?.toFixed(1) || '5.0' }}</span>
        </div>
      </div>

      <div class="shop-card__tags" v-if="shop.tags?.length">
        <span v-for="tag in shop.tags.slice(0, 3)" :key="tag" class="shop-card__tag">{{ tag }}</span>
      </div>

      <div class="shop-card__footer">
        <div class="shop-card__price">
          <span class="price-value">{{ shop.price }}</span>
          <span class="price-unit">/天起</span>
        </div>
        <div class="shop-card__distance" v-if="shop.distance != null">
          <svg width="12" height="12" viewBox="0 0 12 12">
            <path d="M6 1C3.8 1 2 2.8 2 5c0 3 4 6 4 6s4-3 4-6c0-2.2-1.8-4-4-4zm0 5.5A1.5 1.5 0 1 1 6 3.5 1.5 1.5 0 0 1 6 6.5z"
                  fill="var(--color-ink-muted)"/>
          </svg>
          <span>{{ shop.distance }}km</span>
        </div>
      </div>
    </div>
  </router-link>
</template>

<script setup>
defineProps({
  shop: {
    type: Object,
    required: true,
  },
})
</script>

<style scoped>
.shop-card {
  display: block;
  background: var(--color-white);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition: all var(--duration-normal) var(--ease-out-expo);
  cursor: pointer;
}

.shop-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-raised);
}

.shop-card__image {
  height: 180px;
  background: var(--color-cream-dark);
  overflow: hidden;
  position: relative;
}

.shop-card__image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.shop-card:hover .shop-card__image img {
  transform: scale(1.05);
}

.shop-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.shop-card__closed-overlay {
  position: absolute;
  inset: 0;
  background: rgba(61, 43, 31, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(2px);
}

.shop-card__closed-overlay span {
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
  color: var(--color-white);
  letter-spacing: 0.15em;
}

.shop-card__body {
  padding: var(--space-md) var(--space-lg) var(--space-lg);
}

.shop-card__header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-sm);
}

.shop-card__name {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
}

.shop-card__rating {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-sm);
  color: var(--color-amber);
  font-weight: var(--weight-medium);
  white-space: nowrap;
}

.shop-card__tags {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2xs);
  margin-bottom: var(--space-md);
}

.shop-card__tag {
  font-size: var(--text-2xs);
  padding: 2px 8px;
  background: var(--color-sage-mist);
  color: var(--color-sage-deep);
  border-radius: var(--radius-full);
}

.shop-card__footer {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
}

.price-value {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-amber);
}

.price-unit {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
  margin-left: 2px;
}

.shop-card__distance {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}
</style>
