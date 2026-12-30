export function nextTabIndex(e: KeyboardEvent, current: number, total: number): number | null {
  if (total <= 0) return null;
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowDown':
      return (current + 1) % total;
    case 'ArrowLeft':
    case 'ArrowUp':
      return (current - 1 + total) % total;
    case 'Home':
      return 0;
    case 'End':
      return total - 1;
    default:
      return null;
  }
}

/** 统一 tablist 方向键/Home/End 导航，并同步激活与焦点 */
export function handleTablistKeydown(
  e: KeyboardEvent,
  current: number,
  total: number,
  select: (next: number) => void,
) {
  const next = nextTabIndex(e, current, total);
  if (next === null) return;
  e.preventDefault();
  select(next);
  const list = e.currentTarget instanceof HTMLElement ? e.currentTarget.parentElement : null;
  const target = list?.querySelectorAll<HTMLElement>('[role="tab"]')[next];
  target?.focus();
}
