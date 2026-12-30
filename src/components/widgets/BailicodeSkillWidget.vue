<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue';
import { handleTablistKeydown } from '@/utils/tablist';

type RouteId = 'new' | 'legacy' | 'overnight';

interface SkillCommand {
  id: string;
  label: string;
  cmd: string;
  rhythm: string;
  desc: string;
}

interface RouteDef {
  id: RouteId;
  label: string;
  entryCmd: string;
  flow: string;
  highlights: string[];
}

const ROUTES: RouteDef[] = [
  {
    id: 'new',
    label: '新项目',
    entryCmd: 'baili-init',
    flow: '流程：init → do → done',
    highlights: ['baili-init', 'baili-do', 'baili-done'],
  },
  {
    id: 'legacy',
    label: '老项目二开',
    entryCmd: 'baili-scan',
    flow: '流程：scan → add → do → done',
    highlights: ['baili-scan', 'baili-add', 'baili-do', 'baili-done'],
  },
  {
    id: 'overnight',
    label: '过夜连跑',
    entryCmd: 'baili-dodo',
    flow: '流程：init → dodo → fix → done',
    highlights: ['baili-init', 'baili-dodo', 'baili-fix', 'baili-done'],
  },
];

const COMMANDS: SkillCommand[] = [
  {
    id: 'baili',
    label: '/baili',
    cmd: '/baili',
    rhythm: '只读秒报',
    desc: '总控导航：读 .baili/ 与代码现状，秒报进度并推荐下一步',
  },
  {
    id: 'baili-init',
    label: 'init',
    cmd: '/baili-init',
    rhythm: '问完拍板',
    desc: '从 0 立项：逐题拷问澄清 → 拍板方案与 TODO → 建 .baili/ 档案',
  },
  {
    id: 'baili-scan',
    label: 'scan',
    cmd: '/baili-scan',
    rhythm: '零代码改动',
    desc: '二开摸底：只读扫描老项目 → 输出结构地图、雷区与运行命令',
  },
  {
    id: 'baili-add',
    label: 'add',
    cmd: '/baili-add',
    rhythm: '不打乱编号',
    desc: '中途插单：评估契约与在途任务影响 → 轻量澄清 → 安全插入 TODO',
  },
  {
    id: 'baili-do',
    label: 'do',
    cmd: '/baili-do',
    rhythm: '做完即确认',
    desc: '单步执行：推进 1 个端到端纵向切片，交付 30 秒主厨 Proof 简报',
  },
  {
    id: 'baili-dodo',
    label: 'dodo',
    cmd: '/baili-dodo',
    rhythm: '无人值守',
    desc: '过夜连跑：护栏体检 → DAG 连续推进自动切片 → 隔离 [!] → 交晨报',
  },
  {
    id: 'baili-fix',
    label: 'fix',
    cmd: '/baili-fix',
    rhythm: '必留护栏',
    desc: '修 Bug 固护栏：复现取证 → 根因最小修复 → 强制补永久防复发检查',
  },
  {
    id: 'baili-done',
    label: 'done',
    cmd: '/baili-done',
    rhythm: '绝不擅自 push',
    desc: '阶段收尾：全量终验 → 同步 .baili/ 档案 → 确认后再 Git 提交',
  },
];

const INSTALL_CMD = 'npx -y skills add bailicode/baili-skills';

const activeRouteId = ref<RouteId>('new');
const activeCmdId = ref<string>('baili-init');
const copied = ref(false);
let copyTimer: ReturnType<typeof setTimeout> | undefined;

const currentRoute = computed(
  () => ROUTES.find((r) => r.id === activeRouteId.value) ?? ROUTES[0],
);
const currentCmd = computed(
  () => COMMANDS.find((c) => c.id === activeCmdId.value) ?? COMMANDS[0],
);

function selectRoute(route: RouteDef) {
  activeRouteId.value = route.id;
  activeCmdId.value = route.entryCmd;
}

function isInRoute(cmdId: string): boolean {
  return currentRoute.value.highlights.includes(cmdId);
}

async function copyInstallCmd() {
  try {
    await navigator.clipboard.writeText(INSTALL_CMD);
    copied.value = true;
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copied.value = false;
    }, 1800);
  } catch {
    // ignore clipboard permission errors
  }
}

onBeforeUnmount(() => {
  if (copyTimer) clearTimeout(copyTimer);
});
</script>

<template>
  <div class="bs-panel" @click.stop>
    <div class="bs-top">
      <div class="bs-routes" role="tablist" aria-label="baili-skills 推荐工作流">
        <button
          v-for="(route, idx) in ROUTES"
          :key="route.id"
          type="button"
          role="tab"
          :aria-selected="activeRouteId === route.id"
          class="bs-pill"
          :class="{ active: activeRouteId === route.id }"
          @click="selectRoute(route)"
          @keydown="handleTablistKeydown($event, idx, ROUTES.length, (next) => selectRoute(ROUTES[next]))"
        >
          {{ route.label }}
        </button>
      </div>
      <span class="bs-badge">23+ AGENTS</span>
    </div>

    <div class="bs-cmd-grid" role="group" aria-label="8 个核心技能命令">
      <button
        v-for="item in COMMANDS"
        :key="item.id"
        type="button"
        class="bs-cmd-btn"
        :class="{
          active: activeCmdId === item.id,
          'in-route': isInRoute(item.id),
        }"
        @click="activeCmdId = item.id"
      >
        <span class="bs-dot" :class="{ lit: isInRoute(item.id) }" aria-hidden="true" />
        <span class="bs-cmd-lbl">{{ item.label }}</span>
      </button>
    </div>

    <div class="bs-readout" role="region" :aria-label="`${currentCmd.cmd} 命令说明`">
      <div class="bs-readout-head">
        <code class="bs-active-cmd">{{ currentCmd.cmd }}</code>
        <span class="bs-rhythm">{{ currentCmd.rhythm }} · light/strict 护栏</span>
      </div>
      <p class="bs-desc">{{ currentCmd.desc }}</p>
      <div class="bs-flow">{{ currentRoute.flow }}</div>
    </div>

    <button
      type="button"
      class="bs-install"
      :title="copied ? '已复制安装命令' : '点击复制 npx 安装命令'"
      @click="copyInstallCmd"
    >
      <code class="bs-install-cmd">$ {{ INSTALL_CMD }}</code>
      <span class="bs-copy-state" :class="{ 'is-copied': copied }" aria-live="polite">
        {{ copied ? '已复制 ✓' : '复制' }}
      </span>
    </button>
  </div>
</template>

<style scoped>
.bs-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.68rem;
  font-family: var(--font-mono);
}

.bs-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.bs-routes {
  display: inline-flex;
  gap: 0.28rem;
  flex-wrap: wrap;
}

.bs-pill {
  font-size: 0.66rem;
  font-weight: 600;
  padding: 0.22rem 0.5rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  transition: all 0.16s ease;
}

.bs-pill:hover {
  color: var(--text);
  border-color: var(--border-strong);
}

.bs-pill.active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.bs-badge {
  font-size: 0.6rem;
  font-weight: 700;
  color: var(--live);
  background: var(--live-soft);
  padding: 0.15rem 0.42rem;
  border-radius: 4px;
  white-space: nowrap;
}

.bs-cmd-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.34rem;
}

@media (max-width: 400px) {
  .bs-cmd-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

.bs-cmd-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.28rem;
  padding: 0.38rem 0.28rem;
  border-radius: 5px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-muted);
  font-size: 0.66rem;
  font-weight: 600;
  min-width: 0;
  transition: all 0.15s ease;
}

.bs-cmd-btn:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.bs-cmd-btn.in-route {
  color: var(--text-secondary);
  border-color: var(--border-strong);
}

.bs-cmd-btn.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.bs-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: transparent;
  flex-shrink: 0;
}

.bs-dot.lit {
  background: var(--accent);
}

.bs-cmd-lbl {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bs-readout {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.56rem 0.7rem;
  display: flex;
  flex-direction: column;
  gap: 0.28rem;
}

.bs-readout-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  flex-wrap: wrap;
}

.bs-active-cmd {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--accent);
}

.bs-rhythm {
  font-size: 0.58rem;
  color: var(--text-dim);
}

.bs-desc {
  font-family: var(--font-sans);
  font-size: 0.74rem;
  color: var(--text-secondary);
  line-height: 1.45;
}

.bs-flow {
  font-size: 0.62rem;
  color: var(--text-muted);
}

.bs-install {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding: 0.44rem 0.66rem;
  border-radius: 6px;
  border: 1px dashed var(--border-accent);
  background: var(--accent-soft);
  color: var(--text);
  font-size: 0.66rem;
  min-width: 0;
  transition: background-color 0.2s ease;
}

.bs-install:hover {
  background: var(--accent-glow);
}

.bs-install-cmd {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  min-width: 0;
}

.bs-copy-state {
  font-size: 0.64rem;
  font-weight: 700;
  color: var(--accent);
  flex-shrink: 0;
}

.bs-copy-state.is-copied {
  color: var(--live);
  animation: copyPop 0.28s var(--ease-ui);
}

@keyframes copyPop {
  0% {
    transform: scale(0.8);
  }
  60% {
    transform: scale(1.1);
  }
  100% {
    transform: scale(1);
  }
}
</style>
