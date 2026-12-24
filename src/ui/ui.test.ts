import { describe, expect, it } from 'vitest';
import { SIMPLE } from '../domain/fixtures';
import { emptyData } from '../storage/types';
import { buildEvents, eventsInRange, kidInitial } from './boardEvents';
import { addDays, dayRange, weekStart } from './dates';

describe('dates', () => {
  it('finds the Sunday week start', () => {
    expect(weekStart(new Date(2026, 0, 7)).getDate()).toBe(4); // Wed Jan 7 2026 -> Sun Jan 4
  });
  it('adds days across months and gives day ranges', () => {
    expect(addDays(new Date(2026, 0, 31), 1).getMonth()).toBe(1);
    const [s, e] = dayRange(new Date(2026, 0, 5, 15));
    expect(new Date(s).getHours()).toBe(0);
    expect(e).toBe(new Date(2026, 0, 6).getTime());
  });
});

describe('board events', () => {
  const data = {
    ...emptyData(),
    kids: [{ id: 'k1', name: 'ava' }],
    feeds: [
      { id: 'f', kidId: 'k1', url: '', name: 'x', icsText: SIMPLE, lastFetched: 1 },
      { id: 'bad', kidId: 'k1', url: '', name: 'bad', icsText: 'garbage', lastFetched: 1 },
    ],
  };
  const from = Date.UTC(2026, 0, 1);
  const to = Date.UTC(2026, 1, 1);
  it('builds merged events and skips bad feeds', () => {
    expect(buildEvents(data, from, to)).toHaveLength(1);
  });
  it('filters by range', () => {
    const ev = buildEvents(data, from, to);
    expect(eventsInRange(ev, from, Date.UTC(2026, 0, 2))).toHaveLength(0);
    expect(eventsInRange(ev, from, to)).toHaveLength(1);
  });
  it('initial is uppercase', () => expect(kidInitial(' ava')).toBe('A'));
});
