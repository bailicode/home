/** 中文 / 日文 / 韩文 IME 组合态守卫 */
export function isImeComposing(
  event: Pick<KeyboardEvent, 'isComposing' | 'keyCode'> | null | undefined,
): boolean {
  if (!event) return false;
  return Boolean(event.isComposing || event.keyCode === 229);
}

/** 仅响应非组合态、无修饰键的裸 Enter */
export function isPlainEnter(event: KeyboardEvent | null | undefined): boolean {
  if (!event || event.key !== 'Enter') return false;
  if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
  return !isImeComposing(event);
}
