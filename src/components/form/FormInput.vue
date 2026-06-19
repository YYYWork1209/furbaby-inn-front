<template>
  <div class="form-group">
    <label v-if="label" :for="inputId" class="form-label">{{ label }}</label>
    <div class="input-wrapper" :class="{ 'input-wrapper--focused': focused, 'input-wrapper--error': error }">
      <textarea
        v-if="type === 'textarea'"
        :id="inputId"
        :value="modelValue"
        :placeholder="placeholder"
        :rows="rows"
        :disabled="disabled"
        class="input-field input-field--textarea"
        @input="$emit('update:modelValue', $event.target.value)"
        @focus="focused = true"
        @blur="focused = false"
      ></textarea>
      <input
        v-else
        :id="inputId"
        :type="type"
        :value="modelValue"
        :placeholder="placeholder"
        :disabled="disabled"
        class="input-field"
        @input="$emit('update:modelValue', $event.target.value)"
        @focus="focused = true"
        @blur="focused = false"
      />
    </div>
    <p v-if="error" class="form-error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  label: { type: String, default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  error: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  rows: { type: Number, default: 3 },
})

defineEmits(['update:modelValue'])

const focused = ref(false)
const inputId = computed(() => `input-${Math.random().toString(36).slice(2, 8)}`)
</script>

<style scoped>
.form-group {
  margin-bottom: var(--space-lg);
}

.form-label {
  display: block;
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink);
  margin-bottom: var(--space-xs);
}

.input-wrapper {
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-md);
  overflow: hidden;
  transition: all var(--duration-normal);
  background: var(--color-white);
}

.input-wrapper--focused {
  border-color: var(--color-amber);
  box-shadow: 0 0 0 4px var(--color-amber-glow);
}

.input-wrapper--error {
  border-color: var(--color-error);
}

.input-wrapper--error.input-wrapper--focused {
  box-shadow: 0 0 0 4px rgba(212, 105, 90, 0.15);
}

.input-field {
  width: 100%;
  padding: var(--space-sm) var(--space-md);
  font-size: var(--text-base);
  border: none;
  outline: none;
  background: transparent;
  color: var(--color-ink);
}

.input-field::placeholder {
  color: var(--color-cream-deeper);
}

.input-field--textarea {
  resize: vertical;
  min-height: 80px;
}

.form-error {
  font-size: var(--text-xs);
  color: var(--color-error);
  margin-top: var(--space-2xs);
}
</style>
