import { useState } from 'react';
import { importIcsFile, refreshFeeds } from '../storage/feeds';
import { addFeedUrl, addKid, newId, removeFeed, removeKid } from '../storage/mutations';
import { platformFetcher } from '../storage/platformFetcher';
import type { AppData } from '../storage/types';

export function Manage({ data, onChange }: { data: AppData; onChange: (d: AppData) => void }) {
  const [kidName, setKidName] = useState('');
  const [kidId, setKidId] = useState('');
  const [url, setUrl] = useState('');
  const [msg, setMsg] = useState('');
  const run = (fn: () => AppData) => {
    try {
      onChange(fn());
      setMsg('');
    } catch (e) {
      setMsg(e instanceof Error ? e.message : String(e));
    }
  };
  const selected = kidId || data.kids[0]?.id || '';

  return (
    <div className="manage">
      <h2>Kids</h2>
      <ul>
        {data.kids.map((k) => (
          <li key={k.id}>
            {k.name} <button onClick={() => run(() => removeKid(data, k.id))}>Remove</button>
          </li>
        ))}
      </ul>
      <form onSubmit={(e) => { e.preventDefault(); run(() => addKid(data, kidName)); setKidName(''); }}>
        <input value={kidName} onChange={(e) => setKidName(e.target.value)} placeholder="Kid's name" aria-label="Kid's name" />
        <button type="submit">Add kid</button>
      </form>

      <h2>Calendars</h2>
      <ul>
        {data.feeds.map((f) => (
          <li key={f.id}>
            {f.name} ({data.kids.find((k) => k.id === f.kidId)?.name ?? '?'}){' '}
            <button onClick={() => run(() => removeFeed(data, f.id))}>Remove</button>
          </li>
        ))}
      </ul>
      {data.kids.length > 0 ? (
        <>
          <label>
            For{' '}
            <select value={selected} onChange={(e) => setKidId(e.target.value)}>
              {data.kids.map((k) => <option key={k.id} value={k.id}>{k.name}</option>)}
            </select>
          </label>
          <form onSubmit={(e) => { e.preventDefault(); run(() => addFeedUrl(data, selected, '', url)); setUrl(''); }}>
            <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Calendar URL (.ics or webcal://)" aria-label="Calendar URL" />
            <button type="submit">Add feed</button>
          </form>
          <label>
            Or import a file:{' '}
            <input type="file" accept=".ics,text/calendar" onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const text = await file.text();
              run(() => importIcsFile(data, selected, file.name, text, newId()));
            }} />
          </label>
        </>
      ) : <p>Add a kid first.</p>}
      <p>
        <button onClick={async () => {
          const r = await refreshFeeds(data, platformFetcher);
          onChange(r.data);
          setMsg(r.errors.length ? `${r.errors.length} feed(s) failed to refresh` : 'Refreshed');
        }}>Refresh feeds</button>
      </p>
      {msg ? <p role="status">{msg}</p> : null}
    </div>
  );
}
