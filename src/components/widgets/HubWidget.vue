<script setup lang="ts">
import { computed, ref } from 'vue';
import { handleTablistKeydown } from '@/utils/tablist';

type FilterId = 'all' | 'ai-agent' | 'dev-tools' | 'system-net';

interface SampleRepo {
  fullName: string;
  category: Exclude<FilterId, 'all'>;
  stars: number;
  desc: string;
}

const FILTERS: Array<{ id: FilterId; label: string }> = [
  { id: 'all', label: '全部 8 域' },
  { id: 'ai-agent', label: 'Agent' },
  { id: 'dev-tools', label: '开发工具' },
  { id: 'system-net', label: '系统 / 网络' },
];

const SAMPLES: SampleRepo[] = [
  {
    fullName: 'ccch1mneyyy/dsh-Go',
    category: 'ai-agent',
    stars: 81713,
    desc: '把 DeepSeek Harness 装进手机，免 Root 本机运行',
  },
  {
    fullName: 'azakhary/humanoit',
    category: 'dev-tools',
    stars: 8242,
    desc: '浏览器内完成面部雕塑、纸样服装与动画',
  },
  {
    fullName: 'horizon-rust/horizon',
    category: 'system-net',
    stars: 16205,
    desc: 'Rust 从零重写体素沙盒，启动快 3.5 倍',
  },
  {
    fullName: 'wrong-nebula/sculta',
    category: 'ai-agent',
    stars: 40318,
    desc: '1.7MB 纯 Rust 3D 引擎替代 953MB Blender',
  },
  {
    fullName: 'bailicode/baili-desk',
    category: 'dev-tools',
    stars: 62,
    desc: '本地优先开源桌面工作台，模块按需插拔',
  },
];

const activeFilter = ref<FilterId>('all');

const visibleRepos = computed(() =>
  activeFilter.value === 'all'
    ? SAMPLES.slice(0, 3)
    : SAMPLES.filter((repo) => repo.category === activeFilter.value).slice(0, 3),
);

function formatStars(stars: number): string {
  return stars.toLocaleString('en-US');
}
</script>

<template>
  <div class="hb-panel" @click.stop>
    <div class="hb-top">
      <div class="hb-filters" role="tablist" aria-label="Hub 开源领域筛选">
        <button
          v-for="(item, idx) in FILTERS"
          :key="item.id"
          type="button"
          role="tab"
          :aria-selected="activeFilter === item.id"
          class="hb-pill"
          :class="{ active: activeFilter === item.id }"
          @click="activeFilter = item.id"
          @keydown="handleTablistKeydown($event, idx, FILTERS.length, (next) => (activeFilter = FILTERS[next].id))"
        >
          {{ item.label }}
        </button>
      </div>
      <span class="hb-badge">152 OSS · STATIC</span>
    </div>

    <ul class="hb-list" role="region" aria-label="精选开源仓库快照">
      <li v-for="repo in visibleRepos" :key="repo.fullName" class="hb-row">
        <div class="hb-row-head">
          <code class="hb-name">{{ repo.fullName }}</code>
          <span class="hb-stars">★ {{ formatStars(repo.stars) }}</span>
        </div>
        <p class="hb-desc">{{ repo.desc }}</p>
      </li>
    </ul>

    <div class="hb-foot">
      <span class="hb-dot" aria-hidden="true" />
      <span class="hb-note">期号倒序 · 静态快照零限流 · 每周自动刷新 Star</span>
    </div>
  </div>
</template>

<style scoped>
.hb-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.68rem;
  font-family: var(--font-mono);
}

.hb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.hb-filters {
  display: inline-flex;
  gap: 0.28rem;
  flex-wrap: wrap;
}

.hb-pill {
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.22rem 0.5rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.hb-pill:hover {
  color: var(--text);
  border-color: var(--border-strong);
}

.hb-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.hb-badge {
  font-size: 0.6rem;
  font-weight: 700;
  color: var(--live);
  background: var(--live-soft);
  padding: 0.15rem 0.42rem;
  border-radius: 4px;
  white-space: nowrap;
}

.hb-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.34rem;
}

.hb-row {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.46rem 0.66rem;
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.hb-row-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
}

.hb-name {
  font-size: 0.7rem;
  font-weight: 700;
  color: var(--accent);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hb-stars {
  font-size: 0.62rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  flex-shrink: 0;
}

.hb-desc {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  color: var(--text-secondary);
  line-height: 1.4;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hb-foot {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.6rem;
  color: var(--text-dim);
}

.hb-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--live);
  flex-shrink: 0;
}
</style>
