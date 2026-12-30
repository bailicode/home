<script setup lang="ts">
import { computed, ref } from 'vue';

type PresetId = 'quality' | 'balanced' | 'compact';

const PRESETS: Record<PresetId, { label: string; outputKb: number; saving: string; quality: number }> = {
  quality: { label: '高画质', outputKb: 642, saving: '-74.1%', quality: 90 },
  balanced: { label: '均衡', outputKb: 312, saving: '-87.4%', quality: 78 },
  compact: { label: '高压缩', outputKb: 168, saving: '-93.2%', quality: 62 },
};

const activePreset = ref<PresetId>('balanced');
const splitPct = ref(54);
const stageEl = ref<HTMLElement | null>(null);
const dragging = ref(false);

const stats = computed(() => PRESETS[activePreset.value]);

function updateFromPointer(clientX: number) {
  if (!stageEl.value) return;
  const rect = stageEl.value.getBoundingClientRect();
  const raw = ((clientX - rect.left) / rect.width) * 100;
  splitPct.value = Math.round(Math.min(88, Math.max(12, raw)));
}

function onPointerDown(e: PointerEvent) {
  dragging.value = true;
  (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  updateFromPointer(e.clientX);
}

function onPointerMove(e: PointerEvent) {
  if (!dragging.value) return;
  updateFromPointer(e.clientX);
}

function onPointerUp() {
  dragging.value = false;
}
</script>

<template>
  <div class="ps-panel" @click.stop>
    <div class="ps-top">
      <div class="ps-presets" role="group" aria-label="picslim 压缩预设">
        <button
          v-for="(item, key) in PRESETS"
          :key="key"
          type="button"
          class="ps-pill"
          :class="{ active: activePreset === key }"
          @click="activePreset = key as PresetId"
        >
          {{ item.label }}
        </button>
      </div>
      <span class="ps-guard">
        <span class="status-led" aria-hidden="true" />
        <span>收益守护 ON</span>
      </span>
    </div>

    <!-- Interactive Before/After Split Viewport -->
    <div
      ref="stageEl"
      class="ps-stage"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerUp"
    >
      <!-- Base layer: Compressed WEBP -->
      <div class="ps-layer ps-after">
        <svg viewBox="0 0 400 165" class="ps-art" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="psSkyAfter" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#1d2433" />
              <stop offset="55%" stop-color="#2b3346" />
              <stop offset="100%" stop-color="#171b24" />
            </linearGradient>
            <linearGradient id="psPeakAfter" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#ff541f" stop-opacity="0.92" />
              <stop offset="100%" stop-color="#8b2810" stop-opacity="0.35" />
            </linearGradient>
          </defs>
          <rect width="400" height="165" fill="url(#psSkyAfter)" />
          <circle cx="298" cy="48" r="24" fill="#ff7847" fill-opacity="0.88" />
          <path d="M0 165 L86 76 L158 122 L248 44 L348 118 L400 84 L400 165 Z" fill="url(#psPeakAfter)" />
          <path d="M0 165 L125 104 L214 136 L310 86 L400 132 L400 165 Z" fill="#0d1016" fill-opacity="0.88" />
        </svg>
        <div class="ps-badge is-right">
          <span>WEBP Q{{ stats.quality }}</span>
          <strong>{{ stats.outputKb }} KB · {{ stats.saving }}</strong>
        </div>
      </div>

      <!-- Clipped overlay: Original RAW PNG -->
      <div class="ps-layer ps-before" :style="{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }">
        <svg viewBox="0 0 400 165" class="ps-art" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <pattern id="psRawGrid" width="16" height="16" patternUnits="userSpaceOnUse">
              <path d="M16 0H0V16" stroke="#ffffff" stroke-opacity="0.08" stroke-width="0.7" fill="none" />
            </pattern>
            <linearGradient id="psSkyBefore" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#151922" />
              <stop offset="55%" stop-color="#222a3a" />
              <stop offset="100%" stop-color="#12151c" />
            </linearGradient>
          </defs>
          <rect width="400" height="165" fill="url(#psSkyBefore)" />
          <rect width="400" height="165" fill="url(#psRawGrid)" />
          <circle cx="298" cy="48" r="24" fill="#ff9e74" fill-opacity="0.75" />
          <path d="M0 165 L86 76 L158 122 L248 44 L348 118 L400 84 L400 165 Z" fill="#4f5d78" fill-opacity="0.7" />
          <path d="M0 165 L125 104 L214 136 L310 86 L400 132 L400 165 Z" fill="#0c0e13" fill-opacity="0.92" />
        </svg>
        <div class="ps-badge is-left">
          <span>ORIGINAL PNG</span>
          <strong>2.48 MB</strong>
        </div>
      </div>

      <!-- Draggable handle -->
      <div class="ps-divider" :style="{ left: `${splitPct}%` }">
        <div class="ps-handle" aria-hidden="true">◄►</div>
      </div>

      <!-- Accessible keyboard slider overlay -->
      <input
        v-model.number="splitPct"
        type="range"
        min="12"
        max="88"
        class="ps-range-sr"
        aria-label="左右拖动对比图片压缩前后效果"
      />
    </div>

    <div class="ps-foot">
      <span>拖动或方向键对比 · JPEG / PNG / WebP</span>
      <span class="ps-save-accent">节省 {{ stats.saving }}</span>
    </div>
  </div>
</template>

<style scoped>
.ps-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
  font-family: var(--font-mono);
}

.ps-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.ps-presets {
  display: inline-flex;
  gap: 0.3rem;
}

.ps-pill {
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.24rem 0.56rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.ps-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.ps-guard {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.64rem;
  color: var(--text-secondary);
}

.ps-stage {
  position: relative;
  height: 152px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--border-strong);
  cursor: ew-resize;
  user-select: none;
  touch-action: none;
}

.ps-stage:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.ps-layer {
  position: absolute;
  inset: 0;
}

.ps-art {
  width: 100%;
  height: 100%;
}

.ps-badge {
  position: absolute;
  bottom: 0.55rem;
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 0.28rem 0.52rem;
  border-radius: 5px;
  background: rgba(11, 12, 14, 0.8);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #f2f1ec;
  font-size: 0.6rem;
  line-height: 1.25;
  backdrop-filter: blur(6px);
  pointer-events: none;
}

.ps-badge strong {
  font-size: 0.68rem;
}

.ps-badge.is-left {
  left: 0.55rem;
}

.ps-badge.is-right {
  right: 0.55rem;
  text-align: right;
  border-color: rgba(255, 84, 31, 0.5);
}

.ps-badge.is-right strong {
  color: #ff7c52;
}

.ps-divider {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--accent);
  transform: translateX(-1px);
  pointer-events: none;
}

.ps-handle {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 34px;
  height: 24px;
  border-radius: 99px;
  background: var(--accent);
  color: var(--accent-contrast);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: -1px;
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.45);
}

.ps-range-sr {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: ew-resize;
}

.ps-foot {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 0.66rem;
  color: var(--text-muted);
}

.ps-save-accent {
  color: var(--accent);
  font-weight: 700;
}
</style>
