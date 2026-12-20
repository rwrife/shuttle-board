import ICAL from 'ical.js';
import type { CalEvent } from './types';

export interface ParseOptions {
  /** Expand recurrences only within [from, to) (UTC ms). */
  from: number;
  to: number;
  /** Safety cap per recurring series. */
  maxOccurrences?: number;
}

/** Parse an ICS document into events for one kid. Cancelled events are dropped. */
export function parseIcs(text: string, kidId: string, opts: ParseOptions): CalEvent[] {
  const root = new ICAL.Component(ICAL.parse(text));
  for (const tz of root.getAllSubcomponents('vtimezone')) {
    const zone = new ICAL.Timezone(tz);
    if (!ICAL.TimezoneService.has(zone.tzid)) ICAL.TimezoneService.register(zone);
  }
  const vevents = root.getAllSubcomponents('vevent');
  const overrides = new Map<string, ICAL.Component[]>();
  const masters: ICAL.Component[] = [];
  for (const v of vevents) {
    if (v.hasProperty('recurrence-id')) {
      const uid = String(v.getFirstPropertyValue('uid'));
      overrides.set(uid, [...(overrides.get(uid) ?? []), v]);
    } else masters.push(v);
  }

  const out: CalEvent[] = [];
  const cap = opts.maxOccurrences ?? 500;
  for (const v of masters) {
    const ev = new ICAL.Event(v);
    for (const o of overrides.get(ev.uid) ?? []) ev.relateException(new ICAL.Event(o));
    const push = (details: { item: ICAL.Event; startDate: ICAL.Time; endDate: ICAL.Time }) => {
      const item = details.item;
      if (String(item.component.getFirstPropertyValue('status')).toUpperCase() === 'CANCELLED') return;
      const start = details.startDate.toUnixTime() * 1000;
      const allDay = details.startDate.isDate;
      let end = details.endDate.toUnixTime() * 1000;
      if (end < start) end = start;
      if (end <= opts.from && start < opts.from) return;
      if (start >= opts.to) return;
      out.push({
        id: `${ev.uid}@${start}`,
        uid: ev.uid,
        kidId,
        title: item.summary ?? '',
        start,
        end,
        allDay,
        location: item.location ?? '',
      });
    };
    if (!ev.isRecurring()) {
      push({ item: ev, startDate: ev.startDate, endDate: ev.endDate });
      continue;
    }
    const it = ev.iterator();
    for (let n = 0; n < cap; n++) {
      const next = it.next();
      if (!next) break;
      const details = ev.getOccurrenceDetails(next);
      if (details.startDate.toUnixTime() * 1000 >= opts.to) break;
      push(details);
    }
  }
  return out.sort((a, b) => a.start - b.start);
}
