<template>
  <div class="page-container">
    <router-link to="/orders" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16"><path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>
      返回订单列表
    </router-link>

    <h1 class="heading-xl" style="margin-bottom:var(--space-xs)">寄养照片</h1>
    <p class="body-sm" style="color:var(--color-ink-muted);margin-bottom:var(--space-2xl)">
      记录毛孩子的寄养时光
    </p>

    <LoadingSpinner v-if="loading" text="加载照片..." />
    <PhotoGrid
      v-else
      :photos="photos"
      @preview="previewPhoto"
    />

    <!-- Preview Modal -->
    <div v-if="previewing" class="preview-overlay" @click="previewing = null">
      <button class="preview-close" @click="previewing = null">✕</button>
      <img :src="previewing.url" alt="" class="preview-image" @click.stop />
      <p class="preview-time" v-if="previewing.uploadTime">{{ formatDate(previewing.uploadTime) }}</p>
    </div>

    <!-- Upload (for shop role) -->
    <div v-if="userStore.isShop" class="upload-section">
      <h3 class="heading-md" style="margin-bottom:var(--space-md)">上传照片</h3>
      <div class="upload-area" @click="triggerUpload">
        <svg width="32" height="32" viewBox="0 0 32 32">
          <circle cx="16" cy="16" r="14" fill="none" stroke="var(--color-ink-muted)" stroke-width="1.5" stroke-dasharray="4 4"/>
          <path d="M16 10v12M10 16h12" stroke="var(--color-ink-muted)" stroke-width="1.5" stroke-linecap="round"/>
        </svg>
        <span class="body-sm" style="color:var(--color-ink-muted)">点击上传（实际接入 COS/OSS）</span>
        <input type="file" ref="fileInput" accept="image/*" multiple style="display:none" @change="onFileSelect" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { getBoardingPhotos } from '@/api/review'
import PhotoGrid from '@/components/common/PhotoGrid.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const route = useRoute()
const userStore = useUserStore()

const photos = ref([])
const loading = ref(true)
const previewing = ref(null)
const fileInput = ref(null)

function formatDate(dateStr) {
  if (!dateStr) return ''
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric', month: 'long', day: 'numeric',
  })
}

function previewPhoto(photo) {
  previewing.value = photo
}

function triggerUpload() {
  fileInput.value?.click()
}

function onFileSelect(e) {
  // 实际接入 COS/OSS 上传，这里仅作占位
  console.log('选中文件:', e.target.files)
  alert('文件上传功能需接入 COS/OSS，当前仅为演示')
}

onMounted(async () => {
  try {
    photos.value = await getBoardingPhotos(Number(route.params.orderId))
  } catch (e) {
    console.error('加载照片失败:', e)
  } finally {
    loading.value = false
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

/* Preview */
.preview-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  z-index: 3000;
  padding: var(--space-xl);
}

.preview-close {
  position: absolute;
  top: var(--space-xl);
  right: var(--space-xl);
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: rgba(255,255,255,0.15);
  color: white;
  font-size: var(--text-xl);
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--duration-fast);
  cursor: pointer;
}
.preview-close:hover { background: rgba(255,255,255,0.25); }

.preview-image {
  max-width: 90vw;
  max-height: 80vh;
  border-radius: var(--radius-md);
  object-fit: contain;
}

.preview-time {
  color: rgba(255,255,255,0.6);
  font-size: var(--text-sm);
  margin-top: var(--space-lg);
}

/* Upload */
.upload-section {
  margin-top: var(--space-3xl);
  padding-top: var(--space-2xl);
  border-top: 1px solid var(--color-cream-dark);
}

.upload-area {
  padding: var(--space-3xl);
  border: 2px dashed var(--color-cream-deeper);
  border-radius: var(--radius-lg);
  text-align: center;
  cursor: pointer;
  transition: all var(--duration-normal);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-md);
}
.upload-area:hover {
  border-color: var(--color-amber);
  background: var(--color-amber-glow);
}
</style>
