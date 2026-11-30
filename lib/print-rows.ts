export function padRows<T>(items: T[], min = 6): (T | null)[] {
  const extra = Math.max(0, min - items.length);
  return [...items, ...Array.from({ length: extra }, () => null)];
}
