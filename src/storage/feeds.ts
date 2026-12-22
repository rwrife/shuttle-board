import type { AppData, Feed } from './types';

/** Fetches text from a URL. Injected so Electron (IPC), Capacitor (native HTTP) and tests can differ. */
export type TextFetcher = (url: string) => Promise<string>;

/** webcal:// is just https:// for calendar apps. */
export const normalizeFeedUrl = (url: string) => url.trim().replace(/^webcal:\/\//i, 'https://');

export function looksLikeIcs(text: string): boolean {
  return /^\s*BEGIN:VCALENDAR/i.test(text);
}

export async function fetchIcs(url: string, fetcher: TextFetcher): Promise<string> {
  const text = await fetcher(normalizeFeedUrl(url));
  if (!looksLikeIcs(text)) throw new Error('Response is not an ICS calendar');
  return text;
}

export interface RefreshResult {
  data: AppData;
  errors: { feedId: string; message: string }[];
}

/** Refresh every URL feed. A failing feed keeps its cached text and is reported in errors. */
export async function refreshFeeds(data: AppData, fetcher: TextFetcher, now = Date.now()): Promise<RefreshResult> {
  const errors: RefreshResult['errors'] = [];
  const feeds: Feed[] = await Promise.all(
    data.feeds.map(async (f) => {
      if (!f.url) return f;
      try {
        return { ...f, icsText: await fetchIcs(f.url, fetcher), lastFetched: now };
      } catch (e) {
        errors.push({ feedId: f.id, message: e instanceof Error ? e.message : String(e) });
        return f;
      }
    }),
  );
  return { data: { ...data, feeds }, errors };
}

/** Add a feed from the text of a user-chosen .ics file. */
export function importIcsFile(data: AppData, kidId: string, name: string, text: string, id: string, now = Date.now()): AppData {
  if (!looksLikeIcs(text)) throw new Error('File is not an ICS calendar');
  return { ...data, feeds: [...data.feeds, { id, kidId, url: '', name, icsText: text, lastFetched: now }] };
}

/** Plain fetch; works where CORS allows (and as the base for the native fetchers). */
export const browserFetcher: TextFetcher = async (url) => {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};
