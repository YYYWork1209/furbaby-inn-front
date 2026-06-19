# 技术学习清单

> 基于本项目需要补的技术，按优先级排序。

---

## 你需要学习的技术

### 1. Vue 3 Composition API（`<script setup>`）— 🔴 必学

传统 Vue 2 用的是 Options API（`data`、`methods`、`computed` 等选项），本项目全面使用 Vue 3 的 Composition API，写法差异很大：

| 功能 | Vue 2 Options API | Vue 3 Composition API |
|------|-------------------|-----------------------|
| 响应式数据 | `data() { return { count: 0 } }` | `const count = ref(0)` |
| 计算属性 | `computed: { double() {...} }` | `const double = computed(() => ...)` |
| 方法 | `methods: { fn() {...} }` | 直接在 `<script setup>` 里写普通函数 |
| 生命周期 | `mounted() {}` | `onMounted(() => {})` |
| Props | `props: ['name']` | `const props = defineProps(['name'])` |
| 事件 | `this.$emit('event')` | `const emit = defineEmits(['event'])` |

如果你之前学的是 Vue 2 的写法，建议先过一遍 Vue 3 官方文档的 Composition API 章节。

### 2. Vue Router 4 — 🔴 必学

SPA 页面跳转的核心库。本项目涉及：

- **路由配置**：URL 路径和页面组件的映射关系
- **动态路由参数**：`/shops/:id` 这种带参数的路径，在组件内通过 `route.params.id` 获取
- **导航守卫**：页面跳转前的拦截逻辑，比如未登录用户访问需要登录的页面时自动跳转到登录页
- **懒加载**：页面组件按需加载，减小首屏体积（`() => import('@/views/HomeView.vue')` 这种写法）

概念不复杂，主要是理解 SPA 页面切换的原理。

### 3. Pinia — 🟡 建议学

Vue 3 官方推荐的状态管理库，是 Vuex 的替代品。作用是把多个组件共享的数据抽出来集中管理，避免层层传递。

在本项目中，Pinia 只做了一件事：**暂存后端返回的 token 和用户信息**。

**它不是认证系统，只是一个前端缓存层**——后端才是真正做校验和生成 token 的地方：

```
用户输入手机号+密码
    → 前端调用 POST /api/user/login
    → 后端校验账号密码 → 如果正确，生成 JWT token
    → 后端返回 { token: "eyJ...", userInfo: {...} } 给前端
    → 前端 Pinia 把 token 存到内存 + localStorage（刷新不丢）
    → 后续每次请求，Axios 拦截器自动把 token 塞到请求头 Authorization 里
    → 后端收到请求 → 校验 token → 通过才返回数据
```

所以：

- **token 的生成**：后端做的（Spring Cloud 那边用 JWT 或类似方案生成）
- **token 的校验**：后端做的（网关层的鉴权过滤器校验 token 是否有效）
- **token 的存储**：前端 Pinia 只是暂存一下，方便每次请求时带上

如果只是接数据、不改登录逻辑，可以暂时不深入研究 Pinia，了解它存了什么就行。

### 4. Axios（拦截器用法）— 🟡 建议学

Axios 是一个 HTTP 请求库，比浏览器原生的 `fetch` 功能更丰富。本项目的进阶用法：

- **请求拦截器**：每次发请求前自动做一件事——从 Pinia 取出 token，加到请求头 `Authorization: Bearer xxx` 里
- **响应拦截器**：每次收到响应后自动做一件事——如果后端返回 401（token 过期/无效），自动跳转登录页

这两个拦截器让你写业务代码时不用每次都手动处理 token 和登录状态。

### 5. Vite — 🟢 了解即可

Vue 3 生态的默认构建工具，代替了 Vue CLI。对你来说主要就是几个命令：

```bash
npm run dev      # 启动开发服务器（热更新）
npm run build    # 打包生产版本
npm run preview  # 预览打包结果
```

配置文件 `vite.config.js` 里只做了两件事：路径别名（`@` = `src/`）和开发代理（`/api` 请求转发到后端网关 `localhost:8080`）。了解即可。

### 6. CSS Variables（CSS 自定义属性）— 🟢 了解即可

把颜色、间距、圆角、阴影这些设计值定义成变量，全局复用。比如：

```css
/* 定义 */
--color-amber: #E8894B;
--space-md: 16px;

/* 使用 */
.button {
  background: var(--color-amber);
  padding: var(--space-md);
}
```

好处是改一处全局生效，不用到处搜索替换。和原生 CSS 没有本质区别，只是写法的工程化。

---

## 关于 Token 和认证的补充说明

**Pinia 存储的 token 只是前端侧的缓存，真正的认证逻辑全在后端。**

整个认证流程：

```
┌─────────────────────────────────────────────────────────────┐
│  前端 (Vue 3 + Pinia)                                       │
│                                                             │
│  1. 用户输入账号密码                                          │
│  2. Axios 发送 POST /api/user/login                         │
│  3. 收到 { token, userInfo }，Pinia 存起来                    │
│  4. 后续请求 Axios 自动带 Authorization: Bearer <token>       │
│                                                             │
│  前端只做：发送 → 存储 → 携带                                  │
│  前端不做：生成 token、校验 token、判断 token 是否过期          │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│  后端 (Spring Cloud 微服务)                                  │
│                                                             │
│  网关层 Gateway：                                             │
│  - 收到请求 → 检查是否有 token → 校验 token 有效性              │
│  - token 无效/过期 → 返回 401，前端自动跳登录页                 │
│  - token 有效 → 放行到对应微服务                               │
│                                                             │
│  用户服务 user-service：                                      │
│  - 登录接口：校验账号密码 → 生成 JWT token → 返回给前端          │
│                                                             │
│  后端做：生成 token、校验 token、鉴权、区分用户角色              │
│  后端不做：记忆用户登录状态（无状态设计，每次请求独立校验）         │
└─────────────────────────────────────────────────────────────┘
```

即使用户在浏览器里手动改 localStorage 里的 token，后端也会在校验时发现不合法并拒绝请求。所以安全性在后端，不在前端。

---

## 学习路线建议

如果要从零看懂这个项目并能够修改，建议按以下顺序：

1. **先把 Vue 3 Composition API 基础过一遍**（半天）
2. **过一遍 Vue Router 4 基础**（1-2 小时）
3. 然后就可以对照项目代码去理解：每个页面文件里 `<script setup>` 在做什么、路由是怎么跳转的
4. Pinia 和 Axios 拦截器在你需要改登录/请求逻辑时再深入
5. Vite 和 CSS Variables 边用边查就行
