import { describe, expect, it } from 'vitest';
import { shortcutFor } from './shortcuts';

describe('shortcutFor', () => {
  it('maps keys', () => {
    expect(shortcutFor('ArrowLeft', null)).toBe('prev');
    expect(shortcutFor('t', null)).toBe('today');
    expect(shortcutFor('x', null)).toBeNull();
  });
  it('ignores typing and modifiers', () => {
    expect(shortcutFor('d', { tagName: 'input' })).toBeNull();
    expect(shortcutFor('d', null, { ctrl: true })).toBeNull();
  });
});
