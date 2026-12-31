<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { GithubRepoStats, WorkItem } from '@/types/portfolio';
import { CATEGORY_MAP, SHOW_STARS, getWorkIndexLabel } from '@/data/portfolio';
import { useOverlayFocus } from '@/composables/useOverlayFocus';
import { isImeComposing } from '@/utils/ime';
import BlueprintCover from './BlueprintCover.vue';

const props = defineProps<{
  work: WorkItem | null;
  works: WorkItem[];
  getRepoStats: (slug?: string) => GithubRepoStats | null;
}>();

const emit = defineEmits<{
  close: [];
  select: [work: WorkItem];
}>();

const copied = ref(false);
const showScreenshot = ref(true);
const screenshotFailed = ref(false);
const sheetEl = ref<HTMLElement | null>(null);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

const currentIndex = computed(() => {
  if (!props.work) return -1;
  return props.works.findIndex((w) => w.id === props.work?.id);
});

const prevWork = computed(() => {
  if (currentIndex.value < 0) return null;
  const idx = (currentIndex.value - 1 + props.works.length) % props.works.length;
  return props.works[idx];
});

const nextWork = computed(() => {
  if (currentIndex.value < 0) return null;
  const idx = (currentIndex.value + 1) % props.works.length;
  return props.works[idx];
});

const repoStats = computed(() => props.getRepoStats(props.work?.githubRepo));
const shareUrl = computed(() => props.work?.url || props.work?.github || '');
const screenshotSrc = computed(() => {
  const work = props.work;
  if (!work) return '';
  const i18n = work.screenshotI18n;
  if (i18n) {
    const raw = (document.documentElement.lang || navigator.language || '').toLowerCase();
    const base = raw.split('-')[0];
    if (base && i18n[base]) return i18n[base];
    if (raw && i18n[raw]) return i18n[raw];
  }
  return work.screenshot?.trim() || '';
});
const hasScreenshot = computed(() => Boolean(screenshotSrc.value && !screenshotFailed.value));

function onScreenshotError() {
  screenshotFailed.value = true;
  showScreenshot.value = false;
}

useOverlayFocus(() => Boolean(props.work), () => sheetEl.value, { focusSelector: '.close-btn' });

watch(
  () => props.work,
  () => {
    copied.value = false;
    showScreenshot.value = true;
    screenshotFailed.value = false;
  },
);

async function copyPrimaryUrl() {
  if (!shareUrl.value) return;
  try {
    await navigator.clipboard.writeText(shareUrl.value);
    copied.value = true;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    // ignore clipboard permission error
  }
}

function onKeydown(e: KeyboardEvent) {
  if (!props.work || isImeComposing(e)) return;
  if (e.key === 'Escape') {
    emit('close');
  } else if (e.key === 'ArrowLeft' && prevWork.value) {
    emit('select', prevWork.value);
  } else if (e.key === 'ArrowRight' && nextWork.value) {
    emit('select', nextWork.value);
  }
}

onMounted(() => window.addEventListener('keydown', onKeydown));
onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown);
  if (copyTimer) clearTimeout(copyTimer);
});
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-fade">
      <div
        v-if="work"
        class="drawer-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`${work.name} 规格详情`"
        @click.self="emit('close')"
      >
        <div ref="sheetEl" tabindex="-1" class="drawer-sheet">
          <!-- Sticky Drawer Header -->
          <div class="drawer-head">
            <div class="drawer-meta">
              <span class="drawer-num">SPEC // {{ getWorkIndexLabel(work.id) }}</span>
              <span class="drawer-sep">·</span>
              <span class="drawer-cat">{{ CATEGORY_MAP[work.category].label }}</span>
              <span v-if="work.url" class="drawer-live">
                <span class="status-led" aria-hidden="true" />
                <span>LIVE</span>
              </span>
            </div>

            <button type="button" class="close-btn" aria-label="关闭详情 (ESC)" @click="emit('close')">
              <kbd class="kbd-cap">ESC</kbd>
              <span class="close-x" aria-hidden="true">×</span>
            </button>
          </div>

          <!-- Scrollable Content -->
          <div class="drawer-scroll">
            <div class="drawer-cover">
              <img
                v-if="showScreenshot && hasScreenshot"
                :src="screenshotSrc"
                :alt="`${work.name} 实机截图`"
                class="drawer-shot-img"
                @error="onScreenshotError"
              />
              <BlueprintCover
                v-else
                :work="work"
                :index-label="getWorkIndexLabel(work.id)"
              />

              <div v-if="hasScreenshot" class="cover-switch" role="group" aria-label="切换预览图">
                <button
                  type="button"
                  class="cover-switch-btn"
                  :class="{ active: !showScreenshot }"
                  @click="showScreenshot = false"
                >
                  封面
                </button>
                <button
                  type="button"
                  class="cover-switch-btn"
                  :class="{ active: showScreenshot }"
                  @click="showScreenshot = true"
                >
                  实机截图
                </button>
              </div>
            </div>

            <div class="drawer-content">
              <div class="title-row">
                <h2 class="drawer-title">{{ work.name }}</h2>
                <span class="badge-pill">{{ work.badge }}</span>
              </div>

              <div v-if="repoStats" class="repo-telemetry">
                <span v-if="SHOW_STARS">★ {{ repoStats.stars }} Stars</span>
                <span>⑂ {{ repoStats.forks }} Forks</span>
                <span v-if="repoStats.language">◆ {{ repoStats.language }}</span>
              </div>

              <p class="drawer-desc">{{ work.description }}</p>

              <div v-if="work.highlights?.length" class="highlights-box">
                <div class="box-kicker">// KEY CAPABILITIES</div>
                <ul class="highlights-list">
                  <li v-for="(item, idx) in work.highlights" :key="idx">
                    <span class="bullet-idx">{{ String(idx + 1).padStart(2, '0') }}</span>
                    <span>{{ item }}</span>
                  </li>
                </ul>
              </div>

              <div v-if="work.notes" class="notes-box">
                <div class="notes-kicker">NOTES // 补充说明</div>
                <p class="notes-text">{{ work.notes }}</p>
              </div>

              <div class="meta-block">
                <div class="box-kicker">// STACK &amp; TAGS</div>
                <div class="tags-wrap">
                  <span v-for="s in work.stack" :key="`s-${s}`" class="mono-tag is-stack">{{ s }}</span>
                  <span v-for="t in work.tags" :key="`t-${t}`" class="mono-tag">#{{ t }}</span>
                </div>
              </div>

              <div class="drawer-actions">
                <a
                  v-if="work.url"
                  :href="work.url"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-signal"
                >
                  <span>在线体验 Live</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  v-if="work.github"
                  :href="work.github"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn"
                  :class="work.url ? 'btn-instrument' : 'btn-signal'"
                >
                  <span>GitHub 源码</span>
                  <span aria-hidden="true">↗</span>
                </a>
                <a
                  v-if="work.download"
                  :href="work.download"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-instrument"
                >
                  <span>下载 Release ↓</span>
                </a>
                <button
                  v-if="shareUrl"
                  type="button"
                  class="btn btn-ghost"
                  :class="{ 'is-copied': copied }"
                  aria-live="polite"
                  @click="copyPrimaryUrl"
                >
                  {{ copied ? '已复制链接 ✓' : '复制地址' }}
                </button>
              </div>
            </div>
          </div>

          <!-- Previous / Next Navigation Bar -->
          <div class="drawer-foot">
            <button
              v-if="prevWork"
              type="button"
              class="pager-btn"
              @click="emit('select', prevWork)"
            >
              <span class="pager-dir">← 上一个</span>
              <span class="pager-name">{{ prevWork.shortName || prevWork.name }}</span>
            </button>
            <button
              v-if="nextWork"
              type="button"
              class="pager-btn is-right"
              @click="emit('select', nextWork)"
            >
              <span class="pager-dir">下一个 →</span>
              <span class="pager-name">{{ nextWork.shortName || nextWork.name }}</span>
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: 120;
  background: var(--backdrop);
  display: flex;
  justify-content: flex-end;
}

@supports (backdrop-filter: blur(8px)) {
  @media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
    .drawer-backdrop {
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
  }
}

.drawer-sheet {
  width: 100%;
  max-width: 680px;
  height: 100%;
  background: var(--bg-elevated);
  border-left: 1px solid var(--border-strong);
  box-shadow: var(--shadow-modal);
  display: flex;
  flex-direction: column;
}

.drawer-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 1.35rem;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
  flex-shrink: 0;
}

.drawer-meta {
  display: inline-flex;
  align-items: center;
  gap: 0.48rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.drawer-num {
  color: var(--accent);
  font-weight: 700;
}

.drawer-live {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--live);
  background: var(--live-soft);
  padding: 0.14rem 0.45rem;
  border-radius: 4px;
  font-size: 0.64rem;
  font-weight: 700;
}

.close-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.25rem 0.4rem;
  border-radius: 6px;
  color: var(--text-muted);
  transition: color 0.16s ease;
}

.close-btn:hover {
  color: var(--accent);
}

.close-x {
  font-size: 1.35rem;
  line-height: 1;
}

.drawer-scroll {
  flex: 1;
  overflow-y: auto;
}

.drawer-cover {
  position: relative;
  background: var(--bg);
  border-bottom: 1px solid var(--border);
  aspect-ratio: 16 / 10;
  max-height: 360px;
  width: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.drawer-shot-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}

.cover-switch {
  position: absolute;
  right: 0.75rem;
  bottom: 0.75rem;
  z-index: 3;
  display: inline-flex;
  padding: 2px;
  border-radius: 6px;
  background: rgba(11, 12, 14, 0.76);
  border: 1px solid rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(8px);
}

.cover-switch-btn {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.22rem 0.56rem;
  border-radius: 4px;
  color: rgba(242, 241, 236, 0.76);
  transition: all 0.16s ease;
}

.cover-switch-btn:hover {
  color: #ffffff;
}

.cover-switch-btn.active {
  background: var(--accent);
  color: var(--accent-contrast);
}

.drawer-content {
  padding: 1.5rem 1.4rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

@media (min-width: 640px) {
  .drawer-content {
    padding: 1.75rem 2rem 2.25rem;
  }
}

.title-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem;
}

.drawer-title {
  font-size: clamp(1.35rem, 3vw, 1.75rem);
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.badge-pill {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.24rem 0.56rem;
  border-radius: 5px;
  background: var(--accent-soft);
  border: 1px solid var(--border-accent);
  color: var(--accent);
}

.repo-telemetry {
  display: flex;
  flex-wrap: wrap;
  gap: 0.9rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-secondary);
  padding: 0.55rem 0.8rem;
  border-radius: var(--radius-sm);
  background: var(--surface);
  border: 1px solid var(--border);
}

.drawer-desc {
  font-size: 0.94rem;
  color: var(--text-secondary);
  line-height: 1.75;
}

.box-kicker {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: var(--text-dim);
  margin-bottom: 0.65rem;
}

.highlights-box {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 1rem 1.15rem;
}

.highlights-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.highlights-list li {
  display: grid;
  grid-template-columns: 24px 1fr;
  gap: 0.55rem;
  font-size: 0.86rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.bullet-idx {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-weight: 700;
  color: var(--accent);
  padding-top: 0.18rem;
}

.notes-box {
  padding: 0.9rem 1.05rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  border-left: 3px solid var(--accent);
  background: var(--accent-soft);
}

.notes-kicker {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--accent);
  margin-bottom: 0.3rem;
}

.notes-text {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.tags-wrap {
  display: flex;
  flex-wrap: wrap;
  gap: 0.42rem;
}

.mono-tag.is-stack {
  color: var(--text);
  border-color: var(--border-strong);
}

.drawer-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.65rem;
  padding-top: 0.35rem;
}

.drawer-actions .is-copied {
  color: var(--live);
  border-color: var(--live);
  animation: copyPop 0.28s var(--ease-ui);
}

@keyframes copyPop {
  0% {
    transform: scale(0.94);
  }
  60% {
    transform: scale(1.03);
  }
  100% {
    transform: scale(1);
  }
}

.drawer-foot {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.75rem;
  padding: 0.85rem 1.35rem;
  border-top: 1px solid var(--border);
  background: var(--surface);
  flex-shrink: 0;
}

.pager-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.12rem;
  padding: 0.45rem 0.65rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  transition: border-color 0.16s ease;
  min-width: 0;
}

.pager-btn:hover {
  border-color: var(--accent);
}

.pager-btn.is-right {
  align-items: flex-end;
  text-align: right;
}

.pager-dir {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  color: var(--text-dim);
}

.pager-name {
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Transitions */
.drawer-fade-enter-active,
.drawer-fade-leave-active {
  transition: opacity 0.24s ease;
}

.drawer-fade-enter-active .drawer-sheet,
.drawer-fade-leave-active .drawer-sheet {
  transition: transform 0.3s var(--ease-out-expo);
}

.drawer-fade-enter-from,
.drawer-fade-leave-to {
  opacity: 0;
}

.drawer-fade-enter-from .drawer-sheet,
.drawer-fade-leave-to .drawer-sheet {
  transform: translateX(36px);
}
</style>
