<script setup lang="ts">
import { computed, ref } from 'vue';
import { handleTablistKeydown } from '@/utils/tablist';

type ViewMode = 'host' | 'remote';

const MODES: Array<{ id: ViewMode; label: string }> = [
  { id: 'host', label: '宿主机端' },
  { id: 'remote', label: '手机扫码端' },
];

interface TransferKind {
  id: 'text' | 'image' | 'file' | 'folder';
  label: string;
  spec: string;
  detail: string;
  sample: string;
}

const TRANSFERS: TransferKind[] = [
  {
    id: 'text',
    label: '文字 / 代码',
    spec: 'SSE 实时同步',
    detail: 'Enter 发送 / Shift+Enter 换行，保护中文输入法防误发',
    sample: 'lan-beam: http://192.168.1.24:8080',
  },
  {
    id: 'image',
    label: 'Ctrl+V 截图',
    spec: '灯箱预览',
    detail: '剪贴板截图秒发，自动落盘至 received/ 并防覆盖重命名',
    sample: 'screenshot_20261228_1945.png · 1.4 MB',
  },
  {
    id: 'file',
    label: '大文件流式',
    spec: '256KB · Range',
    detail: '无读写超时断流，支持 HTTP Range 断点续传与半成品清理',
    sample: 'release-v0.1.0-pre.1.zip · 3.1 MiB',
  },
  {
    id: 'folder',
    label: '目录 ZIP',
    spec: '流式打包下载',
    detail: '多层目录递归上传，按目录或多选流式打包 .zip 直下',
    sample: 'project-assets/ → 18 files · stream',
  },
];

const mode = ref<ViewMode>('host');
const activeTransferId = ref<TransferKind['id']>('file');
const pinEnabled = ref(false);
const pauseSharedDir = ref(false);

const activeTransfer = computed(
  () => TRANSFERS.find((item) => item.id === activeTransferId.value) ?? TRANSFERS[0],
);

const statusText = computed(() => {
  if (mode.value === 'host') {
    return pauseSharedDir.value ? '仅实时流 · 目录已暂停' : '127.0.0.1 + hostToken';
  }
  return pinEnabled.value ? 'PIN 口令校验 · 只读删除保护' : '局域网直连 · 隐去宿主机控制';
});
</script>

<template>
  <div class="lb-panel" @click.stop>
    <div class="lb-top">
      <div class="lb-modes" role="tablist" aria-label="LanBeam 双模式隔离视图">
        <button
          v-for="(item, idx) in MODES"
          :key="item.id"
          type="button"
          role="tab"
          :aria-selected="mode === item.id"
          class="lb-pill"
          :class="{ active: mode === item.id }"
          @click="mode = item.id"
          @keydown="handleTablistKeydown($event, idx, MODES.length, (next) => (mode = MODES[next].id))"
        >
          {{ item.label }}
        </button>
      </div>
      <span class="lb-badge">6.2–7.2 MiB · 0 CGO</span>
    </div>

    <div class="lb-tabs" role="group" aria-label="双向传输形态">
      <button
        v-for="item in TRANSFERS"
        :key="item.id"
        type="button"
        class="lb-tab"
        :class="{ active: activeTransferId === item.id }"
        @click="activeTransferId = item.id"
      >
        {{ item.label }}
      </button>
    </div>

    <div class="lb-readout" role="region" :aria-label="`${activeTransfer.label} 传输特性`">
      <div class="lb-readout-head">
        <code class="lb-active-spec">{{ activeTransfer.spec }}</code>
        <span class="lb-sample">{{ activeTransfer.sample }}</span>
      </div>
      <p class="lb-desc">{{ activeTransfer.detail }}</p>
      <div class="lb-meta-row">
        <span class="lb-dot" :class="{ warn: pauseSharedDir && mode === 'host' }" aria-hidden="true" />
        <span class="lb-status">{{ statusText }}</span>
      </div>
    </div>

    <div class="lb-foot">
      <button
        v-if="mode === 'host'"
        type="button"
        class="lb-toggle"
        :class="{ active: pauseSharedDir }"
        @click="pauseSharedDir = !pauseSharedDir"
      >
        {{ pauseSharedDir ? '恢复共享目录' : '独立暂停共享目录' }}
      </button>
      <button
        v-else
        type="button"
        class="lb-toggle"
        :class="{ active: pinEnabled }"
        @click="pinEnabled = !pinEnabled"
      >
        {{ pinEnabled ? '已启用 PIN 校验' : '开启 PIN 访问口令' }}
      </button>
      <span class="lb-note">纯局域网 · 无云端 · CSP 沙箱预览</span>
    </div>
  </div>
</template>

<style scoped>
.lb-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.68rem;
  font-family: var(--font-mono);
}

.lb-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.lb-modes {
  display: inline-flex;
  gap: 0.28rem;
}

.lb-pill {
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.22rem 0.5rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.lb-pill:hover {
  color: var(--text);
  border-color: var(--border-strong);
}

.lb-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.lb-badge {
  font-size: 0.6rem;
  font-weight: 700;
  color: var(--live);
  background: var(--live-soft);
  padding: 0.15rem 0.42rem;
  border-radius: 4px;
  white-space: nowrap;
}

.lb-tabs {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.34rem;
}

@media (max-width: 420px) {
  .lb-tabs {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.lb-tab {
  padding: 0.38rem 0.28rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 0.66rem;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  transition: all 0.15s ease;
}

.lb-tab:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.lb-tab.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.lb-readout {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.56rem 0.7rem;
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.lb-readout-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.lb-active-spec {
  font-size: 0.72rem;
  font-weight: 700;
  color: var(--accent);
}

.lb-sample {
  font-size: 0.58rem;
  color: var(--text-dim);
}

.lb-desc {
  font-family: var(--font-sans);
  font-size: 0.74rem;
  color: var(--text-secondary);
  line-height: 1.45;
}

.lb-meta-row {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.62rem;
  color: var(--text-muted);
}

.lb-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--live);
  flex-shrink: 0;
}

.lb-dot.warn {
  background: var(--accent);
}

.lb-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.lb-toggle {
  padding: 0.38rem 0.62rem;
  border-radius: 6px;
  border: 1px dashed var(--border-accent);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.64rem;
  font-weight: 700;
  transition: background-color 0.2s ease;
}

.lb-toggle:hover {
  background: var(--accent-glow);
}

.lb-toggle.active {
  border-style: solid;
  border-color: var(--accent);
  background: var(--accent);
  color: var(--accent-contrast);
}

.lb-note {
  font-size: 0.6rem;
  color: var(--text-dim);
}
</style>
