<script setup lang="ts">
import type { SiteConfig } from '@/types/portfolio';
import { useTheme } from '@/composables/useTheme';

defineProps<{
  site: SiteConfig;
}>();

const emit = defineEmits<{
  openTerminal: [command?: string];
}>();

const { theme, toggleTheme } = useTheme();
const logoSrc = `${import.meta.env.BASE_URL}logo.svg`;

function handleBrandClick(e: MouseEvent) {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
  e.preventDefault();
  const homeUrl = `${window.location.origin}${window.location.pathname}`;
  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);
  window.history.replaceState(null, '', homeUrl);
  window.location.reload();
}
</script>

<template>
  <header class="site-header">
    <div class="container header-inner">
      <a
        href="./"
        class="brand"
        aria-label="回到首页并刷新"
        title="回到首页并刷新"
        @click="handleBrandClick"
      >
        <img :src="logoSrc" alt="" class="brand-logo" width="28" height="28" />
        <span class="brand-meta">
          <span class="brand-code">{{ site.brandCode }}</span>
          <span class="brand-status">
            <span class="status-led" aria-hidden="true" />
            <span>ONLINE</span>
          </span>
        </span>
      </a>

      <nav class="nav-links" aria-label="主导航">
        <a href="#featured" class="nav-link"><span class="nav-num">01</span>精选实验</a>
        <a href="#archive" class="nav-link"><span class="nav-num">02</span>作品归档</a>
        <a href="#specs" class="nav-link"><span class="nav-num">03</span>工程规格</a>
        <a
          :href="site.blog"
          target="_blank"
          rel="noopener noreferrer"
          class="nav-link"
          title="百里觅码 · 技术博客 (blog.bailicode.com)"
        >
          <span class="nav-num">04</span>技术博客 ↗
        </a>
        <a href="#about" class="nav-link"><span class="nav-num">05</span>关于</a>
      </nav>

      <div class="header-actions">
        <button
          type="button"
          class="terminal-pill"
          title="打开百里迷你终端 (⌘K)"
          @click="emit('openTerminal')"
        >
          <span class="terminal-prompt">&gt;_</span>
          <span class="terminal-label">终端</span>
          <kbd class="kbd-cap">⌘K</kbd>
        </button>

        <!-- Teenage Engineering style hardware rocker switch -->
        <button
          type="button"
          class="theme-rocker"
          role="switch"
          :aria-checked="theme === 'light'"
          :title="theme === 'dark' ? '切换至工程制图暖白 (T)' : '切换至暗夜石墨碳黑 (T)'"
          @click="toggleTheme"
        >
          <span class="rocker-track">
            <span class="rocker-slot" :class="{ active: theme === 'dark' }" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M13 9.5A5.5 5.5 0 0 1 6.5 3a5.5 5.5 0 1 0 6.5 6.5Z" />
              </svg>
            </span>
            <span class="rocker-slot" :class="{ active: theme === 'light' }" aria-hidden="true">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.6">
                <circle cx="8" cy="8" r="2.8" />
                <path d="M8 1.5v1.6M8 12.9v1.6M1.5 8h1.6M12.9 8h1.6M3.4 3.4l1.1 1.1M11.5 11.5l1.1 1.1M12.6 3.4l-1.1 1.1M4.5 11.5l-1.1 1.1" />
              </svg>
            </span>
            <span class="rocker-thumb" :class="{ 'is-light': theme === 'light' }" />
          </span>
          <span class="sr-only">切换明暗主题</span>
        </button>

        <a
          :href="site.github"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn"
          aria-label="访问 GitHub 主页"
          title="GitHub"
        >
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
          </svg>
        </a>

        <a
          :href="site.x"
          target="_blank"
          rel="noopener noreferrer"
          class="icon-btn"
          aria-label="访问 X (Twitter) 主页"
          :title="`X (${site.xHandle})`"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
      </div>
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 60;
  background: var(--surface-glass);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border-bottom: 1px solid var(--border);
}

.header-inner {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  min-width: 0;
}

.brand-logo {
  width: 28px;
  height: 28px;
  border-radius: 22.5%;
  flex-shrink: 0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.25);
  transition: transform 0.2s var(--ease-out-expo);
}

.brand:hover .brand-logo {
  transform: scale(1.06);
}

.brand-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.brand-code {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--text);
  transition: color 0.18s ease;
}

.brand:hover .brand-code {
  color: var(--accent);
}

.brand-status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  margin-top: 2px;
}

.nav-links {
  display: none;
  align-items: center;
  gap: 1.75rem;
}

@media (min-width: 960px) {
  .nav-links {
    display: flex;
    gap: 1.35rem;
  }
}

@media (min-width: 1120px) {
  .nav-links {
    gap: 1.65rem;
  }
}

.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-muted);
  transition: color 0.18s ease;
}

.nav-link:hover {
  color: var(--text);
}

.nav-num {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--accent);
  font-weight: 600;
}

.header-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.terminal-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.48rem;
  height: 34px;
  padding: 0 0.5rem 0 0.72rem;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  box-shadow: var(--specular);
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-secondary);
  transition:
    border-color 0.2s ease,
    color 0.2s ease,
    transform 0.18s var(--ease-out-expo);
}

.terminal-pill:hover {
  border-color: var(--accent);
  color: var(--text);
  transform: translateY(-1px);
}

.terminal-prompt {
  color: var(--accent);
  font-weight: 700;
}

.terminal-label {
  display: none;
}

@media (min-width: 520px) {
  .terminal-label {
    display: inline;
  }
}

.theme-rocker {
  display: inline-flex;
  align-items: center;
  padding: 0;
  height: 34px;
}

.rocker-track {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  width: 60px;
  height: 34px;
  padding: 3px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  box-shadow: var(--specular);
}

.rocker-slot {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-dim);
  transition: color 0.22s ease;
}

.rocker-slot.active {
  color: var(--accent-contrast);
}

.rocker-thumb {
  position: absolute;
  top: 3px;
  left: 3px;
  width: calc(50% - 3px);
  height: calc(100% - 6px);
  border-radius: 5px;
  background: var(--accent);
  transition: transform 0.25s var(--ease-out-expo);
  z-index: 1;
}

.rocker-thumb.is-light {
  transform: translateX(100%);
}

.icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  box-shadow: var(--specular);
  color: var(--text-secondary);
  transition:
    border-color 0.2s ease,
    color 0.2s ease;
}

.icon-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
