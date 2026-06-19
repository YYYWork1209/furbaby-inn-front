<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h1 class="heading-xl">我的宠物</h1>
        <p class="body-sm" style="color:var(--color-ink-muted)">管理你的毛孩子档案</p>
      </div>
      <router-link to="/pets/create" class="btn btn--primary btn--sm">
        + 添加宠物
      </router-link>
    </div>

    <LoadingSpinner v-if="loading" text="加载宠物档案..." />
    <div v-else-if="pets.length" class="pet-list stagger-in">
      <PetCard
        v-for="pet in pets"
        :key="pet.id"
        :pet="pet"
        @click="router.push(`/pets/${pet.id}`)"
      />
    </div>
    <div v-else class="empty-state">
      <div class="empty-state__icon">🐾</div>
      <p class="empty-state__text">还没有宠物档案</p>
      <router-link to="/pets/create" class="btn btn--primary" style="margin-top:var(--space-lg)">
        添加第一只宠物
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getPetList } from '@/api/pet'
import PetCard from '@/components/common/PetCard.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const router = useRouter()
const pets = ref([])
const loading = ref(true)

onMounted(async () => {
  try {
    pets.value = await getPetList()
  } catch (e) {
    console.error('加载宠物列表失败:', e)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: var(--space-2xl);
}

.pet-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
  max-width: 640px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-weight: var(--weight-medium);
  border-radius: var(--radius-full);
  transition: all var(--duration-normal);
  cursor: pointer;
}

.btn--primary {
  background: var(--color-amber);
  color: white;
  box-shadow: var(--shadow-button);
  padding: var(--space-sm) var(--space-xl);
  font-size: var(--text-sm);
  text-decoration: none;
}

.btn--primary:hover {
  background: var(--color-amber-deep);
}
</style>
