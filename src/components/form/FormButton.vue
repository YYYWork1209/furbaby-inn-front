<template>
  <button
    class="form-btn"
    :class="[
      `form-btn--${variant}`,
      `form-btn--${size}`,
      { 'form-btn--loading': loading, 'form-btn--block': block }
    ]"
    :disabled="disabled || loading"
    :type="nativeType"
  >
    <span v-if="loading" class="form-btn__spinner"></span>
    <slot />
  </button>
</template>

<script setup>
defineProps({
  variant: {
    type: String,
    default: 'primary',
    validator: v => ['primary', 'secondary', 'outline', 'danger', 'ghost'].includes(v),
  },
  size: {
    type: String,
    default: 'md',
    validator: v => ['sm', 'md', 'lg'].includes(v),
  },
  loading: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
  nativeType: { type: String, default: 'button' },
})
</script>

<style scoped>
.form-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  font-family: var(--font-body);
  font-weight: var(--weight-medium);
  border-radius: var(--radius-full);
  cursor: pointer;
  transition: all var(--duration-normal) var(--ease-out-expo);
  border: 2px solid transparent;
  white-space: nowrap;
  position: relative;
}

.form-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* Sizes */
.form-btn--sm  { padding: var(--space-xs) var(--space-lg); font-size: var(--text-sm); }
.form-btn--md  { padding: var(--space-sm) var(--space-xl); font-size: var(--text-base); }
.form-btn--lg  { padding: var(--space-md) var(--space-2xl); font-size: var(--text-lg); }

.form-btn--block { width: 100%; }

/* Variants */
.form-btn--primary {
  background: var(--color-amber);
  color: white;
  box-shadow: var(--shadow-button);
}
.form-btn--primary:hover:not(:disabled) {
  background: var(--color-amber-deep);
  transform: translateY(-1px);
  box-shadow: 0 6px 20px rgba(232, 137, 75, 0.4);
}

.form-btn--secondary {
  background: var(--color-sage-mist);
  color: var(--color-sage-deep);
}
.form-btn--secondary:hover:not(:disabled) {
  background: var(--color-sage-light);
}

.form-btn--outline {
  background: transparent;
  border-color: var(--color-cream-deeper);
  color: var(--color-ink);
}
.form-btn--outline:hover:not(:disabled) {
  border-color: var(--color-amber);
  color: var(--color-amber);
}

.form-btn--danger {
  background: var(--color-error);
  color: white;
}
.form-btn--danger:hover:not(:disabled) {
  opacity: 0.9;
}

.form-btn--ghost {
  background: transparent;
  color: var(--color-ink-muted);
}
.form-btn--ghost:hover:not(:disabled) {
  color: var(--color-ink);
  background: var(--color-cream-dark);
}

/* Loading spinner */
.form-btn__spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255,255,255,0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: btn-spin 0.6s linear infinite;
}

@keyframes btn-spin {
  to { transform: rotate(360deg); }
}
</style>
