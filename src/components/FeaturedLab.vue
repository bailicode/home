<script setup lang="ts">
import type { GithubRepoStats, WorkItem } from '@/types/portfolio';
import { CATEGORY_MAP } from '@/data/portfolio';
import BailiWorkWidget from './widgets/BailiWorkWidget.vue';
import BailicodeSkillWidget from './widgets/BailicodeSkillWidget.vue';
import LanBeamWidget from './widgets/LanBeamWidget.vue';
import HubWidget from './widgets/HubWidget.vue';
import WinCleanerWidget from './widgets/WinCleanerWidget.vue';
import K1sWidget from './widgets/K1sWidget.vue';
import PicslimWidget from './widgets/PicslimWidget.vue';
import LexiloopWidget from './widgets/LexiloopWidget.vue';

defineProps<{
  works: WorkItem[];
  totalWorksCount: number;
  getRepoStats: (slug?: string) => GithubRepoStats | null;
}>();

const emit = defineEmits<{
  select: [work: WorkItem];
  runTerminal: [command: string];
}>();

function getSpanClass(idx: number, total: number): string {
  if (total === 3) {
    return idx === 0 ? 'span-full' : 'span-half';
  }
  if (total % 2 === 1 && idx === total - 1) return 'span-full';
  const row = Math.floor(idx / 2);
  const col = idx % 2;
  const isWide = row % 2 === 0 ? col === 0 : col === 1;
  return isWide ? 'span-wide' : 'span-compact';
}
</script>

<template>
  <section id="featured" class="section-block">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="section-kicker">SECTION 01 // INTERACTIVE LAB</div>
          <h2 class="section-title">精选代表作 · 可交互实验台</h2>
        </div>
        <p class="section-desc">
          挑出横跨全能桌面工作台、局域网离线传输、AI 编程工作流与开源策展索引的 {{ works.length }} 个代表作，把核心能力浓缩成可直接上手把玩的微缩仪器面板。
        </p>
      </div>

      <div class="bento-grid">
        <article
          v-for="(work, idx) in works"
          :key="work.id"
          class="bento-card"
          :class="[getSpanClass(idx, works.length), { 'is-spotlight': idx === 0 }]"
        >
          <div class="bento-header">
            <div class="bento-id">
              <span class="mod-code">MOD-0{{ idx + 1 }}</span>
              <span v-if="idx === 0" class="spotlight-pill">★ 首推</span>
              <span class="mod-sep">//</span>
              <span class="mod-cat">{{ CATEGORY_MAP[work.category].shortLabel }}</span>
              <span class="mod-badge">{{ work.badge }}</span>
            </div>

            <div class="bento-right">
              <span v-if="getRepoStats(work.githubRepo)" class="star-chip" title="GitHub 实时 Stars">
                ★ {{ getRepoStats(work.githubRepo)?.stars }}
              </span>
              <button
                type="button"
                class="detail-link"
                @click="emit('select', work)"
              >
                规格详情 ↗
              </button>
            </div>
          </div>

          <div class="bento-intro">
            <h3 class="bento-title">
              <button type="button" class="bento-title-btn" @click="emit('select', work)">
                {{ work.name }}
              </button>
            </h3>
            <p class="bento-summary">{{ work.summary }}</p>
          </div>

          <!-- Playable micro-instrument viewport -->
          <div class="bento-widget">
            <BailiWorkWidget v-if="work.widget === 'baili-work'" />
            <BailicodeSkillWidget v-else-if="work.widget === 'bailicode-skill'" />
            <LanBeamWidget v-else-if="work.widget === 'lan-beam'" />
            <HubWidget v-else-if="work.widget === 'hub'" />
            <WinCleanerWidget v-else-if="work.widget === 'wincleaner'" />
            <K1sWidget
              v-else-if="work.widget === 'k1s'"
              :works-count="totalWorksCount"
              @run-terminal="(cmd) => emit('runTerminal', cmd)"
            />
            <PicslimWidget v-else-if="work.widget === 'picslim'" />
            <LexiloopWidget v-else-if="work.widget === 'lexiloop'" />
          </div>

          <div class="bento-foot">
            <div class="bento-stack">
              <span v-for="tech in work.stack" :key="tech" class="mono-tag">{{ tech }}</span>
            </div>

            <div class="bento-links">
              <a
                v-if="work.url"
                :href="work.url"
                target="_blank"
                rel="noopener noreferrer"
                class="mini-link is-live"
              >
                <span class="status-led" aria-hidden="true" />
                <span>{{ work.id === 'bailicode-skill' ? '在线文档 ↗' : work.category === 'desktop' ? '在线手册 ↗' : '在线版 ↗' }}</span>
              </a>
              <a
                v-if="work.download"
                :href="work.download"
                target="_blank"
                rel="noopener noreferrer"
                class="mini-link"
              >
                下载 ↓
              </a>
              <a
                v-if="work.github"
                :href="work.github"
                target="_blank"
                rel="noopener noreferrer"
                class="mini-link"
              >
                GitHub ↗
              </a>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.bento-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 1.25rem;
}

@media (min-width: 960px) {
  .bento-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
    gap: 1.35rem;
  }

  .span-wide {
    grid-column: span 7;
  }

  .span-compact {
    grid-column: span 5;
  }

  .span-half {
    grid-column: span 6;
  }

  .span-full {
    grid-column: span 12;
  }
}

.bento-card {
  min-width: 0;
  max-width: 100%;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1.1rem;
  box-shadow: var(--specular), var(--shadow-card);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  transition:
    border-color 0.22s ease,
    transform 0.25s var(--ease-out-expo);
}

@media (min-width: 480px) {
  .bento-card {
    padding: 1.35rem;
  }
}

.bento-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.bento-card.is-spotlight {
  border-color: var(--border-accent);
  background: linear-gradient(155deg, var(--accent-soft) 0%, var(--surface) 38%);
}

.bento-card.is-spotlight:hover {
  border-color: var(--accent);
}

.spotlight-pill {
  padding: 0.14rem 0.46rem;
  border-radius: 4px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.bento-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.bento-id {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
}

.mod-code {
  color: var(--accent);
  font-weight: 700;
}

.mod-sep {
  color: var(--text-dim);
}

.mod-badge {
  padding: 0.14rem 0.44rem;
  border-radius: 4px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 0.62rem;
  letter-spacing: 0.06em;
  color: var(--text-secondary);
}

.bento-right {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.star-chip {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.detail-link {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 0.25rem 0.58rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  transition: all 0.18s ease;
}

.detail-link:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.bento-intro {
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
}

.bento-title {
  font-size: 1.24rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.bento-title-btn {
  font: inherit;
  color: inherit;
  text-align: left;
  border-radius: 5px;
  cursor: pointer;
  transition: color 0.18s ease;
}

.bento-title-btn:hover,
.bento-title-btn:focus-visible {
  color: var(--accent);
}

.bento-title-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.bento-summary {
  font-size: 0.87rem;
  color: var(--text-muted);
  line-height: 1.6;
}

.bento-widget {
  min-width: 0;
  flex: 1;
  display: flex;
  flex-direction: column;
}

.bento-widget > :deep(*) {
  flex: 1;
  justify-content: space-between;
  min-width: 0;
}

.bento-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding-top: 0.85rem;
  border-top: 1px solid var(--border);
}

.bento-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.bento-links {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
}

.mini-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  color: var(--text-secondary);
  padding: 0.24rem 0.52rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  transition: all 0.18s ease;
}

.mini-link:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.mini-link.is-live {
  border-color: var(--live-soft);
  background: var(--live-soft);
  color: var(--live);
}
</style>
