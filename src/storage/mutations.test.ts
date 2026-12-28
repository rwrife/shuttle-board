import { describe, expect, it } from 'vitest';
import { addFeedUrl, addKid, removeFeed, removeKid } from './mutations';
import { emptyData } from './types';

describe('mutations', () => {
  const withKid = addKid(emptyData(), ' Ava ', 'k1');
  it('adds kids, rejects blank', () => {
    expect(withKid.kids).toEqual([{ id: 'k1', name: 'Ava' }]);
    expect(() => addKid(emptyData(), '  ')).toThrow();
  });
  it('adds feeds with validation', () => {
    const d = addFeedUrl(withKid, 'k1', '', 'webcal://x/y.ics', 'f1');
    expect(d.feeds[0]).toMatchObject({ id: 'f1', name: 'webcal://x/y.ics' });
    expect(() => addFeedUrl(withKid, 'k1', 'n', 'ftp://x')).toThrow();
    expect(() => addFeedUrl(withKid, 'nope', 'n', 'https://x')).toThrow();
  });
  it('removing a kid removes their feeds; removing a feed works', () => {
    const d = addFeedUrl(withKid, 'k1', 'n', 'https://x/y.ics', 'f1');
    expect(removeFeed(d, 'f1').feeds).toHaveLength(0);
    expect(removeKid(d, 'k1')).toMatchObject({ kids: [], feeds: [] });
  });
});
