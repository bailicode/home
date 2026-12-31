<script setup lang="ts">
import type { GithubTelemetryState, SiteConfig } from '@/types/portfolio';
import { SHOW_STARS } from '@/data/portfolio';

defineProps<{
  site: SiteConfig;
  telemetry: GithubTelemetryState;
}>();

const LANG_COLORS = ['var(--accent)', 'var(--info)', 'var(--live)', 'var(--warn)'];
</script>

<template>
  <section id="specs" class="section-block spec-section">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="section-kicker">SECTION 03 // ENGINEERING SPECS</div>
          <h2 class="section-title">技术规格与开源遥测</h2>
        </div>
        <p class="section-desc">
          不堆砌花哨头衔，用长期沉淀的工程方向、公开代码仓库与真实可验证的作品说话。
        </p>
      </div>

      <div class="spec-layout">
        <!-- Left 2x2 Capability Datasheet -->
        <div class="cap-grid">
          <div v-for="cap in site.capabilities" :key="cap.code" class="cap-card">
            <div class="cap-head">
              <span class="cap-code">{{ cap.code }}</span>
              <span class="cap-pct">{{ cap.level }} / 100</span>
            </div>
            <h3 class="cap-title">{{ cap.label }}</h3>
            <div class="cap-items">
              <span v-for="item in cap.items" :key="item" class="mono-tag">{{ item }}</span>
            </div>
          </div>
        </div>

        <!-- Right Live GitHub Open-Source Telemetry Card -->
        <aside class="oss-plate">
          <div class="oss-head">
            <div class="oss-title-wrap">
              <span class="status-led" aria-hidden="true" />
              <span>GITHUB TELEMETRY // @{{ site.handle }}</span>
            </div>
            <span class="oss-state" :class="{ 'is-loading': telemetry.status === 'loading' }">
              {{ telemetry.status === 'live' ? 'SYNCED' : telemetry.status === 'loading' ? 'SYNCING…' : 'STATIC CACHE' }}
            </span>
          </div>

          <div class="oss-metrics" :class="{ 'is-compact': !SHOW_STARS }">
            <div class="oss-metric">
              <span class="oss-num">{{ telemetry.publicRepos }}</span>
              <span class="oss-lbl">Public Repos</span>
            </div>
            <div v-if="SHOW_STARS" class="oss-metric">
              <span class="oss-num">{{ telemetry.totalStars }}</span>
              <span class="oss-lbl">Total Stars</span>
            </div>
            <div class="oss-metric">
              <span class="oss-num">{{ telemetry.followers }}</span>
              <span class="oss-lbl">Followers</span>
            </div>
          </div>

          <div class="lang-section">
            <div class="lang-head">PRIMARY LANGUAGES</div>
            <div class="lang-bar" aria-hidden="true">
              <span
                v-for="(lang, idx) in telemetry.languages"
                :key="lang.name"
                class="lang-seg"
                :style="{ width: `${lang.pct}%`, background: LANG_COLORS[idx % LANG_COLORS.length] }"
              />
            </div>
            <div class="lang-legend">
              <span v-for="(lang, idx) in telemetry.languages" :key="lang.name" class="lang-item">
                <i class="lang-dot" :style="{ background: LANG_COLORS[idx % LANG_COLORS.length] }" />
                <span>{{ lang.name }}</span>
                <em>{{ lang.pct }}%</em>
              </span>
            </div>
          </div>

          <div class="connect-list">
            <a :href="site.github" target="_blank" rel="noopener noreferrer" class="connect-row">
              <span class="connect-k">GITHUB</span>
              <span class="connect-v">github.com/{{ site.handle }}</span>
              <span class="connect-go">↗</span>
            </a>
            <a :href="site.x" target="_blank" rel="noopener noreferrer" class="connect-row">
              <span class="connect-k">X</span>
              <span class="connect-v">x.com/{{ site.handle }} ({{ site.xHandle }})</span>
              <span class="connect-go">↗</span>
            </a>
            <a :href="site.blog" target="_blank" rel="noopener noreferrer" class="connect-row">
              <span class="connect-k">BLOG</span>
              <span class="connect-v">百里觅码 · blog.bailicode.com</span>
              <span class="connect-go">↗</span>
            </a>
            <a :href="site.issues" target="_blank" rel="noopener noreferrer" class="connect-row">
              <span class="connect-k">CONTACT</span>
              <span class="connect-v">GitHub Issues 留言与建议</span>
              <span class="connect-go">↗</span>
            </a>
          </div>
        </aside>
      </div>
    </div>
  </section>
</template>

<style scoped>
.spec-section {
  border-top: 1px solid var(--border);
}

.spec-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.35rem;
}

@media (min-width: 980px) {
  .spec-layout {
    grid-template-columns: 1.25fr 0.95fr;
    align-items: stretch;
  }
}

.cap-grid {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1rem;
}

@media (min-width: 600px) {
  .cap-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

.cap-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1.2rem;
  box-shadow: var(--specular);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.cap-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.66rem;
}

.cap-code {
  color: var(--accent);
  font-weight: 700;
  letter-spacing: 0.1em;
}

.cap-pct {
  color: var(--text-dim);
}

.cap-title {
  font-size: 1.02rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.cap-items {
  display: flex;
  flex-wrap: wrap;
  gap: 0.38rem;
  margin-top: auto;
}

.oss-plate {
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-md);
  padding: 1.3rem;
  box-shadow: var(--specular), var(--shadow-card);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.2rem;
}

.oss-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.68rem;
}

.oss-title-wrap {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  color: var(--text-secondary);
  font-weight: 700;
}

.oss-state {
  color: var(--live);
  background: var(--live-soft);
  padding: 0.14rem 0.44rem;
  border-radius: 4px;
  font-size: 0.6rem;
  font-weight: 700;
}

.oss-state.is-loading {
  color: var(--warn);
  background: var(--accent-soft);
  animation: stateBlink 1.2s ease-in-out infinite;
}

@keyframes stateBlink {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.55;
  }
}

.oss-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.6rem;
}

.oss-metrics.is-compact {
  grid-template-columns: repeat(2, 1fr);
}

.oss-metric {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.72rem;
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.oss-num {
  font-family: var(--font-mono);
  font-size: 1.35rem;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
}

.oss-lbl {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  color: var(--text-dim);
}

.lang-section {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.lang-head {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  color: var(--text-dim);
}

.lang-bar {
  display: flex;
  height: 8px;
  border-radius: 99px;
  overflow: hidden;
  gap: 2px;
  background: var(--bg-elevated);
}

.lang-seg {
  height: 100%;
  border-radius: 2px;
}

.lang-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem 0.95rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-secondary);
}

.lang-item {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.lang-item em {
  font-style: normal;
  color: var(--text-dim);
}

.lang-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
}

.connect-list {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.connect-row {
  display: grid;
  grid-template-columns: 74px 1fr auto;
  align-items: center;
  gap: 0.6rem;
  padding: 0.62rem 0.78rem;
  border-radius: var(--radius-sm);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  font-size: 0.8rem;
  transition:
    border-color 0.18s ease,
    transform 0.16s ease;
}

.connect-row:hover {
  border-color: var(--accent);
  transform: translateX(2px);
}

.connect-k {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  color: var(--accent);
}

.connect-v {
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.connect-go {
  font-family: var(--font-mono);
  color: var(--text-dim);
}
</style>
