<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import type { WorkItem } from '@/types/portfolio';
import { CATEGORIES, getFeaturedWorks, portfolio } from '@/data/portfolio';
import { useTheme } from '@/composables/useTheme';
import { useGithubTelemetry } from '@/composables/useGithubTelemetry';
import { initBaiduAnalytics } from '@/composables/useAnalytics';
import { isImeComposing } from '@/utils/ime';
import SiteHeader from './components/SiteHeader.vue';
import HeroSection from './components/HeroSection.vue';
import FeaturedLab from './components/FeaturedLab.vue';
import WorksArchive from './components/WorksArchive.vue';
import EngineerSpecSection from './components/EngineerSpecSection.vue';
import AboutSection from './components/AboutSection.vue';
import SiteFooter from './components/SiteFooter.vue';
import WorkDrawer from './components/WorkDrawer.vue';
import TerminalModal from './components/TerminalModal.vue';
import AmbientField3D from './components/AmbientField3D.vue';

const { toggleTheme } = useTheme();
const extraGithubHandles = Array.from(
  new Set(
    portfolio.works
      .map((w) => w.githubRepo?.split('/')[0])
      .filter((owner): owner is string => Boolean(owner)),
  ),
);
const { telemetry, load: loadGithubTelemetry, getRepoStats } = useGithubTelemetry(
  portfolio.site.handle,
  extraGithubHandles,
);

const featuredWorks = getFeaturedWorks();
const activeWork = ref<WorkItem | null>(null);
const terminalOpen = ref(false);
const pendingCommand = ref<string | undefined>(undefined);
const archiveRef = ref<InstanceType<typeof WorksArchive> | null>(null);

const KONAMI_SEQ = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
let konamiPos = 0;

function openTerminal(command?: string) {
  pendingCommand.value = command;
  activeWork.value = null;
  terminalOpen.value = true;
}

function closeTerminal() {
  terminalOpen.value = false;
  pendingCommand.value = undefined;
}

function openWorkDrawer(work: WorkItem) {
  terminalOpen.value = false;
  pendingCommand.value = undefined;
  activeWork.value = work;
}

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    tag === 'BUTTON' ||
    tag === 'A' ||
    target.isContentEditable ||
    target.getAttribute('role') === 'button'
  );
}

function onGlobalKeydown(e: KeyboardEvent) {
  if (isImeComposing(e)) return;

  // Cmd+K or Ctrl+K toggles Baili Mini-Terminal
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    if (terminalOpen.value) {
      closeTerminal();
    } else {
      openTerminal();
    }
    return;
  }

  // Konami Code easter egg
  const expected = KONAMI_SEQ[konamiPos];
  if (e.key === expected || e.key.toLowerCase() === expected) {
    konamiPos += 1;
    if (konamiPos === KONAMI_SEQ.length) {
      konamiPos = 0;
      openTerminal('konami');
      return;
    }
  } else {
    konamiPos = 0;
  }

  if (isTypingTarget(e.target) || terminalOpen.value || activeWork.value) return;

  if (e.key === '/') {
    e.preventDefault();
    archiveRef.value?.focusSearch();
  } else if (e.key.toLowerCase() === 't' && !e.metaKey && !e.ctrlKey && !e.altKey) {
    e.preventDefault();
    toggleTheme();
  }
}

onMounted(() => {
  loadGithubTelemetry();
  initBaiduAnalytics(portfolio.site.baidu_tongji);
  window.addEventListener('keydown', onGlobalKeydown);
});

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onGlobalKeydown);
});
</script>

<template>
  <div class="ambient-grid" aria-hidden="true" />
  <AmbientField3D />
  <div class="ambient-grain" aria-hidden="true" />

  <div class="page-shell">
    <SiteHeader :site="portfolio.site" @open-terminal="openTerminal" />

    <main>
      <HeroSection
        :site="portfolio.site"
        :works-count="portfolio.works.length"
        :domain-count="CATEGORIES.length - 1"
        :telemetry="telemetry"
        @open-terminal="openTerminal"
      />

      <FeaturedLab
        :works="featuredWorks"
        :total-works-count="portfolio.works.length"
        :get-repo-stats="getRepoStats"
        @select="openWorkDrawer"
        @run-terminal="openTerminal"
      />

      <WorksArchive
        ref="archiveRef"
        :works="portfolio.works"
        :get-repo-stats="getRepoStats"
        @select="openWorkDrawer"
      />

      <EngineerSpecSection :site="portfolio.site" :telemetry="telemetry" />

      <AboutSection :site="portfolio.site" />
    </main>

    <SiteFooter :site="portfolio.site" @open-terminal="openTerminal" />
  </div>

  <WorkDrawer
    :work="activeWork"
    :works="portfolio.works"
    :get-repo-stats="getRepoStats"
    @close="activeWork = null"
    @select="openWorkDrawer"
  />

  <TerminalModal
    :open="terminalOpen"
    :initial-command="pendingCommand"
    :site="portfolio.site"
    :works="portfolio.works"
    @close="closeTerminal"
    @select-work="openWorkDrawer"
  />
</template>
