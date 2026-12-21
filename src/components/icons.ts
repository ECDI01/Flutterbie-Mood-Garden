// Simple line icons for the tab bar.
const wrap = (c: string, body: string) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
export const ICONS: Record<string, (c: string) => string> = {
  garden: (c) => wrap(c, '<path d="M12 21v-8"/><circle cx="12" cy="8" r="4"/><path d="M12 15c-3 0-5-2-6-4 3 0 5 1 6 4zM12 17c2-3 4-4 6-4-1 3-3 4-6 4z"/>'),
  journal: (c) => wrap(c, '<path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6z"/><path d="M6 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2M9 8h6M9 12h6"/>'),
  insights: (c) => wrap(c, '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  flutterbie: (c) => wrap(c, '<path d="M12 7v12"/><path d="M12 9C9 3 3 4 4 9c1 3 5 4 8 3M12 9c3-6 9-5 8 0-1 3-5 4-8 3M12 13c-3 0-6 2-5 5 1 2 4 0 5-3M12 13c3 0 6 2 5 5-1 2-4 0-5-3"/>'),
  settings: (c) => wrap(c, '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
};
