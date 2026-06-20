<template>
  <div class="auth-page">
    <div class="auth-card">
      <!-- Decorative paw -->
      <div class="auth-decoration">
        <svg viewBox="0 0 80 80" width="80" height="80">
          <ellipse cx="40" cy="48" rx="14" ry="11" fill="var(--color-amber)" opacity="0.15"/>
          <circle cx="27" cy="32" r="6" fill="var(--color-amber)" opacity="0.15"/>
          <circle cx="40" cy="27" r="6" fill="var(--color-amber)" opacity="0.15"/>
          <circle cx="53" cy="32" r="6" fill="var(--color-amber)" opacity="0.15"/>
        </svg>
      </div>

      <h1 class="auth-title">欢迎回来</h1>
      <p class="auth-subtitle">登录毛孩驿站，继续关爱你的毛孩子</p>

      <form class="auth-form" @submit.prevent="handleLogin">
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
          placeholder="请输入密码"
          :error="errors.password"
        />

        <div class="auth-error" v-if="loginError">{{ loginError }}</div>

        <FormButton
          variant="primary"
          block
          size="lg"
          nativeType="submit"
          :loading="loading"
        >
          登录
        </FormButton>
      </form>

      <div class="auth-footer">
        <span>还没有账号？</span>
        <router-link to="/register" class="auth-link">立即注册</router-link>
      </div>

      <div class="auth-demo">
        <p class="auth-demo__title">体验账号</p>
        <div class="auth-demo__roles">
          <button class="demo-role" @click="quickLogin('owner')">
            <span class="demo-role__icon">🐱</span>
            <span>宠物主</span>
          </button>
          <button class="demo-role" @click="quickLogin('shop')">
            <span class="demo-role__icon">🏠</span>
            <span>商家</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/stores/user'
import FormInput from '@/components/form/FormInput.vue'
import FormButton from '@/components/form/FormButton.vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const phone = ref('')
const password = ref('')
const loading = ref(false)
const loginError = ref('')
const errors = reactive({ phone: '', password: '' })

function validate() {
  let valid = true
  errors.phone = ''
  errors.password = ''

  if (!phone.value) {
    errors.phone = '请输入手机号'
    valid = false
  } else if (!/^1[3-9]\d{9}$/.test(phone.value)) {
    errors.phone = '手机号格式不正确'
    valid = false
  }
  if (!password.value) {
    errors.password = '请输入密码'
    valid = false
  }
  return valid
}

async function handleLogin(credentials) {
  const loginPhone = credentials?.phone || phone.value
  const loginPassword = credentials?.password || password.value

  // 表单提交时需要校验，体验账号快速登录时跳过校验
  if (!credentials && !validate()) return

  loading.value = true
  loginError.value = ''

  try {
    await userStore.login({ phone: loginPhone, password: loginPassword })
    // 商家跳转管理后台，宠物主跳转首页或来源页
    if (userStore.isShop) {
      router.push('/merchant')
    } else {
      const redirect = route.query.redirect || '/'
      router.push(redirect)
    }
  } catch (e) {
    loginError.value = e.response?.data?.message || e.message || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}

function quickLogin(role) {
  const demoPhone = role === 'owner' ? '13800138001' : '13800138002'
  const demoPassword = '123456'
  // 直接传入凭证，不填充表单输入框
  handleLogin({ phone: demoPhone, password: demoPassword })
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
  margin-bottom: var(--space-2xl);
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

.auth-footer {
  text-align: center;
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-xl);
  padding-bottom: var(--space-xl);
  border-bottom: 1px solid var(--color-cream-dark);
}

.auth-link {
  color: var(--color-amber);
  font-weight: var(--weight-medium);
  margin-left: var(--space-2xs);
}

.auth-link:hover {
  text-decoration: underline;
}

.auth-demo {
  text-align: center;
}

.auth-demo__title {
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
  margin-bottom: var(--space-md);
}

.auth-demo__roles {
  display: flex;
  gap: var(--space-md);
  justify-content: center;
}

.demo-role {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-xs);
  padding: var(--space-md) var(--space-lg);
  background: var(--color-cream);
  border-radius: var(--radius-md);
  font-size: var(--text-sm);
  color: var(--color-ink);
  transition: all var(--duration-normal);
  cursor: pointer;
  border: 2px solid transparent;
}

.demo-role:hover {
  border-color: var(--color-amber);
  background: var(--color-amber-glow);
}

.demo-role__icon {
  font-size: 1.5rem;
}
</style>
