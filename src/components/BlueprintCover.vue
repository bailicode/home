<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type { WorkItem } from '@/types/portfolio';
import { CATEGORY_MAP } from '@/data/portfolio';
import { useTheme } from '@/composables/useTheme';

const props = defineProps<{
  work: WorkItem;
  indexLabel: string;
  fit?: 'cover' | 'contain';
}>();

const { theme } = useTheme();
const imgRef = ref<HTMLImageElement | null>(null);
const failed = ref(false);
const lightVariantFailed = ref(false);
const loaded = ref(false);

const LOCAL_SVG_RE = /^(\.?\/covers\/)([^/]+\.svg)$/i;

const isLocalSvg = computed(() => {
  const src = props.work.cover?.trim() ?? '';
  return LOCAL_SVG_RE.test(src);
});

const usingLightVariant = computed(
  () => theme.value === 'light' && isLocalSvg.value && !lightVariantFailed.value,
);

const resolvedSrc = computed(() => {
  const src = props.work.cover?.trim() ?? '';
  if (!src) return '';
  if (usingLightVariant.value) {
    return src.replace(LOCAL_SVG_RE, '$1light/$2');
  }
  return src;
});

function syncLoadedFromDom() {
  if (imgRef.value?.complete && imgRef.value.naturalWidth > 0) {
    loaded.value = true;
  }
}

function handleImgError() {
  if (usingLightVariant.value) {
    lightVariantFailed.value = true;
    loaded.value = false;
    return;
  }
  failed.value = true;
}

watch(
  () => props.work.cover,
  () => {
    failed.value = false;
    lightVariantFailed.value = false;
    loaded.value = false;
  },
);

watch(resolvedSrc, async () => {
  loaded.value = false;
  await nextTick();
  syncLoadedFromDom();
});

onMounted(() => {
  syncLoadedFromDom();
});

const hasImage = computed(() => Boolean(resolvedSrc.value && !failed.value));
const categoryMeta = computed(() => CATEGORY_MAP[props.work.category]);
</script>

<template>
  <div class="bp-cover" :class="{ 'is-contain': fit === 'contain' }">
    <template v-if="hasImage">
      <div v-if="!loaded" class="bp-shimmer" aria-hidden="true" />
      <img
        ref="imgRef"
        :src="resolvedSrc"
        :alt="work.name"
        loading="lazy"
        decoding="async"
        class="bp-img"
        :class="{ 'is-loaded': loaded }"
        @load="loaded = true"
        @error="handleImgError"
      />
    </template>

    <!-- Bespoke Swiss Engineering Blueprint Schematic when cover is empty or unreachable -->
    <div v-else class="bp-schematic" :aria-label="`${work.name} 工程蓝图封面`">
      <svg class="bp-svg" viewBox="0 0 640 400" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <pattern :id="`grid-${work.id}`" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" stroke="currentColor" stroke-opacity="0.09" stroke-width="1" />
          </pattern>
        </defs>
        <rect width="640" height="400" :fill="`url(#grid-${work.id})`" />
        <!-- Outer precision frame -->
        <rect x="24" y="24" width="592" height="352" rx="8" stroke="currentColor" stroke-opacity="0.16" stroke-dasharray="4 4" />
        <!-- Registration crosshairs -->
        <g stroke="var(--accent)" stroke-width="1.5" stroke-opacity="0.85">
          <path d="M36 44H52M44 36V52" />
          <path d="M588 44H604M596 36V52" />
          <path d="M36 356H52M44 348V364" />
          <path d="M588 356H604M596 348V364" />
        </g>
        <!-- Geometric topology nodes -->
        <g stroke="currentColor" stroke-opacity="0.22" stroke-width="1.2">
          <circle cx="320" cy="188" r="96" stroke-dasharray="6 6" />
          <circle cx="320" cy="188" r="56" />
          <line x1="164" y1="188" x2="476" y2="188" />
          <line x1="320" y1="74" x2="320" y2="302" />
        </g>
        <circle cx="320" cy="188" r="8" fill="var(--accent)" />
        <circle cx="224" cy="188" r="4" fill="currentColor" fill-opacity="0.55" />
        <circle cx="416" cy="188" r="4" fill="currentColor" fill-opacity="0.55" />
        <circle cx="320" cy="132" r="4" fill="currentColor" fill-opacity="0.55" />
        <circle cx="320" cy="244" r="4" fill="currentColor" fill-opacity="0.55" />
      </svg>

      <div class="bp-center-label">
        <div class="bp-plaque-kicker">SCHEMATIC // {{ indexLabel }} · {{ categoryMeta.code }}</div>
        <div class="bp-title">{{ work.shortName || work.name }}</div>
        <div class="bp-stack">{{ work.stack.join(' · ') }}</div>
      </div>
      <div class="bp-meta-bottom">
        <span>{{ work.badge }} · REV 2.0</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bp-cover {
  position: relative;
  width: 100%;
  height: 100%;
  background: var(--bg-elevated);
  overflow: hidden;
}

.bp-shimmer {
  position: absolute;
  inset: 0;
  background: linear-gradient(110deg, var(--surface) 25%, var(--surface-2) 50%, var(--surface) 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s linear infinite;
}

@keyframes shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -200% 0;
  }
}

.bp-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0;
  transition:
    opacity 0.35s ease,
    transform 0.5s var(--ease-out-expo);
}

.bp-cover.is-contain .bp-img {
  object-fit: contain;
  max-height: 440px;
  height: auto;
  margin: 0 auto;
}

.bp-img.is-loaded {
  opacity: 1;
}

.bp-schematic {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 200px;
  color: var(--text);
  background: radial-gradient(circle at 50% 45%, var(--accent-soft), transparent 64%), var(--bg-elevated);
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 2.3rem 2rem 1.35rem;
}

.bp-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.bp-center-label {
  position: relative;
  z-index: 1;
  text-align: center;
  padding: 0.65rem 1.05rem;
  border-radius: var(--radius-sm);
  background: var(--surface-glass);
  border: 1px solid var(--border-strong);
  backdrop-filter: blur(8px);
}

.bp-plaque-kicker {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  color: var(--text-dim);
  margin-bottom: 0.25rem;
}

.bp-title {
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.bp-stack {
  margin-top: 0.2rem;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--accent);
}

.bp-meta-bottom {
  position: absolute;
  bottom: 0.72rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1;
  font-family: var(--font-mono);
  font-size: 0.6rem;
  letter-spacing: 0.12em;
  color: var(--text-dim);
  white-space: nowrap;
}
</style>
