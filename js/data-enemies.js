// data-enemies.js: torres, inimigos, recompensas por inimigo e normalizacao das fichas de inimigos.
const TOWER_DATA = [
  {
    name: 'Torre dos Bandidos',
    floors: [
      { enemyId:'bandido' },
      { enemyId:'bandido', name:'Bandido Veterano', maxHp:12, hp:12, atk:3, xp:55 },
      { enemyId:'saqueador' },
      { enemyId:'saqueador', name:'Saqueador Brutal', maxHp:28, hp:28, atk:6, def:4, xp:85 },
      { enemyId:'dragao', boss:true }
    ]
  },
  {
    name: 'Torre das Feras',
    floors: [
      { enemyId:'lobo' },
      { enemyId:'monstro' },
      { enemyId:'golem' },
      { enemyId:'golem', name:'Golem de Ferro', maxHp:55, hp:55, def:8, xp:140 },
      { enemyId:'dragao', name:'Dragao das Feras', boss:true, atk:12, maxHp:95, hp:95, xp:250 }
    ]
  },
  {
    name: 'Torre Sombria',
    floors: [
      { enemyId:'sombra' },
      { enemyId:'xama' },
      { enemyId:'necromante' },
      { enemyId:'sombra', name:'Sombra Ancia', maxHp:52, hp:52, vel:7, crit:12, xp:170 },
      { enemyId:'dragao', name:'Dragao Sombrio', boss:true, atk:15, mag:10, defm:9, maxHp:125, hp:125, xp:350 }
    ]
  }
];
const ENEMY_TEMPLATES = {
  bandido: {
    name: 'Bandido',
    img: 'imagens/BANDIDO.png',
    atk: 2,
    def: 1,
    defm: 1,
    vel: 2,
    mag: 0,
    crit: 3,
    maxHp: 8,
    hp: 8,
    maxMp: 0,
    mp: 0,
    xp: 50
  },

  saqueador: {
    name: 'Saqueador',
    img: 'imagens/SAQUEADOR.png',
    atk: 5,
    def: 3,
    defm: 1,
    vel: 3,
    mag: 0,
    crit: 4,
    maxHp: 22,
    hp: 22,
    maxMp: 0,
    mp: 0,
    xp: 75
  },

  lobo: {
    name: 'Lobo Selvagem',
    img: 'imagens/MONSTRO.png',
    atk: 6,
    def: 2,
    defm: 1,
    vel: 6,
    mag: 0,
    crit: 8,
    maxHp: 26,
    hp: 26,
    maxMp: 0,
    mp: 0,
    xp: 90
  },

  monstro: {
    name: 'Monstro',
    img: 'imagens/MONSTRO.png',
    atk: 7,
    def: 4,
    defm: 2,
    vel: 2,
    mag: 0,
    crit: 5,
    maxHp: 35,
    hp: 35,
    maxMp: 0,
    mp: 0,
    xp: 100
  },

  golem: {
    name: 'Golem',
    img: 'imagens/MONSTRO.png',
    atk: 8,
    def: 6,
    defm: 3,
    vel: 1,
    mag: 0,
    crit: 4,
    maxHp: 45,
    hp: 45,
    maxMp: 0,
    mp: 0,
    xp: 130
  },

  sombra: {
    name: 'Sombra',
    img: 'imagens/BANDIDO.png',
    atk: 9,
    def: 3,
    defm: 5,
    vel: 6,
    mag: 4,
    crit: 10,
    maxHp: 38,
    hp: 38,
    maxMp: 12,
    mp: 12,
    xp: 150
  },

  xama: {
    name: 'Xama',
    img: 'imagens/SAQUEADOR.png',
    atk: 6,
    def: 3,
    defm: 7,
    vel: 4,
    mag: 8,
    crit: 6,
    maxHp: 42,
    hp: 42,
    maxMp: 18,
    mp: 18,
    xp: 160
  },

  necromante: {
    name: 'Necromante',
    img: 'imagens/BANDIDO.png',
    atk: 7,
    def: 4,
    defm: 8,
    vel: 4,
    mag: 10,
    crit: 8,
    maxHp: 60,
    hp: 60,
    maxMp: 24,
    mp: 24,
    xp: 220
  },

  dragao: {
    name: 'Dragao',
    img: 'imagens/DRAGAO.png',
    atk: 10,
    def: 6,
    defm: 5,
    vel: 4,
    mag: 6,
    crit: 8,
    maxHp: 80,
    hp: 80,
    maxMp: 20,
    mp: 20,
    xp: 200
  }
};

// ESTADO DO JOGO - INIMIGOS E RECOMPENSAS
const ENEMY_REWARDS = {
  bandido: { xpReward: 50, scoreReward: 100, goldReward: 20, type: 'humanoide' },
  saqueador: { xpReward: 75, scoreReward: 180, goldReward: 32, type: 'humanoide' },
  lobo: { xpReward: 90, scoreReward: 220, goldReward: 28, type: 'fera' },
  monstro: { xpReward: 100, scoreReward: 260, goldReward: 38, type: 'fera' },
  golem: { xpReward: 130, scoreReward: 340, goldReward: 46, type: 'construto' },
  sombra: { xpReward: 150, scoreReward: 420, goldReward: 52, type: 'sombrio' },
  xama: { xpReward: 160, scoreReward: 470, goldReward: 60, type: 'arcano' },
  necromante: { xpReward: 220, scoreReward: 650, goldReward: 78, type: 'arcano' },
  dragao: { xpReward: 200, scoreReward: 900, goldReward: 120, type: 'boss' },
};

normalizeEnemyData();

function normalizeEnemyData() {
  Object.entries(ENEMY_TEMPLATES).forEach(([id, enemy]) => {
    const rewards = ENEMY_REWARDS[id] || {};
    enemy.id = id;
    enemy.xpReward = rewards.xpReward ?? enemy.xp ?? 0;
    enemy.scoreReward = rewards.scoreReward ?? enemy.xpReward * 5;
    enemy.goldReward = rewards.goldReward ?? Math.max(10, Math.ceil(enemy.xpReward / 2));
    enemy.type = rewards.type ?? enemy.type ?? 'normal';
  });
}


