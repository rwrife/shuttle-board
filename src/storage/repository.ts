import { emptyData, type AppData } from './types';

/** Storage backend boundary. Implementations: in-memory (tests), browser storage, file (Electron). */
export interface Repository {
  load(): Promise<AppData>;
  save(data: AppData): Promise<void>;
}

export class MemoryRepository implements Repository {
  private data: AppData = emptyData();
  async load(): Promise<AppData> {
    return structuredClone(this.data);
  }
  async save(data: AppData): Promise<void> {
    this.data = structuredClone(data);
  }
}

/** Repository over a minimal Storage-like object (localStorage). */
export class KeyValueRepository implements Repository {
  constructor(
    private store: Pick<Storage, 'getItem' | 'setItem'>,
    private key = 'shuttle-board',
  ) {}
  async load(): Promise<AppData> {
    const raw = this.store.getItem(this.key);
    return raw ? restoreBackup(raw) : emptyData();
  }
  async save(data: AppData): Promise<void> {
    this.store.setItem(this.key, createBackup(data));
  }
}

export const createBackup = (data: AppData): string => JSON.stringify(data, null, 2);

export function restoreBackup(json: string): AppData {
  const parsed = JSON.parse(json) as Partial<AppData>;
  if (parsed.version !== 1) throw new Error('Unsupported backup version');
  const base = emptyData();
  return {
    version: 1,
    kids: parsed.kids ?? base.kids,
    people: parsed.people ?? base.people,
    feeds: parsed.feeds ?? base.feeds,
    travel: parsed.travel ?? base.travel,
    assignments: parsed.assignments ?? base.assignments,
  };
}
