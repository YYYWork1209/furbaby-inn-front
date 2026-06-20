<template>
  <div class="page-container page-container--narrow">
    <!-- 返回 -->
    <router-link to="/merchant" class="back-link">
      <svg width="16" height="16" viewBox="0 0 16 16">
        <path d="M10 4l-4 4 4 4" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"/>
      </svg>
      返回商家后台
    </router-link>

    <h1 class="heading-xl" style="margin-bottom:var(--space-2xl)">店铺设置</h1>

    <LoadingSpinner v-if="shopLoading" text="加载店铺信息..." />

    <template v-else>
      <!-- 营业状态 -->
      <section class="settings-section">
        <h2 class="heading-md">营业状态</h2>
        <p class="body-sm" style="color:var(--color-ink-muted);margin-bottom:var(--space-md)">
          当前状态决定顾客是否可以下单预约
        </p>
        <div class="status-toggle">
          <button
            class="status-btn status-btn--open"
            :class="{ 'is-active': shopStatus === 'open' }"
            @click="toggleStatus('open')"
          >
            <span class="status-dot status-dot--open"></span>
            营业中
          </button>
          <button
            class="status-btn status-btn--closed"
            :class="{ 'is-active': shopStatus === 'closed' }"
            @click="toggleStatus('closed')"
          >
            <span class="status-dot status-dot--closed"></span>
            休息中
          </button>
        </div>
        <p class="body-xs" style="color:var(--color-success);margin-top:var(--space-sm)" v-if="statusSaved">
          ✅ 营业状态已更新
        </p>
      </section>

      <!-- 基本信息表单 -->
      <section class="settings-section">
        <h2 class="heading-md">基本信息</h2>

        <div class="settings-form">
          <FormInput v-model="form.name" label="店铺名称" placeholder="请输入店铺名称" :error="errors.name" />
          <FormInput v-model="form.phone" label="联系电话" type="tel" placeholder="请输入联系电话" :error="errors.phone" />
          <FormInput v-model="form.address" label="店铺地址" placeholder="请输入店铺地址" :error="errors.address" />
          <FormInput v-model="form.description" label="店铺描述" type="textarea" :rows="4" placeholder="介绍一下您的店铺..." />
          <FormInput v-model="form.tagsStr" label="标签（用逗号分隔）" placeholder="如：宠物寄养,狗狗乐园,猫咪专属" />
          <FormInput v-model="form.servicesStr" label="服务项目（用逗号分隔）" placeholder="如：日常喂养,遛狗服务,健康监测" />
          <FormInput v-model="form.notice" label="寄养须知" type="textarea" :rows="3" placeholder="入住须知..." />

          <div class="form-error" v-if="saveError">{{ saveError }}</div>
          <div class="form-success" v-if="saveSuccess">✅ 店铺信息已保存</div>

          <FormButton variant="primary" block size="lg" :loading="saving" @click="handleSave">
            保存设置
          </FormButton>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/stores/user'
import { updateMyShop, updateShopStatus } from '@/api/shop'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'
import LoadingSpinner from '@/components/common/LoadingSpinner.vue'

const userStore = useUserStore()

const shopLoading = ref(true)
const shopStatus = ref('open')
const statusSaved = ref(false)
const saving = ref(false)
const saveError = ref('')
const saveSuccess = ref(false)

const form = reactive({
  name: '',
  phone: '',
  address: '',
  description: '',
  tagsStr: '',
  servicesStr: '',
  notice: '',
})

const errors = reactive({
  name: '',
  phone: '',
  address: '',
})

function validate() {
  let valid = true
  errors.name = ''
  errors.phone = ''
  errors.address = ''
  if (!form.name.trim()) { errors.name = '请输入店铺名称'; valid = false }
  if (!form.phone.trim()) { errors.phone = '请输入联系电话'; valid = false }
  if (!form.address.trim()) { errors.address = '请输入店铺地址'; valid = false }
  return valid
}

async function toggleStatus(status) {
  if (status === shopStatus.value) return
  statusSaved.value = false
  try {
    await updateShopStatus(status)
    shopStatus.value = status
    if (userStore.shopInfo) {
      userStore.shopInfo.status = status
    }
    statusSaved.value = true
    setTimeout(() => { statusSaved.value = false }, 3000)
  } catch (e) {
    console.error('更新营业状态失败:', e)
  }
}

async function handleSave() {
  if (!validate()) return
  saving.value = true
  saveError.value = ''
  saveSuccess.value = false
  try {
    await updateMyShop({
      name: form.name,
      phone: form.phone,
      address: form.address,
      description: form.description,
      tags: form.tagsStr.split(',').map((t) => t.trim()).filter(Boolean),
      services: form.servicesStr.split(',').map((s) => s.trim()).filter(Boolean),
      notice: form.notice,
    })
    saveSuccess.value = true
    setTimeout(() => { saveSuccess.value = false }, 3000)
  } catch (e) {
    saveError.value = e.response?.data?.message || e.message || '保存失败'
  } finally {
    saving.value = false
  }
}

onMounted(() => {
  const shop = userStore.shopInfo
  if (shop) {
    form.name = shop.name || ''
    form.phone = shop.phone || ''
    form.address = shop.address || ''
    form.description = shop.description || ''
    form.tagsStr = (shop.tags || []).join('，')
    form.servicesStr = (shop.services || []).join('，')
    form.notice = shop.notice || ''
    shopStatus.value = shop.status || 'open'
  }
  shopLoading.value = false
})
</script>

<style scoped>
.back-link {
  display: inline-flex;
  align-items: center;
  gap: var(--space-xs);
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-xl);
  transition: color var(--duration-fast);
}

.back-link:hover {
  color: var(--color-ink);
}

/* ── 区块 ── */
.settings-section {
  background: var(--color-white);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  padding: var(--space-2xl);
  margin-bottom: var(--space-xl);
}

/* ── 营业状态切换 ── */
.status-toggle {
  display: flex;
  gap: var(--space-md);
}

.status-btn {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-sm);
  padding: var(--space-md);
  font-size: var(--text-base);
  font-weight: var(--weight-medium);
  border-radius: var(--radius-md);
  border: 2px solid var(--color-cream-deeper);
  background: var(--color-white);
  color: var(--color-ink-muted);
  cursor: pointer;
  transition: all var(--duration-normal);
}

.status-btn:hover {
  border-color: var(--color-amber);
}

.status-btn.is-active {
  border-color: var(--color-amber);
  background: var(--color-amber-glow);
  color: var(--color-ink);
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  display: inline-block;
}

.status-dot--open {
  background: var(--color-success);
}

.status-dot--closed {
  background: var(--color-ink-muted);
}

/* ── 表单 ── */
.settings-form {
  margin-top: var(--space-lg);
}

.form-error {
  text-align: center;
  color: var(--color-error);
  font-size: var(--text-sm);
  margin-bottom: var(--space-md);
  padding: var(--space-sm);
  background: rgba(212, 105, 90, 0.08);
  border-radius: var(--radius-sm);
}

.form-success {
  text-align: center;
  color: var(--color-success, #4caf50);
  font-size: var(--text-sm);
  margin-bottom: var(--space-md);
  padding: var(--space-sm);
  background: rgba(76, 175, 80, 0.08);
  border-radius: var(--radius-sm);
}

@media (max-width: 640px) {
  .status-toggle {
    flex-direction: column;
  }
}
</style>
