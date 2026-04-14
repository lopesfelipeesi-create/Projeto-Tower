// state-player.js: estado da run, criacao do jogador, calculos de atributos e fabrica de inimigos.
let state = {};

function createPlayer(name = persistedData.lastPlayerName) {
  const safeName = sanitizePlayerName(name);
  return {
    name: safeName,
    level: 1,
    xp: 0,
    coins: 0,
    score: 0,
    // base stats
    atk:3, def:3, defm:3, vel:3, mag:3, crit:3,
    maxHp:20, hp:20, maxMp:4, mp:4,
    // equipment slots
    equipment: { arma:null, secundario:null, armadura:null, elmo:null, colar:null, anel1:null, anel2:null },
    inventory: [],
    // learned spells & potions in bag
    spells: [],
    potions: [],
    usedItems: [],
    // combat buffs (reset each battle)
    defBonus: 0,
    stunned: false,
    burnTurns: 0, burnDmg: 0,
    pendingPoints: 0,
  };
}

function initState(playerName) {
  state = {
    player: createPlayer(playerName),
    tower: 1,
    floor: 0,       // 0-indexed into current tower floors
    enemy: null,
    playerTurn: true,
    battleActive: false,
    defending: false,
    marketOffers: [],
    runEnded: false,
  };
}

// SCREEN MANAGEMENT
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
}

window.showScreen = showScreen;

//  DERIVED STATS 
function getEffectiveStats(p) {
  let s = {
    atk: p.atk, def: p.def + (p.defBonus||0), defm: p.defm,
    vel: p.vel,  mag: p.mag, crit: p.crit,
    maxHp: p.maxHp, maxMp: p.maxMp,
  };
  // sum equipment
  Object.values(p.equipment).forEach(item => {
    if (!item) return;
    const st = item.stats;
    if (st.atk)  s.atk  += st.atk;
    if (st.def)  s.def  += st.def;
    if (st.defm) s.defm += st.defm;
    if (st.vel)  s.vel  += st.vel;
    if (st.mag)  s.mag  += st.mag;
    if (st.crit) s.crit += st.crit;
    if (st.hp)   s.maxHp+= st.hp;
    if (st.mp)   s.maxMp+= st.mp;
  });
  return s;
}

function playerPower(p) {
  const s = getEffectiveStats(p);
  return s.atk + s.def + s.defm + s.vel + s.mag + s.maxHp * 0.1;
}

function currentTowerDef() {
  return TOWER_DATA[state.tower - 1];
}

function currentFloorDef() {
  const tower = currentTowerDef();
  return tower ? tower.floors[state.floor] : null;
}

function currentTowerTitle() {
  const tower = currentTowerDef();
  return tower ? `Torre ${state.tower}: ${tower.name}` : `Torre ${state.tower}`;
}

function makeEnemy(floorDef) {
  const template = ENEMY_TEMPLATES[floorDef.enemyId];

  if (!template) {
    console.error('Inimigo nao encontrado para enemyId:', floorDef.enemyId);
    return null;
  }

  const enemy = { ...template, ...floorDef };
  enemy.hp = floorDef.hp ?? enemy.maxHp;
  enemy.mp = floorDef.mp ?? enemy.maxMp;
  enemy.xpReward = floorDef.xpReward ?? floorDef.xp ?? enemy.xpReward;
  enemy.scoreReward = floorDef.scoreReward ?? enemy.scoreReward;
  enemy.goldReward = floorDef.goldReward ?? enemy.goldReward;

  return {
    name: enemy.name,
    img: enemy.img,
    id: floorDef.enemyId,

    atk: enemy.atk,
    def: enemy.def,
    defm: enemy.defm,
    vel: enemy.vel,
    mag: enemy.mag,
    crit: enemy.crit,

    maxHp: enemy.maxHp,
    hp: enemy.hp,
    maxMp: enemy.maxMp,
    mp: enemy.mp,

    xp: enemy.xpReward,
    xpReward: enemy.xpReward,
    scoreReward: enemy.scoreReward,
    goldReward: enemy.goldReward,
    category: enemy.type,
    type: enemy.boss ? 'boss' : 'normal',

    stunTurns: 0,
    burnTurns: 0,
    burnDmg: 0,
    defBonus: 0
  };
}


