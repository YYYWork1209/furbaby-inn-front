<template>
  <div class="star-rating" :class="{ 'star-rating--interactive': interactive }">
    <button
      v-for="i in 5"
      :key="i"
      :type="interactive ? 'button' : undefined"
      class="star"
      :class="{ 'star--filled': i <= displayValue, 'star--clickable': interactive }"
      @click="interactive && setValue(i)"
      @mouseenter="interactive && (hoverValue = i)"
      @mouseleave="interactive && (hoverValue = 0)"
    >
      <svg width="20" height="20" viewBox="0 0 20 20">
        <path d="M10 1l2.4 4.8 5.3.8-3.85 3.7.9 5.2L10 13.3l-4.75 2.5.9-5.2L2.3 6.6l5.3-.8L10 1z"
              :fill="i <= displayValue ? 'var(--color-amber)' : 'var(--color-cream-deeper)'"
              :stroke="i <= displayValue ? 'var(--color-amber)' : 'var(--color-cream-deeper)'"
              stroke-width="0.5" />
      </svg>
    </button>
    <span v-if="showValue && value > 0" class="star-rating__value">{{ value.toFixed(1) }}</span>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  interactive: { type: Boolean, default: false },
  showValue: { type: Boolean, default: false },
  value: { type: Number, default: 0 },
})

const emit = defineEmits(['update:modelValue'])

const hoverValue = ref(0)

const displayValue = computed(() => {
  if (props.interactive) return hoverValue.value || props.modelValue
  return props.value || props.modelValue
})

function setValue(v) {
  if (props.interactive) {
    emit('update:modelValue', v)
  }
}
</script>

<style scoped>
.star-rating {
  display: inline-flex;
  align-items: center;
  gap: 2px;
}

.star-rating--interactive {
  gap: 4px;
}

.star {
  padding: 2px;
  line-height: 0;
}

.star--clickable {
  cursor: pointer;
  transition: transform var(--duration-fast);
}

.star--clickable:hover {
  transform: scale(1.2);
}

.star svg {
  transition: fill var(--duration-fast);
}

.star-rating__value {
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-amber);
  margin-left: var(--space-xs);
}
</style>
