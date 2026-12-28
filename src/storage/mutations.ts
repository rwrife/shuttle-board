import type { AppData } from './types';

export const newId = () => Math.random().toString(36).slice(2, 10);

export function addKid(data: AppData, name: string, id = newId()): AppData {
  const n = name.trim();
  if (!n) throw new Error('Name required');
  return { ...data, kids: [...data.kids, { id, name: n }] };
}

/** Removing a kid also removes their feeds. */
export function removeKid(data: AppData, kidId: string): AppData {
  return { ...data, kids: data.kids.filter((k) => k.id !== kidId), feeds: data.feeds.filter((f) => f.kidId !== kidId) };
}

export function addFeedUrl(data: AppData, kidId: string, name: string, url: string, id = newId()): AppData {
  if (!data.kids.some((k) => k.id === kidId)) throw new Error('Unknown kid');
  if (!/^(https?|webcal):\/\//i.test(url.trim())) throw new Error('Enter an http(s) or webcal URL');
  return { ...data, feeds: [...data.feeds, { id, kidId, url: url.trim(), name: name.trim() || url.trim(), icsText: '', lastFetched: null }] };
}

export function removeFeed(data: AppData, feedId: string): AppData {
  return { ...data, feeds: data.feeds.filter((f) => f.id !== feedId) };
}
