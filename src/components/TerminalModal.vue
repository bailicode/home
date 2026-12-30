<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { SiteConfig, WorkItem } from '@/types/portfolio';
import { useTheme } from '@/composables/useTheme';
import { useOverlayFocus } from '@/composables/useOverlayFocus';
import { isImeComposing, isPlainEnter } from '@/utils/ime';
import { autocompleteCommand, executeCommand, type TerminalLine } from '@/utils/terminalEngine';

const props = defineProps<{
  open: boolean;
  initialCommand?: string;
  site: SiteConfig;
  works: WorkItem[];
}>();

const emit = defineEmits<{
  close: [];
  selectWork: [work: WorkItem];
}>();

const { theme, setTheme, toggleTheme } = useTheme();

const inputText = ref('');
const composing = ref(false);
const inputEl = ref<HTMLInputElement | null>(null);
const scrollEl = ref<HTMLElement | null>(null);
const windowEl = ref<HTMLElement | null>(null);
const history = ref<string[]>([]);
const historyPtr = ref(-1);
let seq = 0;

function makeId() {
  seq += 1;
  return `ln-${seq}`;
}

const lines = ref<TerminalLine[]>([
  { id: makeId(), kind: 'accent', text: 'BAILI WORKBENCH SHELL v2.0 — 输入 help 查看全部命令，按 Tab 自动补全' },
  { id: makeId(), kind: 'muted', text: `提示：试试 \`k1s get pods\` 把 ${props.works.length} 个作品变成可点击的 Kubernetes Pod 列表。` },
]);

const QUICK_COMMANDS = [
  'k1s get pods',
  'neofetch',
  'ls desktop',
  'grep k8s',
  'theme',
  'rm -rf /',
];

function scrollToBottom() {
  nextTick(() => {
    if (scrollEl.value) {
      scrollEl.value.scrollTop = scrollEl.value.scrollHeight;
    }
  });
}

function runCommand(raw: string) {
  const cmd = raw.trim();
  if (!cmd) return;

  lines.value.push({ id: makeId(), kind: 'cmd', text: `$ ${cmd}` });
  history.value = [cmd, ...history.value.filter((item) => item !== cmd)].slice(0, 30);
  historyPtr.value = -1;

  const result = executeCommand(cmd, {
    site: props.site,
    works: props.works,
    theme: theme.value,
    setTheme,
    toggleTheme,
    openWork: (work) => emit('selectWork', work),
  });

  if (result.clear) {
    lines.value = [];
  } else {
    for (const ln of result.lines) {
      lines.value.push({ ...ln, id: makeId() });
    }
  }

  inputText.value = '';
  scrollToBottom();

  if (result.close) {
    setTimeout(() => emit('close'), 120);
  }
}

function onSubmit() {
  if (composing.value) return;
  runCommand(inputText.value);
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (!props.open || isImeComposing(e)) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close');
  }
}

onMounted(() => window.addEventListener('keydown', onGlobalKeydown));
onBeforeUnmount(() => window.removeEventListener('keydown', onGlobalKeydown));

function onInputKeydown(e: KeyboardEvent) {
  if (isImeComposing(e)) return;
  if (e.key === 'Enter' && !isPlainEnter(e)) return;
  if (e.key === 'ArrowUp') {
    if (!history.value.length) return;
    e.preventDefault();
    historyPtr.value = Math.min(history.value.length - 1, historyPtr.value + 1);
    inputText.value = history.value[historyPtr.value];
    return;
  }
  if (e.key === 'ArrowDown') {
    if (historyPtr.value <= 0) {
      historyPtr.value = -1;
      inputText.value = '';
      return;
    }
    e.preventDefault();
    historyPtr.value -= 1;
    inputText.value = history.value[historyPtr.value];
    return;
  }
  if (e.key === 'Tab') {
    const completed = autocompleteCommand(inputText.value, props.works);
    if (completed) {
      e.preventDefault();
      inputText.value = completed;
    }
  }
}

function clickWorkRow(workId?: string) {
  if (!workId) return;
  const target = props.works.find((w) => w.id === workId);
  if (!target) return;
  emit('selectWork', target);
  emit('close');
}

useOverlayFocus(() => props.open, () => windowEl.value, { focusSelector: '.term-input' });

watch(
  () => props.open,
  (isOpen) => {
    if (isOpen) {
      nextTick(() => {
        if (props.initialCommand) {
          runCommand(props.initialCommand);
        } else {
          scrollToBottom();
        }
      });
    }
  },
);
</script>

<template>
  <Teleport to="body">
    <Transition name="term-fade">
      <div
        v-if="open"
        class="term-backdrop"
        role="dialog"
        aria-modal="true"
        aria-label="百里极客迷你终端"
        @click.self="emit('close')"
      >
        <div ref="windowEl" tabindex="-1" class="term-window">
          <!-- Window Title Bar -->
          <div class="term-bar">
            <div class="term-dots" aria-hidden="true">
              <span class="dot is-accent" />
              <span class="dot" />
              <span class="dot" />
            </div>
            <div class="term-title">baili@bailicode: ~/home — zsh</div>
            <button type="button" class="term-close" aria-label="关闭终端" @click="emit('close')">
              <kbd class="kbd-cap">ESC</kbd>
            </button>
          </div>

          <!-- Terminal Output Viewport -->
          <div ref="scrollEl" class="term-output" @click="inputEl?.focus()">
            <template v-for="ln in lines" :key="ln.id">
              <button
                v-if="ln.kind === 'work-row'"
                type="button"
                class="term-line is-work-row"
                @click.stop="clickWorkRow(ln.workId)"
              >
                <span class="row-mono">{{ ln.text }}</span>
                <span v-if="ln.badge" class="row-badge" :class="{ 'is-live': ln.badge === 'LIVE' }">
                  {{ ln.badge }}
                </span>
              </button>
              <div v-else class="term-line" :class="`is-${ln.kind}`">{{ ln.text }}</div>
            </template>
          </div>

          <!-- Prompt Input Bar -->
          <form class="term-input-row" @submit.prevent="onSubmit">
            <span class="prompt-label">baili@home:~$</span>
            <input
              ref="inputEl"
              v-model="inputText"
              type="text"
              class="term-input"
              placeholder="输入命令，例如 k1s get pods / neofetch / help..."
              autocomplete="off"
              autocapitalize="off"
              spellcheck="false"
              @keydown="onInputKeydown"
              @compositionstart="composing = true"
              @compositionend="composing = false"
            />
            <button type="submit" class="run-btn">RUN ↵</button>
          </form>

          <!-- Clickable Quick Commands Strip -->
          <div class="term-chips">
            <span class="chips-label">快捷指令：</span>
            <button
              v-for="cmd in QUICK_COMMANDS"
              :key="cmd"
              type="button"
              class="cmd-chip"
              @click="runCommand(cmd)"
            >
              {{ cmd }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.term-backdrop {
  position: fixed;
  inset: 0;
  z-index: 140;
  background: var(--backdrop);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
}

@supports (backdrop-filter: blur(8px)) {
  @media (min-width: 768px) and (prefers-reduced-motion: no-preference) {
    .term-backdrop {
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
    }
  }
}

.term-window {
  width: 100%;
  max-width: 780px;
  max-height: 82vh;
  background: #0d0f13;
  color: #ebece8;
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--radius-lg);
  box-shadow: 0 36px 100px -18px rgba(0, 0, 0, 0.88);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  font-family: var(--font-mono);
}

.term-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0.72rem 1rem;
  background: #14171d;
  border-bottom: 1px solid rgba(255, 255, 255, 0.09);
}

.term-dots {
  display: inline-flex;
  gap: 0.42rem;
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.18);
}

.dot.is-accent {
  background: #ff541f;
}

.term-title {
  font-size: 0.72rem;
  color: #9ba1ad;
  letter-spacing: 0.04em;
}

.term-close {
  color: #9ba1ad;
}

.term-close :deep(.kbd-cap) {
  background: #1c2028;
  border-color: rgba(255, 255, 255, 0.18);
  color: #c8ccd4;
}

.term-output {
  flex: 1;
  min-height: 290px;
  max-height: 440px;
  overflow-y: auto;
  padding: 1rem 1.15rem;
  display: flex;
  flex-direction: column;
  gap: 0.32rem;
  font-size: 0.78rem;
  line-height: 1.55;
}

.term-line {
  white-space: pre-wrap;
  word-break: break-word;
}

.term-line.is-cmd {
  color: #ffffff;
  font-weight: 700;
  margin-top: 0.45rem;
}

.term-line.is-accent {
  color: #ff6e40;
  font-weight: 600;
}

.term-line.is-success {
  color: #4ade80;
}

.term-line.is-error {
  color: #f87171;
}

.term-line.is-muted {
  color: #828894;
}

.term-line.is-code {
  color: #d3d7df;
}

.term-line.is-work-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  width: 100%;
  text-align: left;
  padding: 0.34rem 0.55rem;
  border-radius: 6px;
  color: #e4e7ee;
  border: 1px solid transparent;
  transition:
    background-color 0.14s ease,
    border-color 0.14s ease;
}

.term-line.is-work-row:hover {
  background: rgba(255, 84, 31, 0.14);
  border-color: rgba(255, 84, 31, 0.42);
  color: #ffffff;
}

.row-mono {
  white-space: pre;
  overflow: hidden;
  text-overflow: ellipsis;
}

.row-badge {
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.1rem 0.38rem;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.08);
  color: #b4bac6;
  flex-shrink: 0;
}

.row-badge.is-live {
  background: rgba(34, 197, 94, 0.16);
  color: #4ade80;
}

.term-input-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.78rem 1.15rem;
  background: #13161c;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.prompt-label {
  color: #ff541f;
  font-size: 0.78rem;
  font-weight: 700;
  flex-shrink: 0;
}

.term-input {
  flex: 1;
  min-width: 0;
  font-size: 0.82rem;
  color: #ffffff;
  border-radius: 4px;
}

.term-input:focus-visible {
  outline: 2px solid #ff541f;
  outline-offset: 3px;
}

.term-input::placeholder {
  color: #5f6673;
}

.run-btn {
  font-size: 0.68rem;
  font-weight: 700;
  padding: 0.32rem 0.62rem;
  border-radius: 5px;
  background: #ff541f;
  color: #0b0c0e;
  flex-shrink: 0;
}

.run-btn:hover {
  background: #ff6b3d;
}

.term-chips {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.4rem;
  padding: 0.65rem 1.15rem 0.8rem;
  background: #101217;
  border-top: 1px solid rgba(255, 255, 255, 0.07);
}

.chips-label {
  font-size: 0.66rem;
  color: #777e8c;
}

.cmd-chip {
  font-size: 0.68rem;
  padding: 0.2rem 0.52rem;
  border-radius: 5px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.04);
  color: #c8ccd4;
  transition: all 0.15s ease;
}

.cmd-chip:hover {
  border-color: #ff541f;
  color: #ff6e40;
  background: rgba(255, 84, 31, 0.12);
}

.term-fade-enter-active,
.term-fade-leave-active {
  transition: opacity 0.2s ease;
}

.term-fade-enter-active .term-window,
.term-fade-leave-active .term-window {
  transition: transform 0.24s var(--ease-out-expo);
}

.term-fade-enter-from,
.term-fade-leave-to {
  opacity: 0;
}

.term-fade-enter-from .term-window,
.term-fade-leave-to .term-window {
  transform: scale(0.96) translateY(10px);
}
</style>
