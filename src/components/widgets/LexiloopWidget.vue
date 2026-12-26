<script setup lang="ts">
import { computed, ref } from 'vue';

interface WordCard {
  word: string;
  ipaUs: string;
  ipaUk: string;
  pos: string;
  meaning: string;
  example: string;
}

const DECK: WordCard[] = [
  {
    word: 'idempotent',
    ipaUs: '/ˌaɪ.demˈpoʊ.tənt/',
    ipaUk: '/ˌaɪ.demˈpəʊ.tənt/',
    pos: 'adj.',
    meaning: '幂等的；重复执行结果保持一致的',
    example: 'Webhook retries stay safe when every handler is idempotent.',
  },
  {
    word: 'ephemeral',
    ipaUs: '/ɪˈfem.ər.əl/',
    ipaUk: '/ɪˈfem.ər.əl/',
    pos: 'adj.',
    meaning: '短暂的；瞬态的（常用于描述无状态容器与临时存储）',
    example: 'Treat Kubernetes pods as ephemeral rather than pets.',
  },
  {
    word: 'resilient',
    ipaUs: '/rɪˈzɪl.jənt/',
    ipaUk: '/rɪˈzɪl.jənt/',
    pos: 'adj.',
    meaning: '有弹性的；具备故障自愈能力的',
    example: 'Simple queues make distributed services far more resilient.',
  },
  {
    word: 'heuristic',
    ipaUs: '/hjʊˈrɪs.tɪk/',
    ipaUk: '/hjʊəˈrɪs.tɪk/',
    pos: 'adj. / n.',
    meaning: '启发式的；基于经验规则快速逼近最优解的',
    example: 'Smart compression picks presets via a fast visual heuristic.',
  },
  {
    word: 'serendipity',
    ipaUs: '/ˌser.ənˈdɪp.ə.ti/',
    ipaUk: '/ˌser.ənˈdɪp.ə.ti/',
    pos: 'n.',
    meaning: '意外发现珍宝的机缘；不期而遇的惊喜',
    example: 'Open source thrives on curiosity and quiet serendipity.',
  },
];

const index = ref(0);
const flipped = ref(false);
const accent = ref<'US' | 'UK'>('US');
const speaking = ref(false);

const card = computed(() => DECK[index.value]);

function flipCard() {
  flipped.value = !flipped.value;
}

function nextCard() {
  flipped.value = false;
  index.value = (index.value + 1) % DECK.length;
}

function speakWord() {
  speaking.value = true;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(card.value.word);
      utter.lang = accent.value === 'US' ? 'en-US' : 'en-GB';
      utter.rate = 0.92;
      utter.onend = () => {
        speaking.value = false;
      };
      utter.onerror = () => {
        speaking.value = false;
      };
      window.speechSynthesis.speak(utter);
      setTimeout(() => {
        speaking.value = false;
      }, 1500);
      return;
    } catch {
      // fall back to visual pulse only
    }
  }
  setTimeout(() => {
    speaking.value = false;
  }, 650);
}
</script>

<template>
  <div class="lx-panel" @click.stop>
    <div class="lx-top">
      <span class="lx-progress">LOOP {{ String(index + 1).padStart(2, '0') }} / {{ String(DECK.length).padStart(2, '0') }}</span>
      <div class="lx-accent-switch">
        <button
          type="button"
          class="lx-acc"
          :class="{ active: accent === 'US' }"
          @click="accent = 'US'"
        >
          US
        </button>
        <button
          type="button"
          class="lx-acc"
          :class="{ active: accent === 'UK' }"
          @click="accent = 'UK'"
        >
          UK
        </button>
      </div>
    </div>

    <button
      type="button"
      class="lx-card-stage"
      :aria-pressed="flipped"
      aria-label="点击翻转背词卡片"
      @click="flipCard"
    >
      <div class="lx-card-inner" :class="{ 'is-flipped': flipped }">
        <div class="lx-face lx-front">
          <span class="lx-pos">{{ card.pos }}</span>
          <div class="lx-word">{{ card.word }}</div>
          <div class="lx-ipa">{{ accent === 'US' ? card.ipaUs : card.ipaUk }}</div>
          <span class="lx-tip">点击卡片翻转查看释义 ↻</span>
        </div>
        <div class="lx-face lx-back">
          <div class="lx-meaning">{{ card.meaning }}</div>
          <p class="lx-example">“{{ card.example }}”</p>
          <span class="lx-tip">再次点击翻回正面</span>
        </div>
      </div>
    </button>

    <div class="lx-controls">
      <button type="button" class="lx-btn" :class="{ 'is-speaking': speaking }" @click="speakWord">
        <span aria-hidden="true">{{ speaking ? '◉' : '🔊' }}</span>
        <span>{{ speaking ? '朗读中...' : `${accent} 发音` }}</span>
      </button>
      <button type="button" class="lx-btn is-primary" @click="nextCard">
        <span>下一个词</span>
        <span aria-hidden="true">→</span>
      </button>
    </div>
  </div>
</template>

<style scoped>
.lx-panel {
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  padding: 0.9rem;
  display: flex;
  flex-direction: column;
  gap: 0.72rem;
}

.lx-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: var(--font-mono);
  font-size: 0.66rem;
}

.lx-progress {
  color: var(--text-dim);
  letter-spacing: 0.08em;
}

.lx-accent-switch {
  display: inline-flex;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 5px;
  padding: 2px;
}

.lx-acc {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  font-weight: 700;
  padding: 0.14rem 0.44rem;
  border-radius: 3px;
  color: var(--text-muted);
}

.lx-acc.active {
  background: var(--accent);
  color: var(--accent-contrast);
}

.lx-card-stage {
  perspective: 900px;
  width: 100%;
  height: 138px;
  text-align: center;
}

.lx-card-inner {
  position: relative;
  width: 100%;
  height: 100%;
  transform-style: preserve-3d;
  transition: transform 0.52s var(--ease-out-expo);
}

.lx-card-inner.is-flipped {
  transform: rotateY(180deg);
}

.lx-face {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: var(--radius-sm);
  border: 1px solid var(--border-strong);
  background: var(--surface);
  box-shadow: var(--specular);
  padding: 0.9rem 1rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
}

.lx-back {
  transform: rotateY(180deg);
  background: linear-gradient(145deg, var(--surface), var(--bg));
  border-color: var(--border-accent);
}

.lx-pos {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  color: var(--accent);
  font-weight: 600;
}

.lx-word {
  font-family: var(--font-sans);
  font-size: 1.55rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text);
}

.lx-ipa {
  font-family: var(--font-mono);
  font-size: 0.74rem;
  color: var(--text-muted);
}

.lx-meaning {
  font-size: 0.92rem;
  font-weight: 600;
  color: var(--text);
}

.lx-example {
  font-family: var(--font-serif);
  font-size: 0.78rem;
  color: var(--text-muted);
  line-height: 1.45;
  max-width: 34ch;
}

.lx-tip {
  margin-top: 0.28rem;
  font-family: var(--font-mono);
  font-size: 0.6rem;
  color: var(--text-dim);
}

.lx-controls {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.55rem;
}

.lx-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 0.46rem 0.7rem;
  border-radius: 6px;
  border: 1px solid var(--border-strong);
  background: var(--surface);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  font-weight: 600;
  color: var(--text-secondary);
  transition: all 0.16s ease;
}

.lx-btn:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.lx-btn.is-speaking {
  border-color: var(--live);
  color: var(--live);
  background: var(--live-soft);
}

.lx-btn.is-primary {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-contrast);
}

.lx-btn.is-primary:hover {
  background: var(--accent-hover);
  color: var(--accent-contrast);
}
</style>
