// =====================================================================
// leaderboard.js — the podium leaderboard (Page: leaderboard.html)
// Ranks everyone who played on this device, top three on a podium.
// Nothing is uploaded.
// =====================================================================

import { initPage, el, icon } from './ui.js';
import { readState } from './session.js';
import { rankedBoard, clearBoard } from './board.js';
import { makeAvatar } from './avatars.js';

initPage();

const page = document.getElementById('board');
const state = readState();
const mySession = state ? state.sessionId : null;

function isMe(row) {
  return row.sessionId === mySession;
}

// One podium column. place is 1, 2 or 3.
function podiumCol(row, place) {
  return el('div', { className: 'podium-col p-' + place + (isMe(row) ? ' is-you' : '') }, [
    place === 1 ? el('span', { className: 'p-crown' }, icon('crown')) : null,
    makeAvatar(row.avatar, 'av-lg'),
    el('div', { className: 'p-name' }, row.name + (isMe(row) ? ' (you)' : '')),
    el('div', { className: 'p-pts num' }, row.score + ' pts'),
    el('div', { className: 'p-block' }, '#' + place),
  ]);
}

function podium(rows) {
  const top = rows.slice(0, 3);
  // visual order: 2nd on the left, 1st in the middle, 3rd on the right
  const cols = [];
  if (top[1]) cols.push(podiumCol(top[1], 2));
  if (top[0]) cols.push(podiumCol(top[0], 1));
  if (top[2]) cols.push(podiumCol(top[2], 3));
  return el('div', { className: 'podium podium-' + top.length }, cols);
}

function listCard(rows) {
  const list = el('ol', { className: 'lb-list' }, rows.map((r) => el('li', {
    className: 'lb-row' + (isMe(r) ? ' is-you' : ''),
  }, [
    el('span', { className: 'lb-rank num' }, String(r.rank)),
    el('span', { className: 'lb-player' }, [makeAvatar(r.avatar, 'av-sm'), r.name + (isMe(r) ? '  You' : '')]),
    el('span', { className: 'lb-score num' }, String(r.score)),
  ])));
  return el('div', { className: 'card' }, [
    el('div', { className: 'lb-head' }, [el('span', {}, 'Rank'), el('span', {}, 'Player'), el('span', {}, 'Awareness')]),
    list,
  ]);
}

function render() {
  const rows = rankedBoard();

  if (rows.length === 0) {
    page.replaceChildren(el('div', { className: 'card center' }, [
      icon('trophy', 'icon-lg'),
      el('h3', { style: 'margin-top:8px' }, 'No scores yet'),
      el('p', { className: 'muted' }, 'Finish the challenge and your score lands here.'),
    ]));
    document.getElementById('clear-btn').classList.add('hidden');
    return;
  }

  page.replaceChildren(
    podium(rows),
    listCard(rows),
    el('div', { className: 'note note-info' }, [
      icon('trending-up'),
      el('div', {}, [
        el('div', { className: 'note-title' }, 'Keep building your skills'),
        el('p', {}, 'Review your mistakes and challenge yourself again to climb the board.'),
      ]),
    ])
  );

  const clearBtn = document.getElementById('clear-btn');
  clearBtn.classList.remove('hidden');
  clearBtn.addEventListener('click', () => {
    clearBoard();
    render();
  }, { once: true });
}

render();
