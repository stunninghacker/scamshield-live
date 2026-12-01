// =====================================================================
// avatars.js — the pick-your-defender avatars (data + a tiny renderer).
// Each is a line glyph in its own colour. No real photo needed.
// =====================================================================

import { el, icon } from './ui.js';

export const AVATARS = [
  { id: 'cat', icon: 'cat', color: '#c5f76b' },
  { id: 'dog', icon: 'dog', color: '#8c9eff' },
  { id: 'bird', icon: 'bird', color: '#ffbd70' },
  { id: 'rabbit', icon: 'rabbit', color: '#8ce99a' },
  { id: 'ghost', icon: 'ghost', color: '#ff747d' },
  { id: 'bug', icon: 'bug', color: '#5fd4c4' },
];

export function avatarById(id) {
  return AVATARS.find((a) => a.id === id) || AVATARS[0];
}

// A circular avatar element. cls lets a caller size it (e.g. 'av-lg').
export function makeAvatar(id, cls) {
  const a = avatarById(id);
  const node = el('span', { className: 'avatar-chip' + (cls ? ' ' + cls : '') }, icon(a.icon));
  node.style.setProperty('--av', a.color);
  return node;
}
