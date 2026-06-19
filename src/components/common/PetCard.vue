<template>
  <div class="pet-card" @click="$emit('click')">
    <div class="pet-card__avatar">
      <img v-if="pet.avatar" :src="pet.avatar" :alt="pet.name" />
      <div v-else class="pet-avatar-placeholder">
        <span>{{ speciesIcon }}</span>
      </div>
    </div>

    <div class="pet-card__info">
      <h4 class="pet-card__name">{{ pet.name }}</h4>
      <p class="pet-card__breed">{{ pet.breed }}</p>
      <div class="pet-card__meta">
        <span class="pet-meta-item">{{ pet.age }}岁</span>
        <span class="pet-meta-divider">·</span>
        <span class="pet-meta-item">{{ pet.weight }}kg</span>
        <span class="pet-meta-divider">·</span>
        <span class="pet-meta-item">{{ pet.gender === 'male' ? '♂' : '♀' }}</span>
      </div>
    </div>

    <div class="pet-card__arrow">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M6 4l4 4-4 4" stroke="var(--color-ink-muted)" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  pet: { type: Object, required: true },
})

defineEmits(['click'])

const speciesIcon = computed(() => {
  const map = { dog: '🐕', cat: '🐈', rabbit: '🐰', hamster: '🐹', bird: '🐦' }
  return map[props.pet.species] || '🐾'
})
</script>

<style scoped>
.pet-card {
  display: flex;
  align-items: center;
  gap: var(--space-md);
  padding: var(--space-md) var(--space-lg);
  background: var(--color-white);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-soft);
  cursor: pointer;
  transition: all var(--duration-normal);
}

.pet-card:hover {
  box-shadow: var(--shadow-card);
  transform: translateX(4px);
}

.pet-card__avatar {
  width: 56px;
  height: 56px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-amber-glow);
  flex-shrink: 0;
}

.pet-card__avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.pet-avatar-placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
}

.pet-card__info {
  flex: 1;
  min-width: 0;
}

.pet-card__name {
  font-family: var(--font-display);
  font-size: var(--text-base);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  margin-bottom: 2px;
}

.pet-card__breed {
  font-size: var(--text-sm);
  color: var(--color-ink-light);
  margin-bottom: 4px;
}

.pet-card__meta {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

.pet-meta-divider {
  opacity: 0.4;
}

.pet-card__arrow {
  flex-shrink: 0;
  opacity: 0;
  transform: translateX(-8px);
  transition: all var(--duration-normal);
}

.pet-card:hover .pet-card__arrow {
  opacity: 1;
  transform: translateX(0);
}
</style>
