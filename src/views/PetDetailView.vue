<template>
  <div class="page-container page-container--narrow" v-if="pet">
    <router-link to="/pets" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
      返回列表
    </router-link>

    <div class="pet-detail-card">
      <div class="pet-detail__avatar">
        <img v-if="pet.avatar" :src="pet.avatar" :alt="pet.name" />
        <span v-else class="pet-avatar-lg">{{ speciesIcon }}</span>
      </div>

      <h1 class="display-md">{{ pet.name }}</h1>
      <p class="body-sm" style="color:var(--color-ink-muted)">{{ pet.breed }}</p>

      <div class="pet-stats">
        <div class="pet-stat"><span class="pet-stat__val">{{ pet.age }}岁</span><span class="pet-stat__lbl">年龄</span></div>
        <div class="pet-stat"><span class="pet-stat__val">{{ pet.weight }}kg</span><span class="pet-stat__lbl">体重</span></div>
        <div class="pet-stat"><span class="pet-stat__val">{{ pet.gender === 'male' ? '♂' : '♀' }}</span><span class="pet-stat__lbl">性别</span></div>
        <div class="pet-stat"><span class="pet-stat__val">{{ speciesName }}</span><span class="pet-stat__lbl">物种</span></div>
      </div>

      <!-- Vaccines -->
      <section class="pet-section" v-if="pet.vaccines?.length">
        <h3 class="heading-md">疫苗记录</h3>
        <div class="vaccine-list">
          <div v-for="v in pet.vaccines" :key="v.name" class="vaccine-item">
            <span class="vaccine-name">{{ v.name }}</span>
            <span class="vaccine-date">{{ v.date }}</span>
          </div>
        </div>
      </section>

      <!-- Health -->
      <section class="pet-section" v-if="pet.healthNotes">
        <h3 class="heading-md">健康备注</h3>
        <p class="body-sm" style="color:var(--color-ink-light)">{{ pet.healthNotes }}</p>
      </section>

      <!-- Actions -->
      <div class="pet-actions">
        <FormButton variant="outline" @click="deleteConfirm = true">删除档案</FormButton>
      </div>
    </div>

    <!-- Delete Confirm -->
    <div v-if="deleteConfirm" class="modal-overlay" @click.self="deleteConfirm = false">
      <div class="modal">
        <h3 class="heading-md">确认删除</h3>
        <p class="body-sm" style="color:var(--color-ink-muted);margin-bottom:var(--space-lg)">
          删除后将无法恢复 {{ pet.name }} 的档案信息，确定要继续吗？
        </p>
        <div style="display:flex;gap:var(--space-md);justify-content:flex-end">
          <FormButton variant="ghost" @click="deleteConfirm = false">取消</FormButton>
          <FormButton variant="danger" :loading="deleting" @click="handleDelete">确认删除</FormButton>
        </div>
      </div>
    </div>
  </div>

  <LoadingSpinner v-else fullscreen text="加载宠物信息..." />
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getPetDetail, deletePet } from '@/api/pet'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const router = useRouter()

const pet = ref(null)
const deleteConfirm = ref(false)
const deleting = ref(false)

const speciesIcon = computed(() => {
  const map = { dog: '🐕', cat: '🐈', rabbit: '🐰', hamster: '🐹', bird: '🐦' }
  return map[pet.value?.species] || '🐾'
})

const speciesName = computed(() => {
  const map = { dog: '狗狗', cat: '猫咪', rabbit: '兔子', hamster: '仓鼠', bird: '鸟类' }
  return map[pet.value?.species] || pet.value?.species
})

async function handleDelete() {
  deleting.value = true
  try {
    await deletePet(pet.value.id)
    router.push('/pets')
  } catch (e) {
    console.error('删除失败:', e)
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  try {
    pet.value = await getPetDetail(Number(route.params.id))
  } catch (e) {
    console.error('加载宠物详情失败:', e)
  }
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

.pet-detail-card {
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-card);
  padding: var(--space-3xl);
  text-align: center;
}

.pet-detail__avatar {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  background: var(--color-amber-glow);
  margin: 0 auto var(--space-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}
.pet-detail__avatar img {
  width: 100%; height: 100%; object-fit: cover;
}
.pet-avatar-lg { font-size: 3rem; }

.pet-stats {
  display: flex;
  justify-content: center;
  gap: var(--space-2xl);
  margin: var(--space-xl) 0;
  padding: var(--space-lg);
  background: var(--color-cream);
  border-radius: var(--radius-md);
}
.pet-stat {
  display: flex;
  flex-direction: column;
  gap: var(--space-2xs);
}
.pet-stat__val {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
}
.pet-stat__lbl {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

.pet-section {
  text-align: left;
  margin-top: var(--space-xl);
  padding-top: var(--space-xl);
  border-top: 1px solid var(--color-cream-dark);
}

.vaccine-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-sm);
  margin-top: var(--space-md);
}
.vaccine-item {
  display: flex;
  justify-content: space-between;
  font-size: var(--text-sm);
}
.vaccine-name { color: var(--color-ink); }
.vaccine-date { color: var(--color-ink-muted); }

.pet-actions {
  margin-top: var(--space-2xl);
  padding-top: var(--space-xl);
  border-top: 1px solid var(--color-cream-dark);
}

/* Modal */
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
  max-width: 400px;
  width: 100%;
}
</style>
