export type View = 'week' | 'day' | 'manage';
const VIEWS: View[] = ['week', 'day', 'manage'];

export const parseView = (state: unknown): View | null => {
  const v = (state as { view?: unknown } | null)?.view;
  return VIEWS.includes(v as View) ? (v as View) : null;
};

/** Push a history entry per view change so the system Back button returns to the previous view. */
export function pushView(view: View, h: Pick<History, 'pushState'> = window.history) {
  h.pushState({ view }, '');
}
