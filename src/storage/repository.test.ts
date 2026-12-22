import { describe, expect, it } from 'vitest';
import { createBackup, KeyValueRepository, MemoryRepository, restoreBackup } from './repository';
import { emptyData, type AppData } from './types';

const sample = (): AppData => ({
  ...emptyData(),
  kids: [{ id: 'k1', name: 'Ava' }],
  people: [{ id: 'p1', name: 'Mom' }],
  feeds: [{ id: 'f1', kidId: 'k1', url: 'https://x/y.ics', name: 'Soccer', icsText: 'BEGIN:VCALENDAR', lastFetched: 5 }],
  travel: { defaultMinutes: 20, pairs: { 'a|b': 30 } },
  assignments: { 'e1@1': 'p1' },
});

describe('backup', () => {
  it('round-trips', () => {
    expect(restoreBackup(createBackup(sample()))).toEqual(sample());
  });
  it('rejects unknown versions', () => {
    expect(() => restoreBackup('{"version":2}')).toThrow();
  });
  it('fills missing sections with defaults', () => {
    expect(restoreBackup('{"version":1,"kids":[{"id":"k","name":"A"}]}').feeds).toEqual([]);
  });
});

describe('repositories', () => {
  it('memory repo stores copies', async () => {
    const r = new MemoryRepository();
    const d = sample();
    await r.save(d);
    d.kids.push({ id: 'x', name: 'X' });
    expect((await r.load()).kids).toHaveLength(1);
  });
  it('key-value repo persists through a Storage-like object', async () => {
    const m = new Map<string, string>();
    const store = { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
    await new KeyValueRepository(store).save(sample());
    expect(await new KeyValueRepository(store).load()).toEqual(sample());
    expect(await new KeyValueRepository({ getItem: () => null, setItem: () => {} }).load()).toEqual(emptyData());
  });
});
