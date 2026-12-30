<script setup lang="ts">
import { computed, ref } from 'vue';
import { handleTablistKeydown } from '@/utils/tablist';

defineProps<{
  worksCount?: number;
}>();

const emit = defineEmits<{
  runTerminal: [command: string];
}>();

interface K1sPreset {
  id: string;
  label: string;
  rawCmd: string;
  shortCmd: string;
  rows: Array<{ name: string; status: string; ready: string; age: string }>;
}

const PRESETS: K1sPreset[] = [
  {
    id: 'po',
    label: 'po',
    rawCmd: 'kubectl get pods -n prod -o wide',
    shortCmd: 'k1s po -n prod',
    rows: [
      { name: 'lexiloop-web-7c9f', status: 'Running', ready: '1/1', age: '14d' },
      { name: 'zipic-worker-5d4b', status: 'Running', ready: '2/2', age: '9d' },
      { name: 'k8snet-probe-8a1c', status: 'Running', ready: '1/1', age: '21d' },
    ],
  },
  {
    id: 'dp',
    label: 'deploy',
    rawCmd: 'kubectl get deployments --all-namespaces',
    shortCmd: 'k1s dp -A',
    rows: [
      { name: 'linkpick-api', status: 'Available', ready: '3/3', age: '32d' },
      { name: 'webhook-queue', status: 'Available', ready: '2/2', age: '18d' },
      { name: 'ingress-gateway', status: 'Available', ready: '2/2', age: '45d' },
    ],
  },
  {
    id: 'no',
    label: 'node',
    rawCmd: 'kubectl get nodes -o custom-columns=NAME,STATUS',
    shortCmd: 'k1s no',
    rows: [
      { name: 'cn-hz-master-01', status: 'Ready', ready: 'v1.31', age: '128d' },
      { name: 'cn-hz-worker-02', status: 'Ready', ready: 'v1.31', age: '128d' },
      { name: 'cn-hz-edge-03', status: 'Ready', ready: 'v1.31', age: '64d' },
    ],
  },
  {
    id: 'logs',
    label: 'logs',
    rawCmd: 'kubectl logs -f --tail=100 deploy/webhook',
    shortCmd: 'k1s log webhook -f',
    rows: [
      { name: 'POST /hook/push', status: '200 OK', ready: '3ms', age: 'queue#42' },
      { name: 'BUILD dist/home', status: 'DONE', ready: '1.8s', age: 'sha:9f3a' },
      { name: 'DEPLOY pages', status: 'SYNCED', ready: 'OK', age: 'live' },
    ],
  },
];

const activeId = ref('po');
const current = computed(() => PRESETS.find((p) => p.id === activeId.value) ?? PRESETS[0]);
const savedPct = computed(() => {
  const rawLen = current.value.rawCmd.length;
  const shortLen = current.value.shortCmd.length;
  return Math.round(((rawLen - shortLen) / rawLen) * 100);
});
</script>

<template>
  <div class="k1s-panel" @click.stop>
    <div class="k1s-tabs">
      <div class="k1s-pills" role="tablist" aria-label="k1s 命令示例">
        <button
          v-for="(preset, idx) in PRESETS"
          :key="preset.id"
          type="button"
          role="tab"
          :aria-selected="activeId === preset.id"
          class="k1s-pill"
          :class="{ active: activeId === preset.id }"
          @click="activeId = preset.id"
          @keydown="handleTablistKeydown($event, idx, PRESETS.length, (next) => (activeId = PRESETS[next].id))"
        >
          {{ preset.label }}
        </button>
      </div>
      <span class="k1s-saved">-{{ savedPct }}% 键入</span>
    </div>

    <div class="k1s-compare">
      <div class="cmd-line is-old">
        <span class="cmd-tag">OLD</span>
        <code>{{ current.rawCmd }}</code>
      </div>
      <div class="cmd-line is-new">
        <span class="cmd-tag">K1S</span>
        <code>$ {{ current.shortCmd }}</code>
      </div>
    </div>

    <div class="k1s-table" role="region" aria-label="模拟集群输出">
      <div v-for="row in current.rows" :key="row.name" class="k1s-row">
        <span class="pod-dot" aria-hidden="true" />
        <span class="pod-name">{{ row.name }}</span>
        <span class="pod-status">{{ row.status }}</span>
        <span class="pod-ready">{{ row.ready }}</span>
        <span class="pod-age">{{ row.age }}</span>
      </div>
    </div>

    <button
      type="button"
      class="k1s-launch"
      @click="emit('runTerminal', 'k1s get pods')"
    >
      <span>在 ⌘K 终端查看全部 {{ worksCount ?? 20 }} 个作品 Pod</span>
      <span aria-hidden="true">→</span>
    </button>
  </div>
</template>

<style scoped>
.k1s-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
  font-family: var(--font-mono);
}

.k1s-tabs {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
}

.k1s-pills {
  display: inline-flex;
  gap: 0.3rem;
  flex-wrap: wrap;
}

.k1s-pill {
  font-size: 0.68rem;
  font-weight: 600;
  padding: 0.24rem 0.56rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.k1s-pill:hover {
  color: var(--text);
  border-color: var(--border-strong);
}

.k1s-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.k1s-saved {
  font-size: 0.64rem;
  font-weight: 700;
  color: var(--live);
  background: var(--live-soft);
  padding: 0.15rem 0.45rem;
  border-radius: 4px;
  white-space: nowrap;
}

.k1s-compare {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.58rem 0.72rem;
  display: flex;
  flex-direction: column;
  gap: 0.36rem;
  font-size: 0.7rem;
  overflow: hidden;
}

.cmd-line {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  min-width: 0;
}

.cmd-line code {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.cmd-tag {
  font-size: 0.58rem;
  font-weight: 700;
  padding: 0.08rem 0.32rem;
  border-radius: 3px;
  flex-shrink: 0;
}

.cmd-line.is-old {
  color: var(--text-dim);
}

.cmd-line.is-old code {
  text-decoration: line-through;
  text-decoration-color: var(--text-dim);
}

.cmd-line.is-old .cmd-tag {
  background: var(--surface-2);
  color: var(--text-dim);
}

.cmd-line.is-new {
  color: var(--text);
  font-weight: 600;
}

.cmd-line.is-new .cmd-tag {
  background: var(--accent-soft);
  color: var(--accent);
}

.k1s-table {
  display: flex;
  flex-direction: column;
  gap: 0.34rem;
  font-size: 0.68rem;
}

.k1s-row {
  display: grid;
  grid-template-columns: 8px minmax(0, 1fr) auto auto auto;
  align-items: center;
  gap: 0.55rem;
  padding: 0.34rem 0.55rem;
  border-radius: 5px;
  background: var(--surface);
  border: 1px solid var(--border);
}

.pod-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--live);
}

.pod-name {
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pod-status {
  color: var(--live);
  font-size: 0.64rem;
}

.pod-ready,
.pod-age {
  color: var(--text-dim);
  font-size: 0.64rem;
  font-variant-numeric: tabular-nums;
}

.k1s-launch {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.48rem 0.72rem;
  border-radius: 6px;
  border: 1px dashed var(--border-accent);
  background: var(--accent-soft);
  color: var(--accent);
  font-size: 0.7rem;
  font-weight: 600;
  transition: background-color 0.2s ease;
}

.k1s-launch:hover {
  background: var(--accent-glow);
}
</style>
