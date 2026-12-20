import type { CalEvent } from './types';

/** eventId -> driver (person) id. */
export type Assignments = Record<string, string>;

/** User-entered estimates in minutes. Keys are normalized "from|to" location pairs. */
export interface TravelTimes {
  defaultMinutes: number;
  pairs: Record<string, number>;
}

const norm = (s: string) => s.trim().toLowerCase().replace(/\s+/g, ' ');
export const travelKey = (a: string, b: string) => [norm(a), norm(b)].sort().join('|');

export function travelMinutes(t: TravelTimes, from: string, to: string): number {
  if (norm(from) === norm(to) && norm(from) !== '') return 0;
  return t.pairs[travelKey(from, to)] ?? t.defaultMinutes;
}

const timed = (events: CalEvent[]) => events.filter((e) => !e.allDay).sort((a, b) => a.start - b.start);
const overlap = (a: CalEvent, b: CalEvent) => a.start < b.end && b.start < a.end;

/** Pairs of events for different kids whose times overlap. */
export function findOverlaps(events: CalEvent[]): [CalEvent, CalEvent][] {
  const list = timed(events);
  const out: [CalEvent, CalEvent][] = [];
  for (let i = 0; i < list.length; i++) {
    for (let j = i + 1; j < list.length && list[j].start < list[i].end; j++) {
      if (list[i].kidId !== list[j].kidId) out.push([list[i], list[j]]);
    }
  }
  return out;
}

export interface TravelGap {
  from: CalEvent;
  to: CalEvent;
  gapMinutes: number;
  neededMinutes: number;
}

/** Back-to-back events handled by the same driver where the gap is shorter than the travel estimate. */
export function findTravelGaps(events: CalEvent[], travel: TravelTimes, assignments: Assignments): TravelGap[] {
  const byDriver = new Map<string, CalEvent[]>();
  for (const e of timed(events)) {
    const d = assignments[e.id];
    if (d) byDriver.set(d, [...(byDriver.get(d) ?? []), e]);
  }
  const out: TravelGap[] = [];
  for (const list of byDriver.values()) {
    for (let i = 0; i + 1 < list.length; i++) {
      const a = list[i];
      const b = list[i + 1];
      if (overlap(a, b)) continue;
      const gapMinutes = Math.round((b.start - a.end) / 60000);
      const neededMinutes = travelMinutes(travel, a.location, b.location);
      if (gapMinutes < neededMinutes) out.push({ from: a, to: b, gapMinutes, neededMinutes });
    }
  }
  return out;
}

/** Events assigned to the same driver that overlap in time. */
export function findDriverDoubleBookings(events: CalEvent[], assignments: Assignments): [CalEvent, CalEvent][] {
  return findOverlaps(events.filter((e) => assignments[e.id])).filter(([a, b]) => assignments[a.id] === assignments[b.id]);
}

/** Timed events with no driver, soonest first. */
export function findUnassigned(events: CalEvent[], assignments: Assignments): CalEvent[] {
  return timed(events).filter((e) => !assignments[e.id]);
}
