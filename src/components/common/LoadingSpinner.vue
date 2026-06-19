<template>
  <div class="spinner-wrapper" :class="{ 'spinner-wrapper--full': fullscreen }">
    <div class="spinner">
      <svg width="48" height="48" viewBox="0 0 48 48">
        <circle cx="24" cy="24" r="20" fill="none" stroke="var(--color-cream-dark)" stroke-width="3"/>
        <circle
          cx="24" cy="24" r="20"
          fill="none"
          stroke="var(--color-amber)"
          stroke-width="3"
          stroke-linecap="round"
          stroke-dasharray="31.4 94.2"
        />
      </svg>
    </div>
    <p v-if="text" class="spinner__text">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: { type: String, default: '' },
  fullscreen: { type: Boolean, default: false },
})
</script>

<style scoped>
.spinner-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--space-2xl);
  gap: var(--space-md);
}

.spinner-wrapper--full {
  min-height: calc(100vh - var(--header-height));
}

.spinner {
  animation: spin 1.2s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.spinner__text {
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
}
</style>
