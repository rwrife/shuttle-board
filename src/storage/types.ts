import type { Assignments, TravelTimes } from '../domain/conflicts';
import type { Kid } from '../domain/types';

export interface Person {
  id: string;
  name: string;
}

export interface Feed {
  id: string;
  kidId: string;
  /** ICS URL, or empty for an imported .ics file. */
  url: string;
  name: string;
  /** Cached ICS text from the last fetch/import. */
  icsText: string;
  lastFetched: number | null;
}

export interface AppData {
  version: 1;
  kids: Kid[];
  people: Person[];
  feeds: Feed[];
  travel: TravelTimes;
  assignments: Assignments;
}

export const emptyData = (): AppData => ({
  version: 1,
  kids: [],
  people: [],
  feeds: [],
  travel: { defaultMinutes: 15, pairs: {} },
  assignments: {},
});
