<script setup lang="ts">
import { computed, ref } from 'vue';
import { handleTablistKeydown } from '@/utils/tablist';

interface WorkbenchModule {
  id: string;
  code: string;
  name: string;
  shortName: string;
  features: string[];
}

const MODULES: WorkbenchModule[] = [
  {
    id: 'ai',
    code: 'MOD.01',
    name: 'AI 新闻',
    shortName: 'AI 新闻',
    features: [
      'AIHOT 实时资讯、日报与热门事件追踪',
      '模型与配额重置监控，支持桌面推送提醒',
      '本地缓存直连，阅读记录不上传任何云端',
    ],
  },
  {
    id: 'github',
    code: 'MOD.02',
    name: 'GitHub 榜单',
    shortName: 'GitHub 榜',
    features: [
      'TrendShift 6 周期榜单与仓库星图可视化',
      '内置 Go 采集器，支持历史排名上下文对比',
      '多模型 AI 中文解读与一键仓库收藏管理',
    ],
  },
  {
    id: 'todo',
    code: 'MOD.03',
    name: 'TODO 与打卡',
    shortName: 'TODO 打卡',
    features: [
      '层次化任务树、看板视图与专注计时统计',
      '独立习惯打卡，支持补签与阶段激励发放',
      '修仙境界、灵石流水账与个人成就徽章墙',
    ],
  },
  {
    id: 'notes',
    code: 'MOD.04',
    name: '笔记与股票投研',
    shortName: '笔记 & 投研',
    features: [
      'Markdown 自由笔记、标签检索与回收站',
      '本地图片资产目录（notes/assets/）统一管理',
      '持仓净值快照、A 股只读清单与行业图谱',
    ],
  },
  {
    id: 'music',
    code: 'MOD.05',
    name: '音乐与 DLNA',
    shortName: '音乐 DLNA',
    features: [
      '发现音乐、歌单检索与逐字同步歌词面板',
      '底部常驻播放条，支持跨应用重启断点续播',
      '局域网 DLNA 设备自动发现与无损投屏播放',
    ],
  },
  {
    id: 'sys',
    code: 'MOD.06',
    name: '系统监控与健康',
    shortName: '监控 & 健康',
    features: [
      '进程监控（AI 中文标注）、端口占用与 GPU',
      '久坐 / 补水 / 护眼排程与动态错峰防连环',
      '多屏强制锁屏休息、空闲重置与 7 日统计',
    ],
  },
];

const QUICK_ACTIONS = [
  'AI 资讯一键转笔记',
  'GitHub 仓库转今日待办',
  'SQLite VACUUM INTO 热备份',
  '切换日出日落主题',
];

const ALWAYS_ON_CORE_COUNT = 4;

const activeId = ref<string>(MODULES[0].id);
const mountedState = ref<Record<string, boolean>>({
  ai: true,
  github: true,
  todo: true,
  notes: true,
  music: true,
  sys: true,
});
const actionIdx = ref(-1);

const activeModule = computed(
  () => MODULES.find((m) => m.id === activeId.value) ?? MODULES[0],
);
const isActiveMounted = computed(() => Boolean(mountedState.value[activeModule.value.id]));
const mountedCount = computed(
  () =>
    ALWAYS_ON_CORE_COUNT +
    MODULES.reduce((acc, m) => acc + (mountedState.value[m.id] ? 1 : 0), 0),
);

const currentAction = computed(() =>
  actionIdx.value >= 0 ? QUICK_ACTIONS[actionIdx.value] : null,
);
const nextActionLabel = computed(() =>
  QUICK_ACTIONS[(actionIdx.value + 1) % QUICK_ACTIONS.length],
);

function toggleModuleMount() {
  const id = activeModule.value.id;
  mountedState.value[id] = !mountedState.value[id];
}

function triggerQuickAction() {
  actionIdx.value = (actionIdx.value + 1) % QUICK_ACTIONS.length;
}
</script>

<template>
  <div class="bw-panel" @click.stop>
    <div class="bw-top">
      <div class="bw-chip">
        <span class="status-led" aria-hidden="true" />
        <span>BAILIDESK · LOCAL-ONLY · {{ mountedCount }}/10 MODS</span>
      </div>
      <button
        type="button"
        class="bw-cmd-pill"
        :title="`点击模拟：Ctrl+K → ${nextActionLabel}`"
        @click="triggerQuickAction"
      >
        <span class="bw-cmd-key">Ctrl+K</span>
        <span class="bw-cmd-text">→ {{ currentAction || QUICK_ACTIONS[0] }}</span>
      </button>
    </div>

    <div class="bw-body">
      <div class="bw-modules" role="tablist" aria-label="BailiDesk 核心模块">
        <button
          v-for="(mod, idx) in MODULES"
          :key="mod.id"
          type="button"
          role="tab"
          :aria-selected="activeId === mod.id"
          class="bw-mod-btn"
          :class="{
            active: activeId === mod.id,
            'is-unloaded': !mountedState[mod.id],
          }"
          @click="activeId = mod.id"
          @keydown="handleTablistKeydown($event, idx, MODULES.length, (next) => (activeId = MODULES[next].id))"
        >
          <span
            class="bw-mod-led"
            :class="{ 'is-off': !mountedState[mod.id] }"
            aria-hidden="true"
          />
          <span class="bw-mod-name">{{ mod.shortName }}</span>
        </button>
      </div>

      <div class="bw-detail" role="region" :aria-label="`${activeModule.name} 模块状态`">
        <div class="bw-detail-head">
          <div class="bw-detail-title">
            <span class="bw-code">{{ activeModule.code }}</span>
            <span class="bw-name">{{ activeModule.name }}</span>
          </div>
          <button
            type="button"
            class="bw-mount-toggle"
            :class="{ 'is-on': isActiveMounted }"
            :aria-pressed="isActiveMounted"
            @click="toggleModuleMount"
          >
            {{ isActiveMounted ? '已挂载 ON' : '已卸载 OFF' }}
          </button>
        </div>

        <ul v-if="isActiveMounted" class="bw-feature-list">
          <li v-for="(feat, i) in activeModule.features" :key="feat">
            <span class="bw-feat-idx">0{{ i + 1 }}</span>
            <span>{{ feat }}</span>
          </li>
        </ul>

        <div v-else class="bw-unloaded-box">
          <span class="bw-unloaded-code">ADR-0009 // UNLOADED</span>
          <p class="bw-unloaded-text">
            模块已卸载 · 下次启动不加载后端服务，零内存占用
          </p>
          <button type="button" class="bw-restore-btn" @click="toggleModuleMount">
            重新挂载模块 ↻
          </button>
        </div>
      </div>
    </div>

    <div class="bw-footer">
      <span v-if="currentAction" class="bw-stat is-feedback">
        ✓ 已执行：{{ currentAction }}
      </span>
      <span v-else class="bw-stat">
        Go + Wails v2 + Vue 3 · 无 CGO SQLite · 零云端上传
      </span>
      <button type="button" class="bw-action-btn" @click="triggerQuickAction">
        <span aria-hidden="true">⌘</span>
        <span>Ctrl+K 命令模拟</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.bw-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.92rem 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.78rem;
}

.bw-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.5rem;
  flex-wrap: wrap;
  font-family: var(--font-mono);
  font-size: 0.65rem;
}

.bw-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  color: var(--text-secondary);
  letter-spacing: 0.05em;
  min-width: 0;
}

.bw-cmd-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  max-width: 100%;
  padding: 0.16rem 0.5rem;
  border-radius: 4px;
  background: var(--surface);
  border: 1px solid var(--border-strong);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.62rem;
  transition:
    border-color 0.16s ease,
    color 0.16s ease;
}

.bw-cmd-pill:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.bw-cmd-key {
  color: var(--accent);
  font-weight: 700;
  flex-shrink: 0;
}

.bw-cmd-text {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bw-body {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.72rem;
}

@media (min-width: 600px) {
  .bw-body {
    grid-template-columns: 0.96fr 1.04fr;
    align-items: stretch;
  }
}

.bw-modules {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.42rem;
}

.bw-mod-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.5rem 0.58rem;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text-secondary);
  font-family: var(--font-mono);
  font-size: 0.69rem;
  font-weight: 600;
  text-align: left;
  min-width: 0;
  transition:
    border-color 0.16s ease,
    background-color 0.16s ease,
    color 0.16s ease;
}

.bw-mod-btn:hover {
  border-color: var(--border-strong);
  color: var(--text);
}

.bw-mod-btn.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--accent);
}

.bw-mod-btn.is-unloaded {
  opacity: 0.58;
}

.bw-mod-led {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--live);
  flex-shrink: 0;
}

.bw-mod-led.is-off {
  background: var(--text-dim);
}

.bw-mod-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bw-detail {
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.65rem 0.78rem;
  display: flex;
  flex-direction: column;
  gap: 0.52rem;
  min-width: 0;
  min-height: 112px;
}

.bw-detail-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.45rem;
  padding-bottom: 0.42rem;
  border-bottom: 1px dashed var(--border);
}

.bw-detail-title {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
}

.bw-code {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 700;
  color: var(--accent);
  flex-shrink: 0;
}

.bw-name {
  font-size: 0.78rem;
  font-weight: 700;
  color: var(--text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bw-mount-toggle {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  font-weight: 700;
  padding: 0.14rem 0.42rem;
  border-radius: 4px;
  border: 1px solid var(--border-strong);
  background: var(--surface-2);
  color: var(--text-muted);
  flex-shrink: 0;
  transition: all 0.16s ease;
}

.bw-mount-toggle.is-on {
  border-color: var(--live-soft);
  background: var(--live-soft);
  color: var(--live);
}

.bw-mount-toggle:hover {
  border-color: var(--accent);
}

.bw-feature-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.34rem;
  font-size: 0.72rem;
  color: var(--text-secondary);
  line-height: 1.42;
}

.bw-feature-list li {
  display: grid;
  grid-template-columns: 18px minmax(0, 1fr);
  gap: 0.32rem;
}

.bw-feat-idx {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  color: var(--text-dim);
  padding-top: 1px;
}

.bw-unloaded-box {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: flex-start;
  gap: 0.38rem;
}

.bw-unloaded-code {
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--warn);
  font-weight: 700;
}

.bw-unloaded-text {
  font-size: 0.72rem;
  color: var(--text-muted);
  line-height: 1.45;
}

.bw-restore-btn {
  font-family: var(--font-mono);
  font-size: 0.64rem;
  font-weight: 600;
  color: var(--accent);
  padding: 0.18rem 0.45rem;
  border-radius: 4px;
  background: var(--accent-soft);
  border: 1px solid var(--border-accent);
}

.bw-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 0.6rem;
  padding-top: 0.62rem;
  border-top: 1px dashed var(--border);
}

.bw-stat {
  font-family: var(--font-mono);
  font-size: 0.66rem;
  color: var(--text-muted);
}

.bw-stat.is-feedback {
  color: var(--live);
  font-weight: 600;
}

.bw-action-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  font-weight: 700;
  padding: 0.38rem 0.76rem;
  border-radius: 6px;
  background: var(--accent);
  color: var(--accent-contrast);
  transition:
    transform 0.16s ease,
    background-color 0.2s ease;
}

.bw-action-btn:hover {
  background: var(--accent-hover);
  transform: translateY(-1px);
}
</style>
