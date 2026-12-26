<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';

const cpu = ref(24);
const ram = ref(74);
const disk = ref(58);
const cleaning = ref(false);
const lastFreedGb = ref<number | null>(null);
const cleanCount = ref(0);
const history = ref<number[]>([66, 68, 70, 71, 69, 72, 74, 73, 75, 74]);

let timer: ReturnType<typeof setInterval> | undefined;

onMounted(() => {
  timer = setInterval(() => {
    if (cleaning.value) return;
    cpu.value = Math.min(62, Math.max(11, cpu.value + Math.round((Math.random() - 0.48) * 6)));
    // Drift RAM slowly upward after cleanup so the widget stays endlessly playable
    const drift = ram.value < 68 ? 1.8 : (Math.random() - 0.46) * 2.4;
    ram.value = Math.round(Math.min(84, Math.max(32, ram.value + drift)));
    history.value = [...history.value.slice(-11), ram.value];
  }, 1500);
});

onBeforeUnmount(() => {
  if (timer) clearInterval(timer);
});

function optimizeMemory() {
  if (cleaning.value) return;
  cleaning.value = true;
  const before = ram.value;
  setTimeout(() => {
    const target = Math.max(31, Math.min(41, Math.round(33 + Math.random() * 6)));
    const deltaPct = Math.max(8, before - target);
    const freed = Number(((deltaPct / 100) * 16).toFixed(2));
    ram.value = target;
    lastFreedGb.value = freed;
    cleanCount.value += 1;
    history.value = [...history.value.slice(-11), target];
    cleaning.value = false;
  }, 480);
}

const sparklinePath = computed(() => {
  const pts = history.value;
  if (!pts.length) return '';
  const w = 220;
  const h = 44;
  return pts
    .map((val, idx) => {
      const x = (idx / Math.max(1, pts.length - 1)) * w;
      const y = h - ((val - 20) / 75) * h;
      return `${idx === 0 ? 'M' : 'L'}${x.toFixed(1)},${Math.max(3, Math.min(h - 3, y)).toFixed(1)}`;
    })
    .join(' ');
});

const sparklineArea = computed(() => {
  if (!sparklinePath.value) return '';
  return `${sparklinePath.value} L220,44 L0,44 Z`;
});
</script>

<template>
  <div class="wc-panel" @click.stop>
    <div class="wc-top">
      <div class="wc-chip">
        <span class="status-led" aria-hidden="true" />
        <span>WINCLEANER.EXE · 4.9 MB</span>
      </div>
      <span v-if="lastFreedGb !== null" class="wc-freed-pill">
        +{{ lastFreedGb.toFixed(2) }} GB FREED
      </span>
      <span v-else class="wc-hint">点击下方按钮体验释放</span>
    </div>

    <div class="wc-body">
      <div class="wc-gauges">
        <div class="gauge-row">
          <span class="gauge-name">CPU</span>
          <div class="gauge-track">
            <div class="gauge-bar is-info" :style="{ width: `${cpu}%` }" />
          </div>
          <span class="gauge-val">{{ cpu }}%</span>
        </div>

        <div class="gauge-row">
          <span class="gauge-name">RAM</span>
          <div class="gauge-track">
            <div
              class="gauge-bar"
              :class="{ 'is-hot': ram >= 68, 'is-cool': ram < 68 }"
              :style="{ width: `${ram}%` }"
            />
          </div>
          <span class="gauge-val" :class="{ 'is-hot-text': ram >= 68 }">{{ ram }}%</span>
        </div>

        <div class="gauge-row">
          <span class="gauge-name">SSD</span>
          <div class="gauge-track">
            <div class="gauge-bar is-muted" :style="{ width: `${disk}%` }" />
          </div>
          <span class="gauge-val">{{ disk }}%</span>
        </div>
      </div>

      <div class="wc-spark-box">
        <div class="wc-spark-head">
          <span>MEM WORKING SET</span>
          <span>{{ ((ram / 100) * 16).toFixed(1) }} / 16 GB</span>
        </div>
        <svg class="wc-spark" viewBox="0 0 220 44" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id="wcAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="var(--accent)" stop-opacity="0.35" />
              <stop offset="100%" stop-color="var(--accent)" stop-opacity="0" />
            </linearGradient>
          </defs>
          <path :d="sparklineArea" fill="url(#wcAreaGrad)" />
          <path :d="sparklinePath" fill="none" stroke="var(--accent)" stroke-width="1.8" stroke-linecap="round" />
        </svg>
      </div>
    </div>

    <div class="wc-footer">
      <span class="wc-stat">
        {{ cleanCount > 0 ? `本次会话已释放 ${cleanCount} 次` : '支持 7 类垃圾扫描 · 进程工作集收缩' }}
      </span>
      <button
        type="button"
        class="wc-action-btn"
        :class="{ 'is-cleaning': cleaning }"
        :disabled="cleaning"
        @click="optimizeMemory"
      >
        <span class="wc-bolt" aria-hidden="true">⚡</span>
        <span>{{ cleaning ? '正在收缩工作集...' : '一键优化内存' }}</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.wc-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.95rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.wc-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  font-family: var(--font-mono);
  font-size: 0.66rem;
}

.wc-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  color: var(--text-secondary);
  letter-spacing: 0.06em;
}

.wc-hint {
  color: var(--text-dim);
}

.wc-freed-pill {
  color: var(--live);
  background: var(--live-soft);
  padding: 0.14rem 0.48rem;
  border-radius: 4px;
  font-weight: 700;
  animation: popIn 0.3s var(--ease-out-expo);
}

@keyframes popIn {
  from {
    opacity: 0;
    transform: scale(0.9);
  }
  to {
    opacity: 1;
    transform: scale(1);
  }
}

.wc-body {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.85rem;
}

@media (min-width: 600px) {
  .wc-body {
    grid-template-columns: 1.05fr 0.95fr;
    align-items: stretch;
  }
}

.wc-gauges {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.58rem;
}

.gauge-row {
  display: grid;
  grid-template-columns: 34px 1fr 38px;
  align-items: center;
  gap: 0.55rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
}

.gauge-name {
  color: var(--text-dim);
  font-weight: 600;
}

.gauge-track {
  height: 7px;
  border-radius: 99px;
  background: var(--surface-2);
  overflow: hidden;
}

.gauge-bar {
  height: 100%;
  border-radius: 99px;
  transition: width 0.5s var(--ease-out-expo), background-color 0.35s ease;
}

.gauge-bar.is-hot {
  background: var(--accent);
}

.gauge-bar.is-cool {
  background: var(--live);
}

.gauge-bar.is-info {
  background: var(--info);
}

.gauge-bar.is-muted {
  background: var(--text-muted);
}

.gauge-val {
  text-align: right;
  font-variant-numeric: tabular-nums;
  color: var(--text-secondary);
}

.is-hot-text {
  color: var(--accent);
  font-weight: 700;
}

.wc-spark-box {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.55rem 0.7rem 0.35rem;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 0.35rem;
}

.wc-spark-head {
  display: flex;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--text-dim);
  font-variant-numeric: tabular-nums;
}

.wc-spark {
  width: 100%;
  height: 44px;
}

.wc-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.65rem;
  padding-top: 0.65rem;
  border-top: 1px dashed var(--border);
}

.wc-stat {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  color: var(--text-muted);
}

.wc-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 700;
  padding: 0.42rem 0.82rem;
  border-radius: 6px;
  background: var(--accent);
  color: var(--accent-contrast);
  transition:
    transform 0.16s ease,
    background-color 0.2s ease,
    opacity 0.2s ease;
}

.wc-action-btn:hover:not(:disabled) {
  background: var(--accent-hover);
  transform: translateY(-1px);
}

.wc-action-btn.is-cleaning {
  opacity: 0.78;
  cursor: wait;
}
</style>
