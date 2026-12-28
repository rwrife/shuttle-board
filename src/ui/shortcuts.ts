export type ShortcutAction = 'prev' | 'next' | 'today' | 'week' | 'day' | 'manage';

/** Map a key press to an action; ignored while typing in form fields or with modifiers. */
export function shortcutFor(key: string, target: { tagName?: string } | null, mods: { ctrl?: boolean; alt?: boolean; meta?: boolean } = {}): ShortcutAction | null {
  if (mods.ctrl || mods.alt || mods.meta) return null;
  const tag = target?.tagName?.toUpperCase();
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return null;
  switch (key) {
    case 'ArrowLeft': return 'prev';
    case 'ArrowRight': return 'next';
    case 't': case 'T': return 'today';
    case 'w': case 'W': return 'week';
    case 'd': case 'D': return 'day';
    case 'k': case 'K': return 'manage';
    default: return null;
  }
}
