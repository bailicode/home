import { ref } from 'vue';
import { wipeTheme, type ThemeOrigin } from '@/utils/themeWipe';

export type ThemeMode = 'dark' | 'light';

const STORAGE_KEY = 'baili-theme';

function readInitialTheme(): ThemeMode {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
  }
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

const theme = ref<ThemeMode>(readInitialTheme());

function commitTheme(next: ThemeMode) {
  theme.value = next;
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', next);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', next === 'light' ? '#f3f1ea' : '#0b0c0e');
    }
  }
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    // ignore storage errors
  }
}

function applyTheme(next: ThemeMode, origin?: ThemeOrigin) {
  if (next === theme.value) return;
  wipeTheme(() => commitTheme(next), origin);
}

export function useTheme() {
  function toggleTheme(origin?: ThemeOrigin) {
    applyTheme(theme.value === 'dark' ? 'light' : 'dark', origin);
  }

  function setTheme(next: ThemeMode, origin?: ThemeOrigin) {
    applyTheme(next, origin);
  }

  return {
    theme,
    toggleTheme,
    setTheme,
  };
}
