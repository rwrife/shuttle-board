import { describe, expect, it } from 'vitest';
import { findDriverDoubleBookings, findOverlaps, findTravelGaps, findUnassigned, travelMinutes } from './conflicts';
import type { CalEvent } from './types';

const M = 60000;
const ev = (id: string, kidId: string, startMin: number, endMin: number, location = '', allDay = false): CalEvent => ({
  id, uid: id, kidId, title: id, start: startMin * M, end: endMin * M, allDay, location,
});
const travel = { defaultMinutes: 10, pairs: { 'field a|gym': 25 } };

describe('findOverlaps', () => {
  it('finds overlap between different kids only', () => {
    const r = findOverlaps([ev('a', 'k1', 0, 60), ev('b', 'k2', 30, 90), ev('c', 'k1', 40, 50)]);
    expect(r.map(([x, y]) => x.id + y.id)).toEqual(['ab', 'bc']);
  });
  it('treats touching events as not overlapping and ignores all-day', () => {
    expect(findOverlaps([ev('a', 'k1', 0, 60), ev('b', 'k2', 60, 90)])).toHaveLength(0);
    expect(findOverlaps([ev('a', 'k1', 0, 60, '', true), ev('b', 'k2', 10, 20)])).toHaveLength(0);
  });
});

describe('travelMinutes', () => {
  it('uses pair, default, and zero for same place', () => {
    expect(travelMinutes(travel, 'Gym', 'Field A')).toBe(25);
    expect(travelMinutes(travel, 'X', 'Y')).toBe(10);
    expect(travelMinutes(travel, 'Gym', ' gym ')).toBe(0);
  });
});

describe('findTravelGaps', () => {
  const events = [ev('a', 'k1', 0, 60, 'Field A'), ev('b', 'k2', 75, 120, 'Gym'), ev('c', 'k2', 200, 240, 'Field A')];
  it('flags a tight gap for the same driver', () => {
    const r = findTravelGaps(events, travel, { a: 'mom', b: 'mom', c: 'mom' });
    expect(r).toHaveLength(1);
    expect(r[0]).toMatchObject({ gapMinutes: 15, neededMinutes: 25 });
  });
  it('ignores different drivers', () => {
    expect(findTravelGaps(events, travel, { a: 'mom', b: 'dad' })).toHaveLength(0);
  });
});

describe('driver double booking and unassigned', () => {
  const events = [ev('a', 'k1', 0, 60), ev('b', 'k2', 30, 90), ev('c', 'k1', 100, 120)];
  it('finds double bookings', () => {
    expect(findDriverDoubleBookings(events, { a: 'mom', b: 'mom' })).toHaveLength(1);
    expect(findDriverDoubleBookings(events, { a: 'mom', b: 'dad' })).toHaveLength(0);
  });
  it('lists unassigned timed events', () => {
    expect(findUnassigned([...events, ev('d', 'k1', 0, 5, '', true)], { a: 'mom' }).map((e) => e.id)).toEqual(['b', 'c']);
  });
});
