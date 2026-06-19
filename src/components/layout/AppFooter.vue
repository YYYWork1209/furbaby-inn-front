<template>
  <footer class="app-footer">
    <div class="app-footer__inner">
      <div class="app-footer__brand">
        <div class="footer-logo">
          <svg viewBox="0 0 40 40" width="40" height="40">
            <circle cx="20" cy="20" r="18" fill="var(--color-amber)" opacity="0.2"/>
            <ellipse cx="20" cy="24" rx="7" ry="5.5" fill="var(--color-amber)"/>
            <circle cx="13" cy="16" r="3" fill="var(--color-amber)"/>
            <circle cx="20" cy="13" r="3" fill="var(--color-amber)"/>
            <circle cx="27" cy="16" r="3" fill="var(--color-amber)"/>
          </svg>
          <span class="footer-logo__text">毛孩驿站</span>
        </div>
        <p class="footer-desc">用心守护每一只毛孩子的快乐时光</p>
      </div>

      <div class="app-footer__links">
        <div class="footer-col">
          <h4 class="footer-col__title">服务</h4>
          <router-link to="/shops" class="footer-link">发现商家</router-link>
          <router-link to="/orders" class="footer-link">预约寄养</router-link>
        </div>
        <div class="footer-col">
          <h4 class="footer-col__title">支持</h4>
          <a href="#" class="footer-link">帮助中心</a>
          <a href="#" class="footer-link">寄养须知</a>
          <a href="#" class="footer-link">联系我们</a>
        </div>
        <div class="footer-col">
          <h4 class="footer-col__title">关于</h4>
          <a href="#" class="footer-link">关于我们</a>
          <a href="#" class="footer-link">隐私政策</a>
          <a href="#" class="footer-link">用户协议</a>
        </div>
      </div>
    </div>

    <div class="app-footer__bottom">
      <p>&copy; {{ year }} 毛孩驿站 Furbaby Inn. All rights reserved.</p>
    </div>
  </footer>
</template>

<script setup>
const year = new Date().getFullYear()
</script>

<style scoped>
.app-footer {
  background: var(--color-ink);
  color: var(--color-cream-dark);
  margin-top: var(--space-4xl);
}

.app-footer__inner {
  max-width: var(--max-width);
  margin: 0 auto;
  padding: var(--space-3xl) var(--space-xl) var(--space-2xl);
  display: grid;
  grid-template-columns: 1.5fr 2fr;
  gap: var(--space-3xl);
}

.app-footer__brand {
  display: flex;
  flex-direction: column;
  gap: var(--space-md);
}

.footer-logo {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
}

.footer-logo__text {
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: var(--weight-bold);
  color: var(--color-white);
}

.footer-desc {
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  max-width: 280px;
}

.app-footer__links {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-xl);
}

.footer-col__title {
  font-family: var(--font-body);
  font-size: var(--text-sm);
  font-weight: var(--weight-bold);
  color: var(--color-white);
  margin-bottom: var(--space-md);
}

.footer-link {
  display: block;
  font-size: var(--text-sm);
  color: var(--color-ink-muted);
  padding: var(--space-2xs) 0;
  transition: color var(--duration-fast);
}

.footer-link:hover {
  color: var(--color-amber-light);
}

.app-footer__bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: var(--space-lg) var(--space-xl);
  text-align: center;
  font-size: var(--text-xs);
  color: var(--color-ink-muted);
}

@media (max-width: 768px) {
  .app-footer__inner {
    grid-template-columns: 1fr;
    gap: var(--space-2xl);
  }

  .app-footer__links {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
