import { describe, expect, it } from 'vitest';
import { parseIcs } from './ics';
import { mergeEvents } from './merge';
import { ALL_DAY, CANCELLED, RECURRING, SIMPLE, TIMEZONE } from './fixtures';

const opts = { from: Date.UTC(2026, 0, 1), to: Date.UTC(2026, 1, 28) };

describe('parseIcs', () => {
  it('parses a simple UTC event', () => {
    const [e] = parseIcs(SIMPLE, 'kid1', opts);
    expect(e).toMatchObject({ title: 'Soccer practice', location: 'Field 2', kidId: 'kid1', allDay: false });
    expect(e.start).toBe(Date.UTC(2026, 0, 5, 23));
    expect(e.end).toBe(Date.UTC(2026, 0, 6, 0, 30));
  });

  it('expands recurrence and applies overrides', () => {
    const ev = parseIcs(RECURRING, 'k', opts);
    expect(ev).toHaveLength(4);
    const moved = ev.find((e) => e.title === 'Swim (late)');
    expect(moved?.start).toBe(Date.UTC(2026, 0, 13, 0));
  });

  it('limits recurrence to the window', () => {
    const ev = parseIcs(RECURRING, 'k', { from: opts.from, to: Date.UTC(2026, 0, 10) });
    expect(ev).toHaveLength(1);
  });

  it('flags all-day events', () => {
    const [e] = parseIcs(ALL_DAY, 'k', opts);
    expect(e.allDay).toBe(true);
    expect(e.end - e.start).toBe(86400000);
  });

  it('drops cancelled events', () => {
    expect(parseIcs(CANCELLED, 'k', opts)).toHaveLength(0);
  });

  it('converts time zones (EST = UTC-5)', () => {
    const [e] = parseIcs(TIMEZONE, 'k', opts);
    expect(e.start).toBe(Date.UTC(2026, 0, 5, 23));
  });
});

describe('mergeEvents', () => {
  it('de-duplicates by uid and by title/time, keeps different kids', () => {
    const a = parseIcs(SIMPLE, 'k1', opts);
    const dupUid = parseIcs(SIMPLE, 'k1', opts);
    const dupTitle = parseIcs(SIMPLE.replace('UID:a1', 'UID:other'), 'k1', opts);
    const otherKid = parseIcs(SIMPLE, 'k2', opts);
    const merged = mergeEvents(a, dupUid, dupTitle, otherKid);
    expect(merged).toHaveLength(2);
    expect(merged.map((e) => e.kidId).sort()).toEqual(['k1', 'k2']);
  });

  it('sorts by start', () => {
    const merged = mergeEvents(parseIcs(RECURRING, 'k', opts).reverse());
    expect(merged.map((e) => e.start)).toEqual([...merged.map((e) => e.start)].sort((x, y) => x - y));
  });
});
