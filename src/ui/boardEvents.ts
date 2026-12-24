import { parseIcs } from '../domain/ics';
import { mergeEvents } from '../domain/merge';
import type { CalEvent } from '../domain/types';
import type { AppData } from '../storage/types';

/** Parse every feed's cached ICS for the window and merge into one list. Bad feeds are skipped. */
export function buildEvents(data: AppData, from: number, to: number): CalEvent[] {
  const lists = data.feeds.map((f) => {
    try {
      return parseIcs(f.icsText, f.kidId, { from, to });
    } catch {
      return [];
    }
  });
  return mergeEvents(...lists);
}

const PALETTE = ['#0f6cbd', '#c239b3', '#107c10', '#d83b01', '#5c2e91', '#986f0b'];
export const kidColor = (index: number) => PALETTE[index % PALETTE.length];
export const kidInitial = (name: string) => (name.trim()[0] ?? '?').toUpperCase();

/** Events overlapping [from,to), all-day first then by start. */
export function eventsInRange(events: CalEvent[], from: number, to: number): CalEvent[] {
  return events
    .filter((e) => e.start < to && Math.max(e.end, e.start + 1) > from)
    .sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.start - b.start);
}
