<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue';
import type { GithubRepoStats, WorkItem } from '@/types/portfolio';
import { CATEGORY_MAP, SHOW_STARS } from '@/data/portfolio';
import { useOverlayFocus } from '@/composables/useOverlayFocus';
import { handleTablistKeydown } from '@/utils/tablist';
import { uiIconMarkup, type UiIconSlug } from '@/utils/uiIcons';
import BailiWorkWidget from './widgets/BailiWorkWidget.vue';
import BailicodeSkillWidget from './widgets/BailicodeSkillWidget.vue';
import LanBeamWidget from './widgets/LanBeamWidget.vue';
import HubWidget from './widgets/HubWidget.vue';
import WinCleanerWidget from './widgets/WinCleanerWidget.vue';
import K1sWidget from './widgets/K1sWidget.vue';
import PicslimWidget from './widgets/PicslimWidget.vue';
import LexiloopWidget from './widgets/LexiloopWidget.vue';

const props = defineProps<{
  works: WorkItem[];
  totalWorksCount: number;
  getRepoStats: (slug?: string) => GithubRepoStats | null;
}>();

const emit = defineEmits<{
  select: [work: WorkItem];
  runTerminal: [command: string];
}>();

const activeIdx = ref(0);
const indexListRef = ref<HTMLElement | null>(null);
const failedShots = ref<Record<string, boolean>>({});
const lightboxWork = ref<WorkItem | null>(null);
const lightboxEl = ref<HTMLElement | null>(null);

function screenshotSrc(work: WorkItem): string {
  const i18n = work.screenshotI18n;
  if (i18n) {
    const raw = (document.documentElement.lang || navigator.language || '').toLowerCase();
    const base = raw.split('-')[0];
    if (base && i18n[base]) return i18n[base];
    if (raw && i18n[raw]) return i18n[raw];
  }
  return work.screenshot?.trim() || '';
}

function hasShot(work: WorkItem): boolean {
  return Boolean(screenshotSrc(work) && !failedShots.value[work.id]);
}

function onShotError(work: WorkItem) {
  failedShots.value[work.id] = true;
  if (lightboxWork.value?.id === work.id) lightboxWork.value = null;
}

function onLightboxError() {
  if (lightboxWork.value) onShotError(lightboxWork.value);
}

const lightboxSrc = computed(() => (lightboxWork.value ? screenshotSrc(lightboxWork.value) : ''));

function openLightbox(work: WorkItem) {
  if (!hasShot(work)) return;
  lightboxWork.value = work;
}

function closeLightbox() {
  lightboxWork.value = null;
}

function onLightboxKeydown(e: KeyboardEvent) {
  if (!lightboxWork.value) return;
  if (e.key === 'Escape') {
    e.stopPropagation();
    closeLightbox();
  }
}

useOverlayFocus(() => Boolean(lightboxWork.value), () => lightboxEl.value, {
  focusSelector: '.lightbox-close',
});

onMounted(() => window.addEventListener('keydown', onLightboxKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onLightboxKeydown));

function ensureActiveVisible() {
  const list = indexListRef.value;
  if (!list || list.scrollWidth <= list.clientWidth) return;
  const active = list.querySelector<HTMLElement>('[aria-selected="true"]');
  if (!active) return;
  const left = active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  list.scrollTo({ left: Math.max(0, left), behavior: reduceMotion ? 'auto' : 'smooth' });
}

function selectIndex(next: number) {
  const total = props.works.length;
  if (total <= 0) return;
  activeIdx.value = ((next % total) + total) % total;
  void nextTick(ensureActiveVisible);
}

function stepIndex(delta: number) {
  selectIndex(activeIdx.value + delta);
}

function linkLabel(work: WorkItem): string {
  if (work.id === 'bailicode-skill') return '在线文档';
  return work.category === 'desktop' ? '在线手册' : '在线版';
}

function icon(slug: UiIconSlug, uid: string): string {
  return uiIconMarkup(slug, uid);
}

function onDeckKeydown(e: KeyboardEvent) {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const target = e.target instanceof HTMLElement ? e.target : null;
  const tag = target?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || target?.isContentEditable) return;
  const num = Number(e.key);
  if (Number.isInteger(num) && num >= 1 && num <= props.works.length) {
    selectIndex(num - 1);
  }
}
</script>

<template>
  <section id="featured" class="section-block">
    <div class="container">
      <div class="section-head">
        <div>
          <div class="section-kicker">SECTION 01 // INTERACTIVE LAB</div>
          <h2 class="section-title">精选代表作 · 实机预览</h2>
        </div>
        <p class="section-desc">
          挑出横跨全能桌面工作台、局域网离线传输、AI 编程工作流与开源策展索引的 {{ works.length }} 个代表作，右侧直出高清实机截图，点击即可放大查看细节；截图缺失时自动回退为可交互的微缩仪器面板。
        </p>
      </div>

      <div class="deck" @keydown="onDeckKeydown">
        <aside class="deck-index" aria-label="精选代表作索引">
          <div class="index-head">
            <span>MODULE DECK</span>
            <span>{{ String(works.length).padStart(2, '0') }} / {{ String(works.length).padStart(2, '0') }}</span>
          </div>
          <div ref="indexListRef" class="index-list" role="tablist" aria-label="代表作切换">
            <button
              v-for="(work, idx) in works"
              :id="`featured-tab-${idx}`"
              :key="work.id"
              type="button"
              role="tab"
              class="idx"
              :aria-selected="activeIdx === idx"
              :aria-controls="`featured-panel-${idx}`"
              :tabindex="activeIdx === idx ? 0 : -1"
              @click="selectIndex(idx)"
              @keydown="handleTablistKeydown($event, idx, works.length, selectIndex)"
            >
              <span class="idx-no">{{ String(idx + 1).padStart(2, '0') }}</span>
              <span class="idx-main">
                <span class="idx-name">{{ work.name }}</span>
                <span class="idx-meta">{{ CATEGORY_MAP[work.category].shortLabel }} · {{ work.badge }}</span>
              </span>
              <span v-if="SHOW_STARS && getRepoStats(work.githubRepo)" class="idx-star">
                ★ {{ getRepoStats(work.githubRepo)?.stars }}
              </span>
            </button>
          </div>
          <div class="index-foot">
            <span class="pager">
              <button type="button" class="pager-btn" aria-label="上一个代表作" @click="stepIndex(-1)">‹</button>
              <span class="pager-count">
                <b>{{ String(activeIdx + 1).padStart(2, '0') }}</b> / {{ String(works.length).padStart(2, '0') }}
              </span>
              <button type="button" class="pager-btn" aria-label="下一个代表作" @click="stepIndex(1)">›</button>
            </span>
            <span class="hint"><kbd>↑</kbd><kbd>↓</kbd> 或 <kbd>1</kbd>–<kbd>{{ works.length }}</kbd></span>
          </div>
        </aside>

        <div class="deck-stage">
          <div class="stage-panels">
            <article
              v-for="(work, idx) in works"
              :id="`featured-panel-${idx}`"
              :key="work.id"
              class="stage-panel"
              :class="{ 'is-active': activeIdx === idx }"
              role="tabpanel"
              :aria-labelledby="`featured-tab-${idx}`"
              :inert="activeIdx !== idx"
            >
              <div class="stage-top">
                <div class="stage-id">
                  <span class="mod-code">MOD-0{{ idx + 1 }}</span>
                  <span v-if="idx === 0" class="spotlight-pill">★ 首推</span>
                  <span class="mod-sep">//</span>
                  <span>{{ CATEGORY_MAP[work.category].shortLabel }}</span>
                  <span class="mod-badge">{{ work.badge }}</span>
                </div>
                <div class="stage-actions">
                  <span v-if="SHOW_STARS && getRepoStats(work.githubRepo)" class="star-chip" title="GitHub 实时 Stars">
                    ★ {{ getRepoStats(work.githubRepo)?.stars }}
                  </span>
                  <a
                    v-if="work.url"
                    :href="work.url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="icon-link is-live"
                    :aria-label="`打开 ${work.name} ${linkLabel(work)}`"
                    :title="linkLabel(work)"
                  >
                    <span
                      class="icon-glyph"
                      aria-hidden="true"
                      v-html="icon('globe', `${work.id}-web`)"
                    />
                  </a>
                  <a
                    v-if="work.download"
                    :href="work.download"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="icon-link"
                    :aria-label="`下载 ${work.name}`"
                    :title="`下载 ${work.name}`"
                  >
                    <span
                      class="icon-glyph"
                      aria-hidden="true"
                      v-html="icon('download', `${work.id}-dl`)"
                    />
                  </a>
                  <a
                    v-if="work.github"
                    :href="work.github"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="icon-link"
                    :aria-label="`在 GitHub 查看 ${work.name}`"
                    title="GitHub 源码"
                  >
                    <span
                      class="icon-glyph"
                      aria-hidden="true"
                      v-html="icon('social-github', `${work.id}-gh`)"
                    />
                  </a>
                  <button
                    type="button"
                    class="detail-link"
                    :aria-label="`查看 ${work.name} 规格详情`"
                    :title="`查看 ${work.name} 规格详情`"
                    @click="emit('select', work)"
                  >
                    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M2.2 12s3.5-6.5 9.8-6.5S21.8 12 21.8 12s-3.5 6.5-9.8 6.5S2.2 12 2.2 12Z" />
                      <circle cx="12" cy="12" r="3" />
                    </svg>
                  </button>
                </div>
              </div>

              <div class="stage-intro">
                <h3 class="stage-title">
                  <button type="button" class="stage-title-btn" @click="emit('select', work)">
                    {{ work.name }}
                  </button>
                </h3>
                <p class="stage-summary">{{ work.summary }}</p>
              </div>

              <!-- Real product screenshot with click-to-zoom lightbox -->
              <div class="stage-visual">
                <button
                  v-if="hasShot(work)"
                  type="button"
                  class="stage-shot"
                  :aria-label="`放大查看 ${work.name} 实机截图`"
                  :title="`${work.name} 实机截图 · 点击放大`"
                  @click="openLightbox(work)"
                >
                  <img
                    :src="screenshotSrc(work)"
                    :alt="`${work.name} 实机截图`"
                    class="stage-shot-img"
                    :loading="activeIdx === idx ? 'eager' : 'lazy'"
                    decoding="async"
                    @error="onShotError(work)"
                  />
                  <span class="stage-shot-badge" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <circle cx="11" cy="11" r="7" />
                      <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
                    </svg>
                    <span>点击放大</span>
                  </span>
                </button>

                <!-- Fallback: playable micro-instrument viewport -->
                <div v-else class="stage-widget">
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
              </div>

              <div class="stage-foot">
                <div class="stage-stack">
                  <span v-for="tech in work.stack" :key="tech" class="mono-tag">{{ tech }}</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </div>
  </section>

  <Teleport to="body">
    <Transition name="lightbox-fade">
      <div
        v-if="lightboxWork"
        class="lightbox-backdrop"
        role="dialog"
        aria-modal="true"
        :aria-label="`${lightboxWork.name} 实机截图预览`"
        @click.self="closeLightbox"
      >
        <figure ref="lightboxEl" tabindex="-1" class="lightbox-shell">
          <figcaption class="lightbox-head">
            <div class="lightbox-meta">
              <span class="lightbox-kicker">SCREENSHOT // {{ lightboxWork.shortName || lightboxWork.name }}</span>
              <span class="lightbox-hint">ESC 或点击空白处关闭</span>
            </div>
            <button type="button" class="lightbox-close" aria-label="关闭预览 (ESC)" @click="closeLightbox">
              <kbd class="lightbox-kbd">ESC</kbd>
              <span class="lightbox-x" aria-hidden="true">×</span>
            </button>
          </figcaption>
          <div class="lightbox-stage">
            <img
              :src="lightboxSrc"
              :alt="`${lightboxWork.name} 实机截图`"
              class="lightbox-img"
              decoding="async"
              @error="onLightboxError"
            />
          </div>
        </figure>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.deck {
  display: grid;
  grid-template-columns: 320px minmax(0, 1fr);
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--specular), var(--shadow-card);
  overflow: hidden;
  min-height: 560px;
}

/* 左侧索引 */
.deck-index {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--border);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.018), transparent 40%);
  min-width: 0;
}

.index-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 18px 20px 14px;
  border-bottom: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  color: var(--text-dim);
}

.index-head span:last-child {
  color: var(--accent);
  font-weight: 700;
}

.index-list {
  display: flex;
  flex-direction: column;
  flex: 1;
}

.idx {
  position: relative;
  display: grid;
  grid-template-columns: 34px minmax(0, 1fr) auto;
  align-items: center;
  gap: 10px;
  text-align: left;
  padding: 18px 18px 18px 20px;
  border-bottom: 1px solid var(--border);
  transition:
    background-color var(--dur-move) ease,
    padding-left var(--dur-move) var(--ease-out-expo);
}

.idx::before {
  content: '';
  position: absolute;
  left: 0;
  top: 14px;
  bottom: 14px;
  width: 2px;
  background: var(--accent);
  transform: scaleY(0);
  transform-origin: center;
  transition: transform var(--dur-move) var(--ease-out-expo);
}

.idx:hover {
  background: rgba(255, 255, 255, 0.025);
  padding-left: 24px;
}

.idx:hover::before {
  transform: scaleY(0.4);
}

.idx[aria-selected='true'] {
  background: linear-gradient(90deg, var(--accent-soft), transparent 75%);
  padding-left: 24px;
}

.idx[aria-selected='true']::before {
  transform: scaleY(1);
}

.idx-no {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
  transition: color var(--dur-move) ease;
}

.idx[aria-selected='true'] .idx-no,
.idx:hover .idx-no {
  color: var(--accent);
}

.idx-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.idx-name {
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-secondary);
  line-height: 1.35;
  overflow-wrap: anywhere;
  transition: color var(--dur-move) ease;
}

.idx[aria-selected='true'] .idx-name {
  color: var(--text);
}

.idx-meta {
  font-family: var(--font-mono);
  font-size: 0.625rem;
  letter-spacing: 0.04em;
  color: var(--text-dim);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.idx-star {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}

.idx[aria-selected='true'] .idx-star {
  color: var(--text-muted);
}

.index-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 14px 18px 16px 20px;
  border-top: 1px solid var(--border);
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--text-dim);
}

.pager {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.pager-count {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.08em;
}

.pager-count b {
  color: var(--accent);
}

.pager-btn {
  width: 30px;
  height: 30px;
  display: grid;
  place-items: center;
  border: 1px solid var(--border);
  border-radius: 7px;
  color: var(--text-secondary);
  transition: all var(--dur-control) ease;
}

.pager-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.hint {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  white-space: nowrap;
}

.hint kbd {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  padding: 1px 5px;
  color: var(--text-muted);
  background: var(--bg-elevated);
}

/* 右侧舞台 */
.deck-stage {
  position: relative;
  min-width: 0;
  padding: 30px 32px 26px;
  display: flex;
  flex-direction: column;
}

.stage-panels {
  display: grid;
  flex: 1;
}

.stage-panel {
  grid-area: 1 / 1;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(10px);
  transition:
    opacity 240ms ease,
    transform 320ms var(--ease-out-expo),
    visibility 0s linear 320ms;
}

.stage-panel.is-active {
  opacity: 1;
  visibility: visible;
  transform: none;
  transition:
    opacity 240ms ease 40ms,
    transform 320ms var(--ease-out-expo) 40ms,
    visibility 0s;
}

.stage-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.stage-id {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.mod-code {
  color: var(--accent);
  font-weight: 700;
}

.spotlight-pill {
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--accent);
  color: var(--accent-contrast);
  font-size: 0.625rem;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.mod-sep {
  color: var(--text-dim);
}

.mod-badge {
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  font-size: 0.625rem;
  letter-spacing: 0.06em;
  color: var(--text-secondary);
}

.stage-actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.star-chip {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
}

.stage-intro {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.detail-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  padding: 0;
  color: var(--text-secondary);
  border-radius: 7px;
  border: 1px solid var(--border);
  background: transparent;
  cursor: pointer;
  transition: all var(--dur-control) ease;
}

.detail-link:hover,
.detail-link:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.stage-title {
  font-size: clamp(1.45rem, 2.4vw, 2rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.stage-title-btn {
  font: inherit;
  color: inherit;
  text-align: left;
  border-radius: 5px;
  cursor: pointer;
  transition: color var(--dur-control) ease;
}

.stage-title-btn:hover,
.stage-title-btn:focus-visible {
  color: var(--accent);
}

.stage-title-btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.stage-summary {
  font-size: 0.92rem;
  line-height: 1.7;
  color: var(--text-muted);
  max-width: 62ch;
}

.stage-visual {
  width: 100%;
  min-width: 0;
}

.stage-shot {
  position: relative;
  display: block;
  width: 100%;
  max-width: 720px;
  aspect-ratio: 16 / 10;
  padding: 0;
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  background: var(--bg);
  overflow: hidden;
  cursor: zoom-in;
  box-shadow: var(--shadow-card);
  transition:
    border-color var(--dur-control) ease,
    box-shadow var(--dur-control) ease;
}

.stage-shot:hover {
  border-color: var(--border-accent);
}

.stage-shot:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
  border-color: var(--border-accent);
}

.stage-shot-img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: contain;
  transition: transform var(--dur-move) var(--ease-out-expo);
}

.stage-shot:hover .stage-shot-img {
  transform: scale(1.015);
}

.stage-shot-badge {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.16);
  background: rgba(11, 12, 14, 0.78);
  color: #f2f1ec;
  font-family: var(--font-mono);
  font-size: 0.66rem;
  letter-spacing: 0.04em;
  line-height: 1;
  pointer-events: none;
  transition:
    background-color var(--dur-control) ease,
    border-color var(--dur-control) ease;
}

.stage-shot:hover .stage-shot-badge,
.stage-shot:focus-visible .stage-shot-badge {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.stage-widget {
  max-width: 680px;
  width: 100%;
  min-width: 0;
}

.stage-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  padding-top: 16px;
  border-top: 1px solid var(--border);
  margin-top: auto;
}

.stage-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.icon-glyph {
  display: inline-flex;
  width: 16px;
  height: 16px;
}

.icon-glyph :deep(svg) {
  display: block;
  width: 100%;
  height: 100%;
}

.icon-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 7px;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  transition: all var(--dur-control) ease;
}

.icon-link:hover,
.icon-link:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.icon-link.is-live {
  border-color: var(--live-soft);
  background: var(--live-soft);
  color: var(--live);
}

.icon-link.is-live:hover,
.icon-link.is-live:focus-visible {
  border-color: var(--live);
  color: var(--live);
  background: var(--live-soft);
}

/* 实机截图放大灯箱 */
.lightbox-backdrop {
  position: fixed;
  inset: 0;
  z-index: 150;
  background: var(--backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}

@media (min-width: 768px) {
  .lightbox-backdrop {
    padding: 28px;
  }
}

@supports (backdrop-filter: blur(8px)) {
  @media (prefers-reduced-motion: no-preference) {
    .lightbox-backdrop {
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }
  }
}

.lightbox-shell {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: min(1440px, 94vw);
  max-height: 94vh;
  min-width: 0;
  margin: 0;
  outline: none;
}

.lightbox-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.lightbox-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.lightbox-kicker {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.08em;
  color: var(--accent);
  overflow-wrap: anywhere;
}

.lightbox-hint {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  color: var(--text-muted);
}

.lightbox-close {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 6px 10px;
  border-radius: 8px;
  border: 1px solid var(--border);
  color: var(--text-secondary);
  background: var(--surface);
  cursor: pointer;
  transition: all var(--dur-control) ease;
}

.lightbox-close:hover,
.lightbox-close:focus-visible {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.lightbox-kbd {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  padding: 1px 5px;
  color: var(--text-muted);
  background: var(--bg-elevated);
}

.lightbox-x {
  font-size: 1.25rem;
  line-height: 1;
}

.lightbox-stage {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 0;
  min-width: 0;
}

.lightbox-img {
  display: block;
  max-width: 100%;
  max-height: calc(94vh - 78px);
  width: auto;
  height: auto;
  object-fit: contain;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-strong);
  background: var(--bg);
  box-shadow: var(--shadow-modal);
}

.lightbox-fade-enter-active,
.lightbox-fade-leave-active {
  transition: opacity 180ms ease;
}

.lightbox-fade-enter-active .lightbox-shell {
  transition: transform 280ms var(--ease-out-expo);
}

.lightbox-fade-enter-from,
.lightbox-fade-leave-to {
  opacity: 0;
}

.lightbox-fade-enter-from .lightbox-shell {
  transform: scale(0.96);
}

@media (max-width: 900px) {
  .deck {
    grid-template-columns: 1fr;
    min-height: 0;
  }

  .deck-index {
    border-right: 0;
    border-bottom: 1px solid var(--border);
  }

  .index-head {
    padding: 14px 16px 10px;
  }

  .index-list {
    flex-direction: row;
    overflow-x: auto;
    scrollbar-width: none;
    scroll-snap-type: x proximity;
  }

  .index-list::-webkit-scrollbar {
    display: none;
  }

  .idx {
    grid-template-columns: auto minmax(0, 1fr);
    border-bottom: 0;
    border-right: 1px solid var(--border);
    padding: 12px 14px;
    flex: 1 0 auto;
    max-width: 220px;
    scroll-snap-align: start;
  }

  .idx::before {
    left: 12px;
    right: 12px;
    top: auto;
    bottom: 0;
    width: auto;
    height: 2px;
    transform: scaleX(0);
  }

  .idx:hover,
  .idx[aria-selected='true'] {
    padding-left: 14px;
  }

  .idx:hover::before {
    transform: scaleX(0.4);
  }

  .idx[aria-selected='true']::before {
    transform: scaleX(1);
  }

  .idx-star,
  .idx-meta {
    display: none;
  }

  .index-foot {
    padding: 10px 16px 12px;
  }

  .deck-stage {
    padding: 20px 16px 18px;
  }

  .stage-widget,
  .stage-shot {
    max-width: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .stage-panel,
  .stage-panel.is-active,
  .idx,
  .idx::before,
  .stage-shot,
  .stage-shot-img,
  .stage-shot-badge,
  .lightbox-fade-enter-active,
  .lightbox-fade-leave-active,
  .lightbox-fade-enter-active .lightbox-shell {
    transition: none;
  }

  .stage-panel {
    transform: none;
  }

  .stage-shot:hover .stage-shot-img {
    transform: none;
  }

  .lightbox-fade-enter-from .lightbox-shell {
    transform: none;
  }
}
</style>
