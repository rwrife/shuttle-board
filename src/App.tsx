import { useEffect, useMemo, useState } from 'react';
import { APP_NAME } from './appInfo';
import { KeyValueRepository } from './storage/repository';
import { emptyData, type AppData } from './storage/types';
import { Manage } from './ui/Manage';
import { Board } from './ui/Board';
import { buildEvents } from './ui/boardEvents';
import { addDays, weekStart } from './ui/dates';
import { shortcutFor } from './ui/shortcuts';
import { parseView, pushView, type View } from './ui/viewHistory';
import './ui/App.css';

const repo = new KeyValueRepository(window.localStorage);

export function App() {
  const [data, setData] = useState<AppData>(emptyData());
  const [view, setView] = useState<View>('week');
  const changeView = (v: View) => { if (v !== view) { pushView(v); setView(v); } };
  const update = (d: AppData) => { setData(d); void repo.save(d); };
  const [anchor, setAnchor] = useState(() => new Date());

  useEffect(() => {
    void repo.load().then(setData);
  }, []);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => setView(parseView(e.state) ?? 'week');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const a = shortcutFor(e.key, e.target as HTMLElement, { ctrl: e.ctrlKey, alt: e.altKey, meta: e.metaKey });
      if (!a) return;
      const st = view === 'day' ? 1 : 7;
      if (a === 'prev') setAnchor((d) => addDays(d, -st));
      else if (a === 'next') setAnchor((d) => addDays(d, st));
      else if (a === 'today') setAnchor(new Date());
      else changeView(a);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [view]);

  const start = view !== 'day' ? weekStart(anchor) : new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const days = view !== 'day' ? 7 : 1;
  const events = useMemo(
    () => buildEvents(data, start.getTime(), addDays(start, days).getTime()),
    [data, start.getTime(), days], 
  );
  const step = view !== 'day' ? 7 : 1;

  return (
    <div className="app">
      <header className="bar" title="Shortcuts: ←/→ move, T today, W week, D day, K kids &amp; calendars">
        <h1>{APP_NAME}</h1>
        <button onClick={() => setAnchor(addDays(anchor, -step))} aria-label="Previous">‹</button>
        <button onClick={() => setAnchor(new Date())}>Today</button>
        <button onClick={() => setAnchor(addDays(anchor, step))} aria-label="Next">›</button>
        <button aria-pressed={view === 'week'} onClick={() => changeView('week')}>Week</button>
        <button aria-pressed={view === 'day'} onClick={() => changeView('day')}>Day</button>
        <button aria-pressed={view === 'manage'} onClick={() => changeView('manage')}>Kids &amp; calendars</button>
      </header>
      <main>
        {data.feeds.length === 0 ? <p>No calendars yet. Add a kid and a calendar feed to see your board.</p> : null}
        {view === 'manage' ? <Manage data={data} onChange={update} /> : <Board start={start} days={days} events={events} kids={data.kids} />}
      </main>
    </div>
  );
}
