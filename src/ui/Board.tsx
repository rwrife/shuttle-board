import type { CalEvent } from '../domain/types';
import type { Kid } from '../domain/types';
import { eventsInRange, kidColor, kidInitial } from './boardEvents';
import { addDays, dayRange, sameDay } from './dates';

const timeFmt = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });

function Chip({ e, kids }: { e: CalEvent; kids: Kid[] }) {
  const idx = kids.findIndex((k) => k.id === e.kidId);
  const kid = kids[idx];
  const name = kid?.name ?? 'Unknown';
  return (
    <li className="chip" style={{ borderLeftColor: kidColor(Math.max(idx, 0)) }}>
      <span className="badge" style={{ background: kidColor(Math.max(idx, 0)) }} aria-hidden="true">
        {kidInitial(name)}
      </span>
      <span className="chip-body">
        <strong>{e.title || '(no title)'}</strong>
        <small>
          {name} · {e.allDay ? 'All day' : `${timeFmt.format(e.start)}–${timeFmt.format(e.end)}`}
          {e.location ? ` · ${e.location}` : ''}
        </small>
      </span>
    </li>
  );
}

export function DayColumn({ day, events, kids }: { day: Date; events: CalEvent[]; kids: Kid[] }) {
  const [from, to] = dayRange(day);
  const list = eventsInRange(events, from, to);
  const today = sameDay(day, new Date());
  return (
    <section className={`day${today ? ' today' : ''}`} aria-label={day.toDateString()}>
      <h3>{day.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</h3>
      {list.length === 0 ? <p className="empty">Nothing scheduled</p> : null}
      <ul>
        {list.map((e) => (
          <Chip key={e.id + e.kidId} e={e} kids={kids} />
        ))}
      </ul>
    </section>
  );
}

export function Board({ start, days, events, kids }: { start: Date; days: number; events: CalEvent[]; kids: Kid[] }) {
  return (
    <div className={`board days-${days}`}>
      {Array.from({ length: days }, (_, i) => (
        <DayColumn key={i} day={addDays(start, i)} events={events} kids={kids} />
      ))}
    </div>
  );
}
