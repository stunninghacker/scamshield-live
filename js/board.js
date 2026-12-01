// =====================================================================
// board.js — the LOCAL leaderboard.
//
// Scores are kept in this browser only (localStorage, key "ssl_board").
// They are NOT uploaded anywhere. Everyone who plays on THIS device
// (one shared laptop, or a phone passed around) shows up in the ranking.
//
// A class-wide leaderboard across many phones needs a shared database
// (Firebase) instead; that is a separate, optional step.
// =====================================================================

const BOARD_KEY = 'ssl_board';

export function readBoard() {
  try {
    const list = JSON.parse(window.localStorage.getItem(BOARD_KEY) || '[]');
    return Array.isArray(list) ? list : [];
  } catch (err) {
    return [];
  }
}

// Add or update this player's score. Keyed by the session id so that
// refreshing the score page does not create duplicates.
export function saveToBoard(entry) {
  const board = readBoard();
  const row = {
    sessionId: entry.sessionId,
    name: (entry.name || 'Player').slice(0, 24),
    avatar: entry.avatar || 'cat',
    score: entry.score,
    correct: entry.correct,
    at: Date.now(),
  };
  const i = board.findIndex((e) => e.sessionId === entry.sessionId);
  if (i >= 0) board[i] = row;
  else board.push(row);
  try {
    window.localStorage.setItem(BOARD_KEY, JSON.stringify(board));
  } catch (err) {
    // storage full or blocked: the leaderboard just won't persist
  }
  return row;
}

export function clearBoard() {
  try {
    window.localStorage.removeItem(BOARD_KEY);
  } catch (err) {
    // nothing to do
  }
}

// The board sorted best-first, with a rank number added.
export function rankedBoard() {
  return readBoard()
    .slice()
    .sort((a, b) => b.score - a.score || a.at - b.at)
    .map((row, i) => Object.assign({ rank: i + 1 }, row));
}
