const DAY = 86400000;

/** Local midnight of the Sunday-start week containing d. */
export function weekStart(d: Date): Date {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  s.setDate(s.getDate() - s.getDay());
  return s;
}

export function addDays(d: Date, n: number): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  return r;
}

export const dayRange = (d: Date): [number, number] => {
  const s = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  return [s, addDays(d, 1).getTime()];
};

export const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();
export { DAY };
