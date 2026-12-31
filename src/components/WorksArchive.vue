<script setup lang="ts">
import { computed, ref } from 'vue';
import type { GithubRepoStats, WorkCategory, WorkItem } from '@/types/portfolio';
import { CATEGORIES, CATEGORY_MAP, SHOW_STARS, getWorkIndexLabel } from '@/data/portfolio';
import { handleTablistKeydown } from '@/utils/tablist';
import { isImeComposing, isPlainEnter } from '@/utils/ime';
import BlueprintCover from './BlueprintCover.vue';

const props = defineProps<{
  works: WorkItem[];
  getRepoStats: (slug?: string) => GithubRepoStats | null;
}>();

const emit = defineEmits<{
  select: [work: WorkItem];
}>();

const activeCategory = ref<WorkCategory | 'all'>('all');
const query = ref('');
const viewMode = ref<'grid' | 'table'>('grid');
const searchInputRef = ref<HTMLInputElement | null>(null);

const categoryCounts = computed(() => {
  const counts: Record<string, number> = { all: props.works.length };
  for (const work of props.works) {
    counts[work.category] = (counts[work.category] ?? 0) + 1;
  }
  return counts;
});

const filteredWorks = computed(() => {
  const q = query.value.trim().toLowerCase();
  return props.works.filter((work) => {
    if (activeCategory.value !== 'all' && work.category !== activeCategory.value) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      work.name,
      work.shortName ?? '',
      work.summary,
      work.description,
      work.badge,
      ...work.tags,
      ...work.stack,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
});

function getPrimaryUrl(work: WorkItem): string | null {
  return work.url || work.github || work.download || null;
}

function getPrimaryLabel(work: WorkItem): string {
  if (work.url) return '在线体验';
  if (work.github) return 'GitHub 源码';
  if (work.download) return '下载发布版';
  return '查看详情';
}

function openPrimary(work: WorkItem) {
  const target = getPrimaryUrl(work);
  if (target) {
    window.open(target, '_blank', 'noopener,noreferrer');
  } else {
    emit('select', work);
  }
}

function resetFilters() {
  activeCategory.value = 'all';
  query.value = '';
}

function focusSearch() {
  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  searchInputRef.value?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
  searchInputRef.value?.focus({ preventScroll: true });
}

function onSearchKeydown(e: KeyboardEvent) {
  if (isImeComposing(e)) return;
  if (e.key === 'Escape' && query.value) {
    e.preventDefault();
    query.value = '';
  }
}

function onRowKeydown(e: KeyboardEvent, work: WorkItem) {
  if (isImeComposing(e)) return;
  if (isPlainEnter(e) || e.key === ' ') {
    e.preventDefault();
    openPrimary(work);
  }
}

defineExpose({ focusSearch });
</script>

<template>
  <section id="archive" class="section-block archive-section">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="section-kicker">SECTION 02 // COMPLETE CATALOG</div>
          <h2 class="section-title">全量作品归档</h2>
        </div>
        <p class="section-desc">
          收录全部 {{ works.length }} 个开源项目、独立软件与技术沉淀。支持按工程域筛选、关键字即时检索，或切换为高密度工程规格表快速扫视。
        </p>
      </div>

      <!-- Filter + Search + View Mode Control Bar -->
      <div class="control-bar">
        <div class="cat-tabs" role="tablist" aria-label="按工程领域筛选">
          <button
            v-for="(cat, idx) in CATEGORIES"
            :key="cat.id"
            type="button"
            role="tab"
            :aria-selected="activeCategory === cat.id"
            class="cat-tab"
            :class="{ active: activeCategory === cat.id }"
            @click="activeCategory = cat.id"
            @keydown="handleTablistKeydown($event, idx, CATEGORIES.length, (next) => (activeCategory = CATEGORIES[next].id))"
          >
            <span class="cat-label">{{ cat.label }}</span>
            <span class="cat-count">{{ categoryCounts[cat.id] ?? 0 }}</span>
          </button>
        </div>

        <div class="control-right">
          <div class="search-box">
            <svg class="search-icon" viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="9" cy="9" r="6" />
              <path d="m14 14 4 4" stroke-linecap="round" />
            </svg>
            <input
              ref="searchInputRef"
              v-model="query"
              type="text"
              enterkeyhint="search"
              placeholder="搜索项目、技术栈、标签..."
              aria-label="搜索作品（按 Esc 清空）"
              class="search-input"
              @keydown="onSearchKeydown"
            />
            <kbd v-if="!query" class="kbd-cap search-kbd">/</kbd>
            <button v-else type="button" class="clear-btn" aria-label="清空搜索" @click="query = ''">×</button>
          </div>

          <div class="view-switch" role="group" aria-label="切换展示视图">
            <button
              type="button"
              class="view-btn"
              :class="{ active: viewMode === 'grid' }"
              title="画廊卡片视图"
              @click="viewMode = 'grid'"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor">
                <rect x="1.5" y="1.5" width="5.5" height="5.5" rx="1.2" />
                <rect x="9" y="1.5" width="5.5" height="5.5" rx="1.2" />
                <rect x="1.5" y="9" width="5.5" height="5.5" rx="1.2" />
                <rect x="9" y="9" width="5.5" height="5.5" rx="1.2" />
              </svg>
              <span>卡片</span>
            </button>
            <button
              type="button"
              class="view-btn"
              :class="{ active: viewMode === 'table' }"
              title="工程规格表视图"
              @click="viewMode = 'table'"
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6">
                <path d="M2 4h12M2 8h12M2 12h12" stroke-linecap="round" />
              </svg>
              <span>规格表</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Grid Gallery View -->
      <div v-if="filteredWorks.length && viewMode === 'grid'" class="works-grid">
        <article
          v-for="(work, idx) in filteredWorks"
          :key="work.id"
          class="work-card"
          :style="{ '--i': idx }"
        >
          <div class="card-media">
            <BlueprintCover :work="work" :index-label="getWorkIndexLabel(work.id)" />
            <div class="media-badges">
              <span class="index-pill">{{ getWorkIndexLabel(work.id) }}</span>
              <span v-if="work.url" class="kind-pill is-live">
                <span class="status-led" aria-hidden="true" />
                <span>LIVE</span>
              </span>
              <span v-else class="kind-pill">OSS</span>
            </div>
          </div>

          <div class="card-body">
            <div class="card-top-meta">
              <span class="card-cat">{{ CATEGORY_MAP[work.category].code }} · {{ work.badge }}</span>
              <span v-if="SHOW_STARS && getRepoStats(work.githubRepo)" class="card-stars">
                ★ {{ getRepoStats(work.githubRepo)?.stars }}
              </span>
            </div>

            <h3 class="card-title">
              <a
                v-if="getPrimaryUrl(work)"
                :href="getPrimaryUrl(work)!"
                target="_blank"
                rel="noopener noreferrer"
                class="card-primary-link"
                :title="`${work.name} — 点击直接进入${getPrimaryLabel(work)}`"
                :aria-label="`${work.name}，直接进入${getPrimaryLabel(work)}`"
              >
                {{ work.name }}
              </a>
              <button
                v-else
                type="button"
                class="card-primary-link"
                :aria-label="`查看 ${work.name} 规格详情`"
                @click="emit('select', work)"
              >
                {{ work.name }}
              </button>
            </h3>
            <p class="card-desc">{{ work.summary }}</p>

            <div class="card-footer">
              <div class="card-tags">
                <span v-for="tag in work.tags.slice(0, 3)" :key="tag" class="mono-tag">{{ tag }}</span>
              </div>
              <div class="card-actions">
                <button
                  type="button"
                  class="card-detail-btn"
                  title="查看详情与简介"
                  :aria-label="`查看 ${work.name} 规格详情`"
                  @click.stop="emit('select', work)"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <path d="M2.2 12s3.5-6.5 9.8-6.5S21.8 12 21.8 12s-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                </button>
                <span class="card-arrow" aria-hidden="true">↗</span>
              </div>
            </div>
          </div>
        </article>
      </div>

      <!-- Swiss Spec-Table View -->
      <div v-else-if="filteredWorks.length && viewMode === 'table'" class="spec-table-wrap">
        <table class="spec-table">
          <thead>
            <tr>
              <th>NO.</th>
              <th>作品名称与简介</th>
              <th>工程域</th>
              <th>核心技术</th>
              <th>状态 / 热度</th>
              <th class="col-right">操作</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="work in filteredWorks"
              :key="work.id"
              tabindex="0"
              class="spec-row"
              :title="getPrimaryUrl(work) ? `点击或按 Enter 进入${getPrimaryLabel(work)}` : '按 Enter 查看详情'"
              :aria-label="`${work.name} — ${getPrimaryLabel(work)}`"
              @click="openPrimary(work)"
              @keydown="onRowKeydown($event, work)"
            >
              <td class="cell-num">{{ getWorkIndexLabel(work.id) }}</td>
              <td class="cell-main">
                <div class="row-title">{{ work.name }}</div>
                <div class="row-sub">{{ work.summary }}</div>
              </td>
              <td class="cell-cat">
                <span class="mono-tag">{{ CATEGORY_MAP[work.category].shortLabel }}</span>
              </td>
              <td class="cell-stack">
                <div class="row-tags">
                  <span v-for="s in work.stack.slice(0, 3)" :key="s" class="mono-tag">{{ s }}</span>
                </div>
              </td>
              <td class="cell-status">
                <span v-if="work.url" class="table-live">
                  <span class="status-led" aria-hidden="true" />
                  <span>LIVE</span>
                </span>
                <span v-else class="table-oss">{{ work.badge }}</span>
                <span v-if="SHOW_STARS && getRepoStats(work.githubRepo)" class="table-stars">
                  ★ {{ getRepoStats(work.githubRepo)?.stars }}
                </span>
              </td>
              <td class="col-right">
                <div class="table-actions">
                  <button
                    type="button"
                    class="table-detail-btn"
                    title="查看详情与简介"
                    :aria-label="`查看 ${work.name} 规格详情`"
                    @click.stop="emit('select', work)"
                  >
                    <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M2.2 12s3.5-6.5 9.8-6.5S21.8 12 21.8 12s-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                    <span>详情</span>
                  </button>
                  <a
                    v-if="getPrimaryUrl(work)"
                    :href="getPrimaryUrl(work)!"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="table-open"
                    :aria-label="`直接进入 ${work.name} ${getPrimaryLabel(work)}`"
                    @click.stop
                  >
                    {{ work.url ? '访问 ↗' : '仓库 ↗' }}
                  </a>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Empty State -->
      <div v-else class="empty-state">
        <div class="empty-code">0 MATCHES // QUERY "{{ query }}"</div>
        <p class="empty-text">当前筛选条件下没有找到匹配的作品。</p>
        <button type="button" class="btn btn-instrument" @click="resetFilters">重置筛选条件</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.archive-section {
  border-top: 1px solid var(--border);
}

.control-bar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.75rem;
}

.cat-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.cat-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 0.8rem;
  font-weight: 500;
  transition: all 0.18s ease;
}

.cat-tab:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.cat-tab.active {
  background: var(--accent-soft);
  border-color: var(--accent);
  color: var(--accent);
  font-weight: 600;
}

.cat-count {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  opacity: 0.78;
}

.control-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.65rem;
  flex: 1;
  justify-content: flex-end;
  min-width: 0;
  width: 100%;
}

@media (min-width: 768px) {
  .control-right {
    width: auto;
    min-width: 260px;
  }
}

.search-box {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  max-width: 310px;
  min-width: 200px;
  height: 38px;
  padding: 0 0.6rem 0 0.75rem;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border-strong);
  transition: border-color 0.18s ease;
}

.search-box:focus-within {
  border-color: var(--accent);
}

.search-icon {
  color: var(--text-dim);
  flex-shrink: 0;
  margin-right: 0.5rem;
}

.search-input {
  width: 100%;
  font-size: 0.82rem;
  color: var(--text);
  border-radius: 4px;
}

.search-input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.search-input::placeholder {
  color: var(--text-dim);
}

.search-kbd {
  flex-shrink: 0;
}

.clear-btn {
  font-size: 1.05rem;
  line-height: 1;
  padding: 0.15rem 0.35rem;
  color: var(--text-muted);
}

.clear-btn:hover {
  color: var(--accent);
}

.view-switch {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  border-radius: var(--radius-sm);
  padding: 3px;
  height: 38px;
}

.view-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0 0.65rem;
  border-radius: 5px;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.view-btn.active {
  background: var(--accent);
  color: var(--accent-contrast);
  font-weight: 700;
}

/* Gallery grid */
.works-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(310px, 1fr));
  gap: 1.25rem;
}

@media (max-width: 480px) {
  .works-grid {
    grid-template-columns: 1fr;
  }
}

.work-card {
  position: relative;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  box-shadow: var(--specular), var(--shadow-card);
  content-visibility: auto;
  contain-intrinsic-size: auto 380px;
  animation: revealUp 0.34s var(--ease-ui) both;
  animation-delay: calc(min(var(--i, 0), 9) * 26ms);
  transition:
    transform 0.24s var(--ease-ui),
    border-color 0.2s ease;
}

.work-card:hover,
.work-card:focus-within {
  transform: translateY(-3px);
  border-color: var(--accent);
}

.work-card:hover:not(:has(.card-detail-btn:hover)) :deep(.bp-img) {
  transform: scale(1.03);
}

.work-card:hover .card-arrow {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
  transform: translate(2px, -2px);
}

.work-card:has(.card-detail-btn:hover) .card-arrow,
.work-card:has(.card-detail-btn:focus-visible) .card-arrow {
  background: var(--bg-elevated);
  border-color: var(--border-strong);
  color: var(--text-muted);
  transform: none;
}

.card-primary-link {
  color: inherit;
  text-decoration: none;
  text-align: left;
}

.card-primary-link:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-radius: 4px;
}

.card-primary-link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
}

.card-media {
  position: relative;
  aspect-ratio: 16 / 10;
  border-bottom: 1px solid var(--border);
  overflow: hidden;
}

.media-badges {
  position: absolute;
  top: 0.65rem;
  left: 0.65rem;
  right: 0.65rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}

.index-pill,
.kind-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  padding: 0.2rem 0.48rem;
  border-radius: 5px;
  background: rgba(11, 12, 14, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f2f1ec;
  backdrop-filter: blur(8px);
}

.kind-pill.is-live {
  border-color: rgba(34, 197, 94, 0.45);
  color: #4ade80;
}

.card-body {
  padding: 1.1rem 1.15rem 1.15rem;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.card-top-meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.06em;
  color: var(--text-dim);
  margin-bottom: 0.45rem;
}

.card-stars {
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.card-title {
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.3;
  margin-bottom: 0.45rem;
}

.card-desc {
  font-size: 0.84rem;
  color: var(--text-muted);
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  flex: 1;
}

.card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 0.8rem;
  border-top: 1px solid var(--border);
}

.card-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.card-actions {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  flex-shrink: 0;
}

.card-detail-btn {
  position: relative;
  z-index: 2;
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--text-muted);
  flex-shrink: 0;
  transition:
    border-color 0.18s ease,
    color 0.18s ease,
    background-color 0.18s ease,
    transform 0.18s var(--ease-out-expo);
}

.card-detail-btn:hover,
.card-detail-btn:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
  transform: translateY(-1px);
}

.card-arrow {
  width: 28px;
  height: 28px;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
  flex-shrink: 0;
  transition: all 0.2s var(--ease-out-expo);
}

/* Spec Table View */
.spec-table-wrap {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  overflow-x: auto;
  box-shadow: var(--specular), var(--shadow-card);
}

.spec-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.spec-table th {
  text-align: left;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-dim);
  padding: 0.85rem 1rem;
  border-bottom: 1px solid var(--border-strong);
  background: var(--bg-elevated);
}

.spec-row {
  cursor: pointer;
  border-bottom: 1px solid var(--border);
  transition: background-color 0.15s ease;
}

.spec-row:last-child {
  border-bottom: none;
}

.spec-row:hover,
.spec-row:focus-visible {
  background: var(--surface-hover);
}

.spec-row:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

.spec-table td {
  padding: 0.9rem 1rem;
  vertical-align: middle;
}

.cell-num {
  position: relative;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--accent);
  font-weight: 700;
  width: 56px;
}

.cell-num::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  width: 2px;
  height: 18px;
  border-radius: 0 2px 2px 0;
  background: var(--border-strong);
  opacity: 0.5;
  transform: translateY(-50%);
  transition:
    height 0.22s var(--ease-ui),
    opacity 0.22s ease,
    background-color 0.22s ease;
}

.spec-row:hover .cell-num::before,
.spec-row:focus-visible .cell-num::before {
  height: calc(100% - 14px);
  opacity: 1;
  background: var(--accent);
}

.row-title {
  font-size: 0.94rem;
  font-weight: 700;
  margin-bottom: 0.18rem;
}

.row-sub {
  font-size: 0.78rem;
  color: var(--text-muted);
  max-width: 44ch;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.cell-status {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  white-space: nowrap;
}

.table-live {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  color: var(--live);
  font-weight: 700;
  margin-right: 0.5rem;
}

.table-oss {
  color: var(--text-muted);
  margin-right: 0.5rem;
}

.table-stars {
  color: var(--text-dim);
}

.col-right {
  text-align: right;
  white-space: nowrap;
}

.table-actions {
  display: inline-flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.4rem;
}

.table-detail-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.28rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 600;
  padding: 0.3rem 0.56rem;
  border-radius: 5px;
  border: 1px solid var(--border-strong);
  background: var(--bg-elevated);
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.table-detail-btn:hover,
.table-detail-btn:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.table-open {
  display: inline-flex;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  padding: 0.3rem 0.65rem;
  border-radius: 5px;
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
  transition: all 0.16s ease;
}

.table-open:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.empty-state {
  text-align: center;
  padding: 4rem 1.5rem;
  background: var(--surface);
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius-md);
}

.empty-code {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--accent);
  margin-bottom: 0.55rem;
}

.empty-text {
  font-size: 0.9rem;
  color: var(--text-muted);
  margin-bottom: 1.25rem;
}
</style>
