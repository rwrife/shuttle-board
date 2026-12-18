import { describe, expect, it } from 'vitest';
import { APP_ID, APP_NAME } from './appInfo';

describe('appInfo', () => {
  it('has the expected identifiers', () => {
    expect(APP_NAME).toBe('Shuttle Board');
    expect(APP_ID).toBe('com.infinityball.shuttleboard');
  });
});
