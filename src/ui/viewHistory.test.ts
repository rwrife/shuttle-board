import { describe, expect, it } from 'vitest';
import { parseView, pushView } from './viewHistory';

describe('viewHistory', () => {
  it('parses valid states only', () => {
    expect(parseView({ view: 'day' })).toBe('day');
    expect(parseView({ view: 'x' })).toBeNull();
    expect(parseView(null)).toBeNull();
  });
  it('pushes state', () => {
    const calls: unknown[] = [];
    pushView('manage', { pushState: (s) => void calls.push(s) });
    expect(calls).toEqual([{ view: 'manage' }]);
  });
});
