import { useEffect, useMemo, useState } from 'react';
import { APP_NAME } from './appInfo';
import { KeyValueRepository } from './storage/repository';
import { emptyData, type AppData } from './storage/types';
import { Board } from './ui/Board';
import { buildEvents } from './ui/boardEvents';
import { addDays, weekStart } from './ui/dates';
import './ui/App.css';

const repo = new KeyValueRepository(window.localStorage);

export function App() {
  const [data, setData] = useState<AppData>(emptyData());
  const [view, setView] = useState<'week' | 'day'>('week');
  const [anchor, setAnchor] = useState(() => new Date());

  useEffect(() => {
    void repo.load().then(setData);
  }, []);

  const start = view === 'week' ? weekStart(anchor) : new Date(anchor.getFullYear(), anchor.getMonth(), anchor.getDate());
  const days = view === 'week' ? 7 : 1;
  const events = useMemo(
    () => buildEvents(data, start.getTime(), addDays(start, days).getTime()),
    [data, start.getTime(), days], 
  );
  const step = view === 'week' ? 7 : 1;

  return (
    <div className="app">
      <header className="bar">
        <h1>{APP_NAME}</h1>
        <button onClick={() => setAnchor(addDays(anchor, -step))} aria-label="Previous">‹</button>
        <button onClick={() => setAnchor(new Date())}>Today</button>
        <button onClick={() => setAnchor(addDays(anchor, step))} aria-label="Next">›</button>
        <button aria-pressed={view === 'week'} onClick={() => setView('week')}>Week</button>
        <button aria-pressed={view === 'day'} onClick={() => setView('day')}>Day</button>
      </header>
      <main>
        {data.feeds.length === 0 ? <p>No calendars yet. Add a kid and a calendar feed to see your board.</p> : null}
        <Board start={start} days={days} events={events} kids={data.kids} />
      </main>
    </div>
  );
}
