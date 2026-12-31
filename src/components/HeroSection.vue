<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { GithubTelemetryState, SiteConfig } from '@/types/portfolio';
import { SHOW_STARS } from '@/data/portfolio';

const props = defineProps<{
  site: SiteConfig;
  worksCount: number;
  domainCount: number;
  telemetry: GithubTelemetryState;
}>();

const emit = defineEmits<{
  openTerminal: [command?: string];
}>();

const clockText = ref('');
const hintIndex = ref(0);

function updateClock() {
  const now = new Date();
  clockText.value = now.toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

let clockTimer: ReturnType<typeof setInterval> | undefined;
let hintTimer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  updateClock();
  clockTimer = setInterval(updateClock, 1000);
  hintTimer = setInterval(() => {
    hintIndex.value = (hintIndex.value + 1) % props.site.terminalHints.length;
  }, 3400);
});

onBeforeUnmount(() => {
  if (clockTimer) clearInterval(clockTimer);
  if (hintTimer) clearInterval(hintTimer);
});

function runCurrentHint() {
  const cmd = props.site.terminalHints[hintIndex.value] || 'k1s get pods';
  emit('openTerminal', cmd);
}
</script>

<template>
  <section id="top" class="hero">
    <div class="container hero-grid">
      <!-- Left Narrative Column -->
      <div class="hero-main">
        <div class="hero-eyebrow reveal">
          <span class="eyebrow-dot" aria-hidden="true" />
          <span>PORTFOLIO.SYS // V2.0 · {{ site.role }}</span>
        </div>

        <h1 class="hero-title reveal reveal-d1">
          <span class="hero-name">百里</span>
          <span class="hero-slash" aria-hidden="true">/</span>
          <span class="hero-handle">{{ site.handle }}</span>
        </h1>

        <p class="hero-headline reveal reveal-d2">{{ site.headline }}</p>
        <p class="hero-sub reveal reveal-d2">{{ site.subheadline }}</p>

        <blockquote class="hero-motto reveal reveal-d3">
          <p class="motto-text">“{{ site.motto }}”</p>
          <footer class="motto-src">—— {{ site.mottoSource }}</footer>
        </blockquote>

        <div class="hero-cta reveal reveal-d4">
          <a href="#featured" class="btn btn-signal">
            <span>探索精选实验</span>
            <span aria-hidden="true">↓</span>
          </a>
          <button type="button" class="btn btn-instrument" @click="emit('openTerminal')">
            <span>&gt;_ 打开极客终端</span>
            <kbd class="kbd-cap">⌘K</kbd>
          </button>
          <a :href="site.github" target="_blank" rel="noopener noreferrer" class="btn btn-ghost">
            GitHub ↗
          </a>
        </div>
      </div>

      <!-- Right Live Hardware Telemetry Nameplate -->
      <aside class="spec-plate reveal reveal-d2" aria-label="工程师实时系统铭牌">
        <span class="plate-corner tl" aria-hidden="true" />
        <span class="plate-corner tr" aria-hidden="true" />
        <span class="plate-corner bl" aria-hidden="true" />
        <span class="plate-corner br" aria-hidden="true" />

        <div class="plate-header">
          <div class="plate-id">
            <span class="status-led" aria-hidden="true" />
            <span>UNIT-01 // LIVE TELEMETRY</span>
          </div>
          <div class="plate-clock">{{ site.location }} · {{ clockText || '00:00:00' }}</div>
        </div>

        <div class="readout-grid" :class="{ 'is-compact': !SHOW_STARS }">
          <div class="readout-cell">
            <span class="readout-label">WORKS ARCHIVED</span>
            <span class="readout-value">{{ String(worksCount).padStart(2, '0') }}</span>
            <span class="readout-sub">开源与独立产品</span>
          </div>
          <div class="readout-cell">
            <span class="readout-label">ENG DOMAINS</span>
            <span class="readout-value">{{ String(domainCount).padStart(2, '0') }}</span>
            <span class="readout-sub">云原生·桌面·Web·写作</span>
          </div>
          <div class="readout-cell">
            <span class="readout-label">
              GITHUB REPOS
              <em v-if="telemetry.status === 'live'" class="live-tag">LIVE</em>
            </span>
            <span class="readout-value">{{ telemetry.publicRepos }}</span>
            <span class="readout-sub">公开代码仓库</span>
          </div>
          <div v-if="SHOW_STARS" class="readout-cell">
            <span class="readout-label">
              GITHUB STARS
              <em v-if="telemetry.status === 'live'" class="live-tag">LIVE</em>
            </span>
            <span class="readout-value">{{ telemetry.totalStars }}</span>
            <span class="readout-sub">社区累计认可</span>
          </div>
        </div>

        <div class="cap-bars">
          <div class="cap-bars-head">
            <span>CAPABILITY MATRIX</span>
            <span>READY</span>
          </div>
          <div v-for="cap in site.capabilities" :key="cap.code" class="cap-row">
            <div class="cap-meta">
              <span class="cap-code">{{ cap.code }}</span>
              <span class="cap-name">{{ cap.label }}</span>
              <span class="cap-val">{{ cap.level }}%</span>
            </div>
            <div class="cap-meter" aria-hidden="true">
              <div class="cap-fill" :style="{ width: `${cap.level}%` }" />
            </div>
          </div>
        </div>

        <!-- Clickable live command teaser -->
        <button type="button" class="cmd-teaser" @click="runCurrentHint">
          <span class="cmd-left">
            <span class="cmd-dollar">$</span>
            <span class="cmd-text">{{ site.terminalHints[hintIndex] }}</span>
            <span class="cmd-cursor" aria-hidden="true" />
          </span>
          <span class="cmd-run">RUN ↵</span>
        </button>
      </aside>
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding: 3.25rem 0 4rem;
  border-bottom: 1px solid var(--border);
  position: relative;
}

@media (min-width: 960px) {
  .hero {
    padding: 4.5rem 0 5.25rem;
  }
}

.hero-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 2.5rem;
  align-items: center;
}

@media (min-width: 1024px) {
  .hero-grid {
    grid-template-columns: minmax(0, 1.22fr) minmax(360px, 0.88fr);
    gap: 3.25rem;
  }
}

.hero-main {
  min-width: 0;
}

.hero-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 0.6rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--accent);
  padding: 0.34rem 0.72rem;
  border-radius: var(--radius-xs);
  background: var(--accent-soft);
  border: 1px solid var(--border-accent);
  margin-bottom: 1.5rem;
  max-width: 100%;
}

.eyebrow-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  flex-shrink: 0;
}

.hero-title {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.45rem 0.65rem;
  line-height: 1.02;
  letter-spacing: -0.035em;
  margin-bottom: 1.15rem;
}

.hero-name {
  font-size: clamp(2.85rem, 6.2vw, 4.6rem);
  font-weight: 700;
  color: var(--text);
}

.hero-slash {
  font-family: var(--font-mono);
  font-size: clamp(1.9rem, 4vw, 3rem);
  color: var(--accent);
  font-weight: 400;
}

.hero-handle {
  font-family: var(--font-mono);
  font-size: clamp(1.75rem, 3.8vw, 2.85rem);
  font-weight: 600;
  color: var(--text-muted);
  letter-spacing: -0.02em;
}

.hero-headline {
  font-size: clamp(1.2rem, 2.3vw, 1.55rem);
  font-weight: 600;
  color: var(--text);
  letter-spacing: -0.015em;
  line-height: 1.4;
  margin-bottom: 0.75rem;
}

.hero-sub {
  max-width: 56ch;
  font-size: 0.96rem;
  color: var(--text-muted);
  line-height: 1.75;
  margin-bottom: 1.6rem;
}

.hero-motto {
  position: relative;
  padding: 0.8rem 1.1rem;
  margin-bottom: 2rem;
  border-left: 2.5px solid var(--accent);
  background: linear-gradient(90deg, var(--accent-soft), transparent 82%);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
}

.motto-text {
  font-family: var(--font-serif);
  font-size: 1rem;
  color: var(--text-secondary);
  letter-spacing: 0.04em;
  line-height: 1.7;
}

.motto-src {
  margin-top: 0.25rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
  letter-spacing: 0.06em;
}

.hero-cta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: center;
}

/* Hardware telemetry nameplate */
.spec-plate {
  position: relative;
  min-width: 0;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-lg);
  padding: 1.2rem;
  box-shadow: var(--specular), var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

@media (min-width: 480px) {
  .spec-plate {
    padding: 1.35rem;
  }
}

.plate-corner {
  position: absolute;
  width: 9px;
  height: 9px;
  pointer-events: none;
}

.plate-corner.tl {
  top: -1px;
  left: -1px;
  border-top: 2px solid var(--accent);
  border-left: 2px solid var(--accent);
  border-top-left-radius: 4px;
}

.plate-corner.tr {
  top: -1px;
  right: -1px;
  border-top: 2px solid var(--accent);
  border-right: 2px solid var(--accent);
  border-top-right-radius: 4px;
}

.plate-corner.bl {
  bottom: -1px;
  left: -1px;
  border-bottom: 2px solid var(--border-strong);
  border-left: 2px solid var(--border-strong);
  border-bottom-left-radius: 4px;
}

.plate-corner.br {
  bottom: -1px;
  right: -1px;
  border-bottom: 2px solid var(--border-strong);
  border-right: 2px solid var(--border-strong);
  border-bottom-right-radius: 4px;
}

.plate-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.plate-id {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--text-secondary);
  font-weight: 600;
}

.plate-clock {
  font-variant-numeric: tabular-nums;
  color: var(--text-dim);
}

.readout-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.65rem;
}

.readout-grid.is-compact {
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
}

.readout-cell {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.78rem 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.readout-label {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  color: var(--text-dim);
}

.live-tag {
  font-style: normal;
  font-size: 0.56rem;
  padding: 0.06rem 0.3rem;
  border-radius: 3px;
  background: var(--live-soft);
  color: var(--live);
  font-weight: 700;
}

.readout-value {
  font-family: var(--font-mono);
  font-size: 1.55rem;
  font-weight: 700;
  line-height: 1.2;
  font-variant-numeric: tabular-nums;
  color: var(--text);
}

.readout-sub {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.cap-bars {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.85rem 0.95rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.cap-bars-head {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  color: var(--text-dim);
}

.cap-row {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.cap-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.76rem;
}

.cap-code {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  color: var(--accent);
  font-weight: 600;
}

.cap-name {
  color: var(--text-secondary);
  flex: 1;
}

.cap-val {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}

.cap-meter {
  height: 5px;
  border-radius: 99px;
  background: var(--surface-2);
  overflow: hidden;
}

.cap-fill {
  height: 100%;
  border-radius: 99px;
  background: linear-gradient(90deg, var(--accent), var(--accent-hover));
  transform-origin: left center;
  animation: capGrow 0.6s var(--ease-ui) 0.22s both;
}

@keyframes capGrow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.cmd-teaser {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.72rem 0.95rem;
  border-radius: var(--radius-sm);
  background: var(--bg);
  border: 1px solid var(--border-strong);
  font-family: var(--font-mono);
  font-size: 0.78rem;
  text-align: left;
  transition:
    border-color 0.2s ease,
    transform 0.18s var(--ease-out-expo);
}

.cmd-teaser:hover {
  border-color: var(--accent);
  transform: translateY(-1px);
}

.cmd-left {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  min-width: 0;
}

.cmd-dollar {
  color: var(--accent);
  font-weight: 700;
}

.cmd-text {
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cmd-cursor {
  width: 7px;
  height: 14px;
  background: var(--accent);
  animation: blinkCursor 1.05s step-end infinite;
}

@keyframes blinkCursor {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}

.cmd-run {
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--accent);
  background: var(--accent-soft);
  padding: 0.2rem 0.48rem;
  border-radius: 4px;
  flex-shrink: 0;
}
</style>
