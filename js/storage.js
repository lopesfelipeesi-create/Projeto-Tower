// storage.js: persistencia local com localStorage e ranking das melhores runs.

let persistedData = loadGameData();

function loadGameData() {
  const fallback = { version: 2, lastPlayerName: GAME_CONFIG.defaultPlayerName, ranking: [] };
  try {
    const raw = localStorage.getItem(GAME_CONFIG.saveKey);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
      version: 2,
      lastPlayerName: sanitizePlayerName(parsed.lastPlayerName),
      ranking: normalizeRanking(parsed.ranking),
    };
  } catch (err) {
    console.warn('Save local invalido, usando dados padrao.', err);
    return fallback;
  }
}

function saveGameData(data) {
  try {
    localStorage.setItem(GAME_CONFIG.saveKey, JSON.stringify({
      version: 2,
      lastPlayerName: sanitizePlayerName(data.lastPlayerName),
      ranking: normalizeRanking(data.ranking),
    }));
  } catch (err) {
    console.warn('Nao foi possivel salvar dados locais.', err);
  }
}

function sanitizePlayerName(name) {
  const value = String(name || '').trim().slice(0, GAME_CONFIG.playerNameMaxLength);
  return value || GAME_CONFIG.defaultPlayerName;
}

function normalizeRanking(ranking) {
  return Array.isArray(ranking)
    ? ranking
      .map(entry => ({
        name: sanitizePlayerName(entry.name),
        score: Number(entry.score) || 0,
        date: entry.date || new Date().toISOString(),
        level: Number(entry.level) || 1,
        tower: Number(entry.tower) || 1,
        floor: Number(entry.floor) || 1,
        won: Boolean(entry.won),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, GAME_CONFIG.rankingLimit)
    : [];
}

function addRankingEntry(entry) {
  persistedData.ranking = normalizeRanking([...(persistedData.ranking || []), entry]);
}

function buildRunResult(won) {
  const p = state.player;
  return {
    name: sanitizePlayerName(p.name),
    score: Number(p.score) || 0,
    date: new Date().toISOString(),
    level: p.level,
    tower: state.tower,
    floor: state.floor + 1,
    won,
  };
}

function renderRanking() {
  const list = el('ranking-list');
  if (!list) return;

  const ranking = normalizeRanking(persistedData.ranking);
  list.innerHTML = '';

  if (ranking.length === 0) {
    list.innerHTML = '<div class="ranking-empty">Nenhuma run registrada ainda.</div>';
    return;
  }

  ranking.forEach((entry, index) => {
    const row = document.createElement('div');
    row.className = 'ranking-row';
    row.innerHTML = `
      <span class="ranking-pos">${index + 1}</span>
      <span class="ranking-player">${entry.name}</span>
      <span class="ranking-score">${entry.score}</span>
      <span class="ranking-meta">${entry.won ? 'Vitoria' : 'Derrota'} | Nv.${entry.level} | Torre ${entry.tower} | ${formatDate(entry.date)}</span>
    `;
    list.appendChild(row);
  });
}

window.renderRanking = renderRanking;


