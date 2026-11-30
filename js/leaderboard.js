// =====================================================================
// leaderboard.js — show the local leaderboard (Page: leaderboard.html)
// Ranks everyone who played on this device. Nothing is uploaded.
// =====================================================================

import { initPage, el, icon } from './ui.js';
import { readState } from './session.js';
import { rankedBoard, clearBoard } from './board.js';

initPage();

const page = document.getElementById('board');
const state = readState();
const mySession = state ? state.sessionId : null;

function render() {
  const rows = rankedBoard();

  if (rows.length === 0) {
    page.replaceChildren(el('div', { className: 'card center' }, [
      el('div', { style: 'font-size:28px' }, icon('trophy', 'icon-lg')),
      el('h3', { style: 'margin-top:8px' }, 'No scores yet'),
      el('p', { className: 'muted' }, 'Finish the challenge and your score lands here.'),
    ]));
    return;
  }

  // The player's own best row, called out at the top.
  const mine = rows.find((r) => r.sessionId === mySession);
  const header = mine
    ? el('div', { className: 'card lb-you' }, [
      el('div', { className: 'lb-you-rank' }, '#' + mine.rank),
      el('div', {}, [
        el('div', { className: 'lb-you-name' }, mine.name + ' (you)'),
        el('div', { className: 'muted small' }, mine.correct + ' of 8 right'),
      ]),
      el('div', { className: 'lb-you-score num' }, mine.score),
    ])
    : null;

  const list = el('ol', { className: 'lb-list' }, rows.map((r) => el('li', {
    className: 'lb-row' + (r.sessionId === mySession ? ' is-you' : ''),
  }, [
    el('span', { className: 'lb-rank num' }, String(r.rank)),
    el('span', { className: 'lb-name' }, r.name + (r.sessionId === mySession ? ' (you)' : '')),
    el('span', { className: 'lb-score num' }, String(r.score)),
  ])));

  page.replaceChildren(
    header || '',
    el('div', { className: 'card' }, [
      el('div', { className: 'lb-head' }, [el('span', {}, 'Rank'), el('span', {}, 'Player'), el('span', {}, 'Score')]),
      list,
    ])
  );

  const clearBtn = document.getElementById('clear-btn');
  clearBtn.classList.remove('hidden');
  clearBtn.addEventListener('click', () => {
    clearBoard();
    render();
    clearBtn.classList.add('hidden');
  }, { once: true });
}

render();
