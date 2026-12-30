import { onBeforeUnmount, watch } from 'vue';

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(',');

let lockDepth = 0;
let savedOverflow = '';
let savedPaddingRight = '';

/** 引用计数式 body 滚动锁，避免多个浮层叠加时互相解锁 */
export function lockBodyScroll() {
  if (typeof document === 'undefined') return;
  if (lockDepth === 0) {
    savedOverflow = document.body.style.overflow;
    savedPaddingRight = document.body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbar > 0) {
      const current = parseFloat(getComputedStyle(document.body).paddingRight) || 0;
      document.body.style.paddingRight = `${current + scrollbar}px`;
    }
  }
  lockDepth += 1;
}

export function unlockBodyScroll() {
  if (typeof document === 'undefined') return;
  lockDepth = Math.max(0, lockDepth - 1);
  if (lockDepth === 0) {
    document.body.style.overflow = savedOverflow;
    document.body.style.paddingRight = savedPaddingRight;
  }
}

export function getFocusable(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) =>
      !el.hasAttribute('hidden') &&
      el.getAttribute('aria-hidden') !== 'true' &&
      (el.offsetWidth > 0 || el.offsetHeight > 0 || el === document.activeElement),
  );
}

export function trapFocus(e: KeyboardEvent, container: HTMLElement | null) {
  if (e.key !== 'Tab' || !container) return;
  const items = getFocusable(container);
  if (!items.length) return;
  const first = items[0];
  const last = items[items.length - 1];
  const active = document.activeElement as HTMLElement | null;

  if (e.shiftKey) {
    if (!active || active === first || !container.contains(active)) {
      e.preventDefault();
      last.focus();
    }
  } else if (!active || active === last || !container.contains(active)) {
    e.preventDefault();
    first.focus();
  }
}

/** 浮层通用焦点管理：打开时锁滚动并聚焦，Tab 循环，关闭时还原焦点与滚动 */
export function useOverlayFocus(
  isOpen: () => boolean,
  getContainer: () => HTMLElement | null,
  options: { focusSelector?: string } = {},
) {
  let previousFocus: HTMLElement | null = null;
  let locked = false;
  let frame: number | null = null;

  function onKeydown(e: KeyboardEvent) {
    if (!isOpen()) return;
    trapFocus(e, getContainer());
  }

  watch(
    isOpen,
    (open) => {
      if (open) {
        previousFocus =
          document.activeElement instanceof HTMLElement ? document.activeElement : null;
        lockBodyScroll();
        locked = true;
        window.addEventListener('keydown', onKeydown);
        if (frame !== null) cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => {
          frame = null;
          if (!isOpen()) return;
          const container = getContainer();
          const target =
            (options.focusSelector && container?.querySelector<HTMLElement>(options.focusSelector)) ||
            container;
          target?.focus({ preventScroll: true });
        });
      } else {
        window.removeEventListener('keydown', onKeydown);
        if (frame !== null) {
          cancelAnimationFrame(frame);
          frame = null;
        }
        if (locked) {
          unlockBodyScroll();
          locked = false;
        }
        previousFocus?.focus?.({ preventScroll: true });
        previousFocus = null;
      }
    },
    { flush: 'post' },
  );

  onBeforeUnmount(() => {
    window.removeEventListener('keydown', onKeydown);
    if (frame !== null) cancelAnimationFrame(frame);
    if (locked) unlockBodyScroll();
  });
}
