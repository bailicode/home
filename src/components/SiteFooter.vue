<script setup lang="ts">
import type { SiteConfig } from '@/types/portfolio';

defineProps<{
  site: SiteConfig;
}>();

const emit = defineEmits<{
  openTerminal: [command?: string];
}>();

const currentYear = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="container footer-inner">
      <div class="footer-left">
        <div class="footer-brand">{{ site.name }} · {{ currentYear }}</div>
        <div class="footer-motto">{{ site.motto }}</div>
      </div>

      <div class="footer-keys" aria-label="键盘快捷键速查">
        <button type="button" class="key-hint" @click="emit('openTerminal')">
          <kbd class="kbd-cap">⌘K</kbd>
          <span>终端</span>
        </button>
        <span class="key-hint">
          <kbd class="kbd-cap">/</kbd>
          <span>搜索</span>
        </span>
        <span class="key-hint">
          <kbd class="kbd-cap">T</kbd>
          <span>主题</span>
        </span>
        <span class="footer-ver">YAML-DRIVEN · V2.0</span>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--border);
  background: var(--bg-elevated);
  padding: 2rem 0;
}

.footer-inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1.25rem;
}

.footer-brand {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text);
}

.footer-motto {
  margin-top: 0.25rem;
  font-family: var(--font-serif);
  font-size: 0.82rem;
  color: var(--text-muted);
}

.footer-keys {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.85rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
}

.key-hint {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--text-muted);
}

button.key-hint:hover {
  color: var(--accent);
}

.footer-ver {
  padding-left: 0.85rem;
  border-left: 1px solid var(--border-strong);
  color: var(--text-dim);
}
</style>
