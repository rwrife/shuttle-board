import type { CalEvent } from './types';

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Merge event lists from several feeds into one sorted list.
 * Duplicates (same kid + uid + start, or same kid + title + start + end) collapse to one.
 */
export function mergeEvents(...lists: CalEvent[][]): CalEvent[] {
  const seen = new Set<string>();
  const out: CalEvent[] = [];
  for (const e of lists.flat()) {
    const k1 = `u|${e.kidId}|${e.uid}|${e.start}`;
    const k2 = `t|${e.kidId}|${norm(e.title)}|${e.start}|${e.end}`;
    if (seen.has(k1) || seen.has(k2)) continue;
    seen.add(k1);
    seen.add(k2);
    out.push(e);
  }
  return out.sort((a, b) => a.start - b.start || a.end - b.end);
}
