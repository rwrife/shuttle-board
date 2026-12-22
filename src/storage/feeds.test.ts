// @vitest-environment node
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SIMPLE } from '../domain/fixtures';
import { browserFetcher, fetchIcs, importIcsFile, normalizeFeedUrl, refreshFeeds } from './feeds';
import { emptyData } from './types';

let server: http.Server;
let base = '';
beforeAll(async () => {
  server = http.createServer((req, res) => {
    if (req.url === '/ok.ics') res.end(SIMPLE);
    else if (req.url === '/html') res.end('<html></html>');
    else { res.statusCode = 404; res.end('no'); }
  });
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
afterAll(() => void server.close());

describe('feed fetch against a local fixture server', () => {
  it('fetches ICS', async () => {
    expect(await fetchIcs(`${base}/ok.ics`, browserFetcher)).toContain('Soccer practice');
  });
  it('rejects non-ICS and HTTP errors', async () => {
    await expect(fetchIcs(`${base}/html`, browserFetcher)).rejects.toThrow('not an ICS');
    await expect(fetchIcs(`${base}/missing`, browserFetcher)).rejects.toThrow('HTTP 404');
  });
  it('refreshes feeds, keeping cache on failure', async () => {
    const data = {
      ...emptyData(),
      feeds: [
        { id: 'a', kidId: 'k', url: `${base}/ok.ics`, name: 'a', icsText: '', lastFetched: null },
        { id: 'b', kidId: 'k', url: `${base}/missing`, name: 'b', icsText: 'OLD', lastFetched: 1 },
        { id: 'c', kidId: 'k', url: '', name: 'file', icsText: 'FILE', lastFetched: 1 },
      ],
    };
    const r = await refreshFeeds(data, browserFetcher, 99);
    expect(r.data.feeds[0]).toMatchObject({ lastFetched: 99 });
    expect(r.data.feeds[1].icsText).toBe('OLD');
    expect(r.data.feeds[2].icsText).toBe('FILE');
    expect(r.errors.map((e) => e.feedId)).toEqual(['b']);
  });
});

describe('helpers', () => {
  it('normalizes webcal', () => expect(normalizeFeedUrl(' webcal://x/y.ics ')).toBe('https://x/y.ics'));
  it('imports a file and rejects junk', () => {
    expect(importIcsFile(emptyData(), 'k', 'f.ics', SIMPLE, 'id1').feeds).toHaveLength(1);
    expect(() => importIcsFile(emptyData(), 'k', 'f', 'nope', 'id')).toThrow();
  });
});
