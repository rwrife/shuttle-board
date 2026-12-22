import { browserFetcher, type TextFetcher } from './feeds';

declare global {
  interface Window {
    shuttle?: { fetchText: TextFetcher };
  }
}

/** Electron: main-process fetch via preload bridge. Capacitor: native HTTP (enabled in capacitor.config). Else plain fetch. */
export const platformFetcher: TextFetcher = (url) =>
  window.shuttle ? window.shuttle.fetchText(url) : browserFetcher(url);
