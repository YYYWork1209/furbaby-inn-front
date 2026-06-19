<template>
  <div class="photo-grid" v-if="photos.length">
    <div
      v-for="(photo, index) in photos"
      :key="photo.photoId || index"
      class="photo-grid__item"
      @click="$emit('preview', photo, index)"
    >
      <img :src="photo.url" :alt="photo.description || '寄养照片'" loading="lazy" />
      <div class="photo-grid__overlay">
        <span class="photo-grid__time">{{ formatDate(photo.uploadTime) }}</span>
      </div>
    </div>
  </div>

  <div v-else class="photo-grid__empty">
    <div class="empty-state">
      <div class="empty-state__icon">📸</div>
      <p class="empty-state__text">还没有照片哦，寄养期间商家会更新照片</p>
    </div>
  </div>
</template>

<script setup>
defineProps({
  photos: {
    type: Array,
    default: () => [],
  },
})

defineEmits(['preview'])

function formatDate(dateStr) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}
</script>

<style scoped>
.photo-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--space-sm);
}

.photo-grid__item {
  position: relative;
  border-radius: var(--radius-md);
  overflow: hidden;
  aspect-ratio: 1;
  cursor: pointer;
}

.photo-grid__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform var(--duration-slow) var(--ease-out-expo);
}

.photo-grid__item:hover img {
  transform: scale(1.05);
}

.photo-grid__overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: var(--space-md);
  background: linear-gradient(transparent, rgba(0,0,0,0.5));
  opacity: 0;
  transition: opacity var(--duration-normal);
}

.photo-grid__item:hover .photo-grid__overlay {
  opacity: 1;
}

.photo-grid__time {
  font-size: var(--text-xs);
  color: white;
}

.photo-grid__empty {
  padding: var(--space-3xl) 0;
}
</style>
