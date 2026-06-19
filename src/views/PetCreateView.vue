<template>
  <div class="page-container page-container--narrow">
    <router-link to="/pets" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>
      返回列表
    </router-link>

    <h1 class="heading-xl" style="margin-bottom:var(--space-2xl)">添加宠物档案</h1>

    <form class="pet-form" @submit.prevent="handleSubmit">
      <FormInput v-model="form.name" label="宠物名字 *" placeholder="给毛孩子取个名字" :error="errors.name" />
      <FormInput v-model="form.breed" label="品种 *" placeholder="例如：金毛、英短、布偶..." :error="errors.breed" />

      <div class="form-group">
        <label class="form-label">物种 *</label>
        <select v-model="form.species" class="form-select">
          <option value="">请选择</option>
          <option value="dog">🐕 狗狗</option>
          <option value="cat">🐈 猫咪</option>
          <option value="rabbit">🐰 兔子</option>
          <option value="hamster">🐹 仓鼠</option>
          <option value="bird">🐦 鸟类</option>
          <option value="other">其他</option>
        </select>
        <div v-if="errors.species" class="form-error">{{ errors.species }}</div>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:var(--space-lg)">
        <div class="form-group">
          <label class="form-label">性别 *</label>
          <div class="gender-toggle">
            <button type="button" class="gender-btn" :class="{ active: form.gender === 'male' }" @click="form.gender = 'male'">♂ 男孩</button>
            <button type="button" class="gender-btn" :class="{ active: form.gender === 'female' }" @click="form.gender = 'female'">♀ 女孩</button>
          </div>
        </div>
        <FormInput v-model="form.age" label="年龄（岁）*" type="number" placeholder="0.5" :error="errors.age" />
      </div>

      <FormInput v-model="form.weight" label="体重（kg）*" type="number" placeholder="5.0" :error="errors.weight" />
      <FormInput v-model="form.healthNotes" label="健康备注" type="textarea" placeholder="过敏史、特殊饮食习惯、用药情况等..." />

      <div class="form-error" v-if="submitError" style="text-align:center;margin-bottom:var(--space-md)">{{ submitError }}</div>

      <FormButton variant="primary" block size="lg" nativeType="submit" :loading="loading">
        创建档案
      </FormButton>
    </form>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { createPet } from '@/api/pet'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'

const router = useRouter()

const form = reactive({
  name: '',
  species: '',
  breed: '',
  gender: 'male',
  age: '',
  weight: '',
  healthNotes: '',
})

const errors = reactive({
  name: '', species: '', breed: '', age: '', weight: '',
})

const loading = ref(false)
const submitError = ref('')

function validate() {
  let valid = true
  errors.name = errors.species = errors.breed = errors.age = errors.weight = ''
  if (!form.name.trim()) { errors.name = '请输入宠物名字'; valid = false }
  if (!form.species) { errors.species = '请选择物种'; valid = false }
  if (!form.breed.trim()) { errors.breed = '请输入品种'; valid = false }
  if (!form.age || Number(form.age) <= 0) { errors.age = '请输入有效年龄'; valid = false }
  if (!form.weight || Number(form.weight) <= 0) { errors.weight = '请输入有效体重'; valid = false }
  return valid
}

async function handleSubmit() {
  if (!validate()) return
  loading.value = true
  submitError.value = ''
  try {
    await createPet({
      name: form.name,
      species: form.species,
      breed: form.breed,
      gender: form.gender,
      age: Number(form.age),
      weight: Number(form.weight),
      healthNotes: form.healthNotes || undefined,
    })
    router.push('/pets')
  } catch (e) {
    submitError.value = e.message || '创建失败'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-lg);
  transition: color var(--duration-fast);
}
.back-link:hover { color: var(--color-ink); }

.pet-form {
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
  transition: border-color var(--duration-normal);
}
.form-select:focus {
  border-color: var(--color-amber);
}

.gender-toggle {
  display: flex;
  gap: var(--space-sm);
}
.gender-btn {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  border: 2px solid var(--color-cream-deeper);
  border-radius: var(--radius-md);
  background: transparent;
  color: var(--color-ink-muted);
  transition: all var(--duration-normal);
  cursor: pointer;
}
.gender-btn.active {
  border-color: var(--color-amber);
  background: var(--color-amber-glow);
  color: var(--color-amber-deep);
}
</style>
