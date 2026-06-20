<template>
  <div class="auth-page">
    <div class="auth-card">
      <div class="auth-decoration">
        <svg viewBox="0 0 80 80" width="80" height="80">
          <ellipse cx="40" cy="48" rx="14" ry="11" fill="var(--color-amber)" opacity="0.15"/>
          <circle cx="27" cy="32" r="6" fill="var(--color-amber)" opacity="0.15"/>
          <circle cx="40" cy="27" r="6" fill="var(--color-amber)" opacity="0.15"/>
          <circle cx="53" cy="32" r="6" fill="var(--color-amber)" opacity="0.15"/>
        </svg>
      </div>

      <h1 class="auth-title">创建账号</h1>
      <p class="auth-subtitle">加入毛孩驿站，给毛孩子最好的照顾</p>

      <!-- Role Tabs -->
      <div class="role-tabs">
        <button
          class="role-tab"
          :class="{ 'role-tab--active': role === 'owner' }"
          @click="role = 'owner'"
        >
          🐱 我是宠物主
        </button>
        <button
          class="role-tab"
          :class="{ 'role-tab--active': role === 'shop' }"
          @click="role = 'shop'"
        >
          🏠 我是商家
        </button>
      </div>

      <form class="auth-form" @submit.prevent="handleRegister">
        <FormInput
          v-model="nickname"
          label="昵称"
          placeholder="给自己取个名字吧"
          :error="errors.nickname"
        />
        <FormInput
          v-model="phone"
          label="手机号"
          type="tel"
          placeholder="请输入手机号"
          :error="errors.phone"
        />
        <FormInput
          v-model="password"
          label="密码"
          type="password"
          placeholder="请设置密码（6-20位）"
          :error="errors.password"
        />
        <FormInput
          v-model="confirmPassword"
          label="确认密码"
          type="password"
          placeholder="请再次输入密码"
          :error="errors.confirmPassword"
        />

        <div class="auth-error" v-if="registerError">{{ registerError }}</div>
        <div class="auth-success" v-if="registerSuccess">
          🎉 注册成功！即将前往登录页面...
        </div>

        <FormButton
          variant="primary"
          block
          size="lg"
          nativeType="submit"
          :loading="loading"
        >
          注册
        </FormButton>
      </form>

      <div class="auth-footer">
        <span>已有账号？</span>
        <router-link to="/login" class="auth-link">立即登录</router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'

const router = useRouter()
const userStore = useUserStore()

const role = ref('owner')
const nickname = ref('')
const phone = ref('')
const password = ref('')
const confirmPassword = ref('')
const loading = ref(false)
const registerError = ref('')
const registerSuccess = ref(false)
const errors = reactive({
  nickname: '',
  phone: '',
  password: '',
  confirmPassword: '',
})

function validate() {
  let valid = true
  errors.nickname = ''
  errors.phone = ''
  errors.password = ''
  errors.confirmPassword = ''

  if (!nickname.value.trim()) {
    errors.nickname = '请输入昵称'
    valid = false
  }
  if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    errors.phone = '手机号格式不正确'
    valid = false
  }
  if (password.value.length < 6) {
    errors.password = '密码至少6位'
    valid = false
  }
  if (password.value !== confirmPassword.value) {
    errors.confirmPassword = '两次密码输入不一致'
    valid = false
  }
  return valid
}

async function handleRegister() {
  if (!validate()) return

  loading.value = true
  registerError.value = ''

  try {
    await userStore.register({
      phone: phone.value,
      password: password.value,
      nickname: nickname.value,
      role: role.value,
    })
    // 注册成功：记录角色（兜底后端不返回 role 的问题）→ 显示提示 → 清除表单 → 延迟跳转
    localStorage.setItem('furBaby_lastRole', role.value)
    registerSuccess.value = true
    nickname.value = ''
    phone.value = ''
    password.value = ''
    confirmPassword.value = ''
    setTimeout(() => {
      router.push({ name: 'Login', query: { registered: '1' } })
    }, 1500)
  } catch (e) {
    registerError.value = e.response?.data?.message || e.message || '注册失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-page {
  min-height: calc(100vh - var(--header-height));
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-xl);
  background:
    radial-gradient(ellipse at 30% 20%, rgba(232, 137, 75, 0.05) 0%, transparent 50%),
    radial-gradient(ellipse at 70% 80%, rgba(139, 168, 136, 0.05) 0%, transparent 50%),
    var(--color-cream);
}

.auth-card {
  width: 100%;
  max-width: 420px;
  background: var(--color-white);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-raised);
  padding: var(--space-3xl) var(--space-2xl);
  border: 1px solid var(--color-cream-dark);
}

.auth-decoration {
  text-align: center;
  margin-bottom: var(--space-lg);
}

.auth-title {
  font-family: var(--font-display);
  font-size: var(--text-2xl);
  font-weight: var(--weight-bold);
  color: var(--color-ink);
  text-align: center;
  margin-bottom: var(--space-xs);
}

.auth-subtitle {
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  text-align: center;
  margin-bottom: var(--space-xl);
}

/* Role tabs */
.role-tabs {
  display: flex;
  gap: var(--space-sm);
  margin-bottom: var(--space-xl);
  background: var(--color-cream);
  border-radius: var(--radius-md);
  padding: var(--space-2xs);
}

.role-tab {
  flex: 1;
  padding: var(--space-sm) var(--space-md);
  font-size: var(--text-sm);
  font-weight: var(--weight-medium);
  color: var(--color-ink-muted);
  border-radius: var(--radius-sm);
  transition: all var(--duration-normal);
  cursor: pointer;
  border: none;
  background: transparent;
}

.role-tab--active {
  background: var(--color-white);
  color: var(--color-ink);
  box-shadow: var(--shadow-soft);
}

.auth-form {
  margin-bottom: var(--space-xl);
}

.auth-error {
  text-align: center;
  color: var(--color-error);
  font-size: var(--text-sm);
  margin-bottom: var(--space-md);
  padding: var(--space-sm);
  background: rgba(212, 105, 90, 0.08);
  border-radius: var(--radius-sm);
}

.auth-success {
  text-align: center;
  color: var(--color-success, #4caf50);
  font-size: var(--text-sm);
  margin-bottom: var(--space-md);
  padding: var(--space-sm);
  background: rgba(76, 175, 80, 0.08);
  border-radius: var(--radius-sm);
}

.auth-footer {
  text-align: center;
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
}

.auth-link {
  color: var(--color-amber);
  font-weight: var(--weight-medium);
  margin-left: var(--space-2xs);
}

.auth-link:hover {
  text-decoration: underline;
}
</style>
