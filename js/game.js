// game.js: fluxo principal da run, combate, level up, recompensas, game over e vitoria.
const Game = {
  startNewGame() {
    this.openNameScreen();
  },

  openNameScreen() {
    const input = el('player-name-input');
    if (input) {
      input.value = sanitizePlayerName(persistedData.lastPlayerName);
      input.maxLength = GAME_CONFIG.playerNameMaxLength;
    }
    showScreen('new-run');
    setTimeout(() => input?.focus(), 0);
  },

  beginRun() {
    const input = el('player-name-input');
    const playerName = sanitizePlayerName(input?.value);
    persistedData.lastPlayerName = playerName;
    saveGameData(persistedData);
    initState(playerName);
    this.startBattle();
  },

  backToTitle() {
    showScreen('title');
  },

  startBattle() {
    const p = state.player;
    const floorDef = currentFloorDef();

    if (!floorDef) {
      this.victoryScreen();
      return;
    }

    state.enemy = makeEnemy(floorDef);

    if (!state.enemy) {
      console.error('Falha ao criar inimigo:', floorDef);
      return;
    }

    p.defBonus = 0;
    state.battleActive = true;
    state.defending = false;

    const ps = getEffectiveStats(p);
    state.playerTurn = ps.vel >= state.enemy.vel;

    this.renderBattle();
    showScreen('battle');
    this.log(`Andar ${state.floor + 1} - ${state.enemy.name} aparece!`, 'system');

    if (!state.playerTurn) {
      setTimeout(() => this.enemyTurn(), 1000);
    }
  },

  renderBattle() {
    const p = state.player;
    const e = state.enemy;
    const ps = getEffectiveStats(p);

    el('hud-floor').textContent  = `Andar ${state.floor+1}`;
    el('hud-tower').textContent  = currentTowerTitle();
    el('hud-coins').textContent  = `Moedas: ${p.coins}`;
    el('hud-xp').textContent     = `XP: ${p.xp}/100`;
    el('hud-score').textContent  = `Score: ${p.score || 0}`;

    el('player-name').textContent = p.name + ` Nv.${p.level}`;
    el('player-hp-text').textContent = `${p.hp}/${ps.maxHp}`;
    el('player-mp-text').textContent = `${p.mp}/${ps.maxMp}`;
    el('player-hp-fill').style.width = pct(p.hp, ps.maxHp);
    el('player-mp-fill').style.width = pct(p.mp, ps.maxMp);
    el('player-level').textContent = p.level;

    el('enemy-name').textContent = e.name;
    el('enemy-hp-text').textContent = `${Math.max(0,e.hp)}/${e.maxHp}`;
    el('enemy-hp-fill').style.width = pct(e.hp, e.maxHp);
    el('enemy-sprite').src = e.img;
    el('enemy-sprite').classList.toggle('enemy-sprite-facing-right', e.id === 'bandido');
  },

  renderBattle() {
    const p = state.player;
    const e = state.enemy;
    const ps = getEffectiveStats(p);

    // HUD
    el('hud-floor').textContent  = `Andar ${state.floor+1}`;
    el('hud-tower').textContent  = currentTowerTitle();
    el('hud-coins').textContent  = `Moedas: ${p.coins}`;
    el('hud-xp').textContent     = `XP: ${p.xp}/100`;
    el('hud-score').textContent  = `Score: ${p.score || 0}`;

    // Player
    el('player-name').textContent = p.name + ` Nv.${p.level}`;
    el('player-hp-text').textContent = `${p.hp}/${ps.maxHp}`;
    el('player-mp-text').textContent = `${p.mp}/${ps.maxMp}`;
    el('player-hp-fill').style.width = pct(p.hp, ps.maxHp);
    el('player-mp-fill').style.width = pct(p.mp, ps.maxMp);
    el('player-level').textContent = p.level;

    // Enemy
    el('enemy-name').textContent = e.name;
    el('enemy-hp-text').textContent = `${Math.max(0,e.hp)}/${e.maxHp}`;
    el('enemy-hp-fill').style.width = pct(e.hp, e.maxHp);
    el('enemy-sprite').src = e.img;
    el('enemy-sprite').classList.toggle('enemy-sprite-facing-right', e.id === 'bandido');
  },

  log(msg, cls='') {
    const log = el('action-log');
    const p = document.createElement('p');
    p.className = 'log-entry' + (cls ? ' '+cls : '');
    p.textContent = msg;
    log.appendChild(p);
    log.scrollTop = log.scrollHeight;
  },

  showDmg(targetId, amount, isHeal=false) {
    const dmgEl = el(targetId + '-dmg');
    dmgEl.textContent = (isHeal ? '+' : '-') + amount;
    dmgEl.className = 'damage-number' + (isHeal ? ' heal' : '') + ' show';
    setTimeout(() => { dmgEl.className = 'damage-number'; }, 950);
  },

  shake(spriteId) {
    const img = el(spriteId);
    img.classList.remove('shake');
    void img.offsetWidth;
    img.classList.add('shake');
    setTimeout(() => img.classList.remove('shake'), 450);
  },

  calcPhysicalDmg(atk, weaponMod, defEnemy, armorMod) {
    return Math.max(0, atk + weaponMod - defEnemy - armorMod);
  },

  calcMagicDmg(mag, spellMod, defmEnemy) {
    return Math.max(0, mag + spellMod - defmEnemy);
  },

  rollCrit(critPct) {
    return Math.random() * 100 < critPct;
  },

  // PLAYER ACTIONS
  playerAttack() {
    if (!state.battleActive || !state.playerTurn) return;
    const p = state.player;
    const e = state.enemy;
    const ps = getEffectiveStats(p);

    let dmg = this.calcPhysicalDmg(ps.atk, 0, e.def, 0);
    let critHit = this.rollCrit(ps.crit);
    if (critHit) { dmg = Math.round(dmg * 1.5); }

    dmg = Math.max(1, dmg);
    e.hp -= dmg;
    this.shake('enemy-sprite');
    this.showDmg('enemy', dmg);
    this.log(`Voce ataca por ${dmg}${critHit?' (CRITICO!)':''}!`, 'player');

    this.renderBattle();
    this.checkEnemyDeath(() => this.endPlayerTurn());
  },

  playerDefend() {
    if (!state.battleActive || !state.playerTurn) return;
    const p = state.player;
    const ps = getEffectiveStats(p);
    p.defBonus = Math.round(ps.def * 0.5);
    state.defending = true;
    this.log(`Voce se defende (+${p.defBonus} DEF este turno).`, 'player');
    this.endPlayerTurn();
  },

  openMagic() {
    if (!state.battleActive || !state.playerTurn) return;
    const p = state.player;
    const list = el('magic-list');
    list.innerHTML = '';
    if (p.spells.length === 0) {
      list.innerHTML = '<div class="sub-item" style="color:var(--text-dim)">Nenhuma magia aprendida.</div>';
    }
    p.spells.forEach((sp, i) => {
      const btn = document.createElement('button');
      btn.className = 'sub-item';
      btn.disabled = p.mp < sp.mpCost;
      btn.innerHTML = `${sp.name} <span class="item-cost">(MP: ${sp.mpCost})</span><br><small>${sp.desc}</small>`;
      btn.onclick = () => this.castSpell(i);
      list.appendChild(btn);
    });
    this.openSubPanel('magic-panel');
  },

  castSpell(idx) {
    const p = state.player;
    const e = state.enemy;
    const ps = getEffectiveStats(p);
    const sp = p.spells[idx];

    if (p.mp < sp.mpCost) { this.log('Mana insuficiente!'); return; }
    p.mp -= sp.mpCost;

    let msg = ` ${sp.name}!`;

    // damage
    let dmg = 0;
    if (sp.damage === null) {
      dmg = this.calcMagicDmg(ps.mag * 2, 0, e.defm);
    } else if (sp.damage > 0) {
      dmg = this.calcMagicDmg(ps.mag, sp.damage - ps.mag, e.defm);
      dmg = Math.max(sp.damage - e.defm, 1);
    }

    if (dmg > 0) {
      e.hp -= dmg;
      this.shake('enemy-sprite');
      this.showDmg('enemy', dmg);
      msg += ` Dano: ${dmg}.`;
    }

    // effects
    const fx = sp.effect;
    if (fx === 'stun1')  { e.stunTurns = 1; msg += ' Inimigo atordoado por 1 turno!'; }
    if (fx === 'stun2')  { e.stunTurns = 2; msg += ' Inimigo atordoado por 2 turnos!'; }
    if (fx === 'stun50') { if (Math.random()<0.5) { e.stunTurns=1; msg += ' Inimigo atordoado!'; } }
    if (fx === 'shield2'){ p.defBonus += 2; msg += ' +2 DEF ate o fim do combate.'; }
    if (fx === 'arcane') { p.defBonus += 5; p.defm += 10; msg += ' +5 DEF +10 DEF.Mag!'; }
    if (fx === 'heal50') {
      const healed = Math.round(p.hp * 0.5);
      const maxHp  = getEffectiveStats(p).maxHp;
      p.hp = Math.min(maxHp, p.hp + healed);
      this.showDmg('player', healed, true);
      msg += ` Curou ${healed} HP.`;
    }
    if (fx === 'vamp6')  {
      const h = 6;
      const maxHp = getEffectiveStats(p).maxHp;
      p.hp = Math.min(maxHp, p.hp + h);
      this.showDmg('player', h, true);
      msg += ` Absorveu ${h} HP.`;
    }
    if (fx === 'burn3x5'){ e.burnTurns = 5; e.burnDmg = 3; msg += ' Inimigo em chamas por 5 turnos!'; }

    this.log(msg, 'magic');
    this.closeSubPanel();
    this.renderBattle();
    this.checkEnemyDeath(() => this.endPlayerTurn());
  },

  openItems() {
    if (!state.battleActive || !state.playerTurn) return;
    const p = state.player;
    const list = el('items-list');
    list.innerHTML = '';
    if (p.potions.length === 0) {
      list.innerHTML = '<div class="sub-item" style="color:var(--text-dim)">Nenhuma pocao.</div>';
    }
    p.potions.forEach((pot, i) => {
      const btn = document.createElement('button');
      btn.className = 'sub-item';
      btn.innerHTML = `${pot.name}<br><small>${pot.desc}</small>`;
      btn.onclick = () => this.usePotion(i);
      list.appendChild(btn);
    });
    this.openSubPanel('items-panel');
  },

  usePotion(idx) {
    const p = state.player;
    const pot = p.potions.splice(idx, 1)[0];
    p.usedItems.push(pot.name);
    const ps = getEffectiveStats(p);
    let msg = ` ${pot.name}!`;

    if (pot.effect === 'heal50p')  { const h=Math.round(ps.maxHp*0.5); p.hp=Math.min(ps.maxHp,p.hp+h); this.showDmg('player',h,true); msg+=` Curou ${h} HP.`; }
    if (pot.effect === 'heal100p') { const h=ps.maxHp-p.hp; p.hp=ps.maxHp; this.showDmg('player',h,true); msg+=` HP totalmente restaurado.`; }
    if (pot.effect === 'mana50p')  { const m=Math.round(ps.maxMp*0.5); p.mp=Math.min(ps.maxMp,p.mp+m); msg+=` Restaurou ${m} MP.`; }
    if (pot.effect === 'mana100p') { p.mp=ps.maxMp; msg+=` MP totalmente restaurado.`; }
    if (pot.effect === 'healMana100p') {
      const h = ps.maxHp - p.hp;
      p.hp = ps.maxHp;
      p.mp = ps.maxMp;
      this.showDmg('player', h, true);
      msg += ' HP e MP totalmente restaurados.';
    }

    this.log(msg, 'player');
    this.closeSubPanel();
    this.renderBattle();
    this.endPlayerTurn();
  },

  openSubPanel(id) {
    el('action-buttons').style.display = 'none';
    el('magic-panel').style.display = 'none';
    el('items-panel').style.display = 'none';
    el(id).style.display = 'flex';
  },
  closeSubPanel() {
    el('action-buttons').style.display = '';
    el('magic-panel').style.display = 'none';
    el('items-panel').style.display = 'none';
  },

  endPlayerTurn() {
    state.defending = false;
    state.playerTurn = false;
    this.renderBattle();
    setTimeout(() => this.enemyTurn(), 800);
  },

  // ENEMY TURN
  enemyTurn() {
    if (!state.battleActive) return;
    const p = state.player;
    const e = state.enemy;
    const ps = getEffectiveStats(p);

    // burn damage on enemy
    if (e.burnTurns > 0) {
      e.hp -= e.burnDmg;
      e.burnTurns--;
      this.shake('enemy-sprite');
      this.log(` ${e.name} queima por ${e.burnDmg}!`, 'player');
      this.renderBattle();
      if (this.checkEnemyDeath(() => this.startPlayerTurn())) return;
    }

    // stun
    if (e.stunTurns > 0) {
      e.stunTurns--;
      this.log(`${e.name} esta atordoado e pula o turno.`, 'system');
      this.startPlayerTurn();
      return;
    }

    // enemy attacks
    let dmg = Math.max(0, e.atk - ps.def);
    dmg = Math.max(1, dmg);
    if (state.defending) { dmg = Math.max(0, Math.round(dmg * 0.5)); }
    p.hp -= dmg;

    this.shake('player-sprite');
    this.showDmg('player', dmg);
    this.log(`${e.name} ataca por ${dmg}!`, 'enemy');

    this.renderBattle();

    if (p.hp <= 0) {
      p.hp = 0;
      this.renderBattle();
      this.gameOver();
      return;
    }

    this.startPlayerTurn();
  },

  startPlayerTurn() {
    state.playerTurn = true;
    this.closeSubPanel();
    this.renderBattle();
  },

  // DEATH / REWARDS
  checkEnemyDeath(callback) {
    const e = state.enemy;
    if (e.hp > 0) { callback(); return false; }
    e.hp = 0;
    state.battleActive = false;
    this.renderBattle();
    this.log(`${e.name} foi derrotado!`, 'system');

    setTimeout(() => {
      this.giveRewards();
    }, 800);
    return true;
  },

  giveRewards() {
    const p = state.player;
    const e = state.enemy;

    // XP
    const xpReward = e.xpReward ?? e.xp ?? 0;
    const scoreReward = e.scoreReward ?? 0;
    const goldReward = e.goldReward ?? 0;
    p.xp += xpReward;
    p.score = (p.score || 0) + scoreReward;
    el('hud-score').textContent = `Score: ${p.score || 0}`;
    this.log(`+${xpReward} XP! +${scoreReward} score!`, 'system');

    // Coins
    p.coins += goldReward;
    el('hud-coins').textContent = `Moedas: ${p.coins}`;
    this.log(`+${goldReward} moedas!`, 'system');

    // Random item (0.25%)
    if (Math.random() < 0.0025) {
      const cats = EQUIPMENT_CATEGORIES;
      const cat  = cats[Math.floor(Math.random()*cats.length)];
      const pool = SHOP_DATA[cat];
      const item = cloneItem(pool[Math.floor(Math.random()*pool.length)]);
      p.inventory.push(item);
      this.log(` Item encontrado: ${item.name}!`, 'magic');
    }

    // Level ups
    let leveled = false;
    while (p.xp >= 100) {
      p.xp -= 100;
      p.level++;
      p.atk++; p.def++; p.defm++; p.vel++; p.mag++;
      p.maxHp += 5; p.hp = Math.min(p.hp + 5, p.maxHp);
      p.maxMp += 2; p.mp = Math.min(p.mp + 2, p.maxMp);
      p.crit = parseFloat((p.crit + 0.15).toFixed(2));
      p.pendingPoints += 3;
      leveled = true;
    }

    if (e.type === 'boss') {
      setTimeout(() => this.victoryScreen(), 800);
    } else {
      setTimeout(() => this.goToMerchant(leveled), 800);
    }
  },

  // MERCHANT
  goToMerchant(leveled) {
    Shop.generateOffers();
    this.renderMerchant(leveled);
    showScreen('merchant');
  },

  renderMerchant(leveled) {
    const p = state.player;
    el('merchant-sub').textContent = `Andar ${state.floor+1} completo!`;
    el('merchant-coins').textContent = p.coins;

    // Level up panel
    const lvlPanel = el('levelup-panel');
    if (p.pendingPoints > 0) {
      lvlPanel.style.display = 'block';
      el('levelup-num').textContent = p.level;
      el('pts-available').textContent = p.pendingPoints;
      this.renderStatDistribute();
    } else {
      lvlPanel.style.display = 'none';
    }

    Shop.show('ofertas', document.querySelector('.shop-tab'));
    Shop.renderSellList();
    this.renderEquipSlots();
    this.renderStats();
  },

  renderStatDistribute() {
    const p = state.player;
    const dist = el('stat-distribute');
    dist.innerHTML = '';
    const stats = [
      {key:'atk',label:'ATK'},{key:'def',label:'DEF'},{key:'defm',label:'DEF.MAG'},
      {key:'vel',label:'VEL'},{key:'mag',label:'MAG'}
      
    ];
    stats.forEach(s => {
      const div = document.createElement('div');
      div.className = 'stat-row';
      div.innerHTML = `
        <label>${s.label}</label>
        <div class="stat-val" id="dist-${s.key}">${p[s.key]}</div>
        <div class="stat-btns">
          <button onclick="Game.addStatPoint('${s.key}')">+</button>
        </div>`;
      dist.appendChild(div);
    });
    this.updateLevelUpConfirm();
  },

  addStatPoint(key) {
    const p = state.player;
    p.pendingPoints = Math.max(0, Number(p.pendingPoints) || 0);
    if (p.pendingPoints <= 0) return;

    p[key]++;
    p.pendingPoints--;
    el('dist-'+key).textContent = p[key];
    el('pts-available').textContent = p.pendingPoints;
    this.renderStats();
    this.updateLevelUpConfirm();

    if (p.pendingPoints === 0) {
      setTimeout(() => { el('levelup-panel').style.display='none'; }, 300);
    }
  },

  updateLevelUpConfirm() {
    const btn = document.querySelector('#levelup-panel .btn-primary');
    if (!btn) return;

    const remaining = Math.max(0, Number(state.player.pendingPoints) || 0);
    btn.disabled = remaining > 0;
    btn.textContent = remaining > 0 ? `Faltam ${remaining} ponto(s)` : 'Confirmar';
  },

  confirmLevelUp() {
    const p = state.player;
    p.pendingPoints = Math.max(0, Number(p.pendingPoints) || 0);

    if (p.pendingPoints > 0) {
      el('levelup-panel').style.display = 'block';
      el('pts-available').textContent = p.pendingPoints;
      this.updateLevelUpConfirm();
      alert(`Ainda faltam ${p.pendingPoints} ponto(s) para distribuir.`);
      return;
    }

    el('levelup-panel').style.display = 'none';
  },

  renderEquipSlots() {
    const p = state.player;
    const wrap = el('equip-slots');
    wrap.innerHTML = '';
    SLOT_DEFS.forEach(slot => {
      const item = p.equipment[slot.id];
      const div = document.createElement('div');
      div.className = 'equip-slot';
      div.innerHTML = `<div class="equip-slot-name">${slot.label}</div>
        <div class="${item?'equip-slot-item':'equip-slot-empty'}">
          ${item ? item.name + `<button class="btn-unequip" onclick="Game.unequip('${slot.id}')">x</button>` : '-'}
        </div>`;
      wrap.appendChild(div);
    });
  },

  unequip(slotId) {
    state.player.equipment[slotId] = null;
    this.renderEquipSlots();
    this.renderStats();
  },

  renderStats() {
    const p = state.player;
    const s = getEffectiveStats(p);
    const grid = el('stats-grid');
    const rows = [
      {l:'ATK',v:s.atk},{l:'DEF',v:s.def},{l:'DEF.MAG',v:s.defm},{l:'VEL',v:s.vel},
      {l:'MAG',v:s.mag},{l:'CRITICO',v:s.crit.toFixed(2)+'%'},{l:'HP',v:s.maxHp},{l:'MP',v:s.maxMp},
    ];
    grid.innerHTML = rows.map(r=>`
      <div class="stat-block">
        <div class="stat-block-label">${r.l}</div>
        <div class="stat-block-val">${r.v}</div>
      </div>`).join('');
  },

  continueToNextFloor() {
    const p = state.player;
    p.pendingPoints = Math.max(0, Number(p.pendingPoints) || 0);

    if (p.pendingPoints > 0) {
      el('levelup-panel').style.display = 'block';
      el('pts-available').textContent = p.pendingPoints;
      this.updateLevelUpConfirm();
      alert('Distribua todos os pontos de level up antes de continuar!');
      return;
    }
    state.floor++;
    // Restore a bit of HP between fights
    const ps = getEffectiveStats(p);
    p.hp = Math.min(ps.maxHp, p.hp + Math.round(ps.maxHp * 0.2));
    this.startBattle();
  },

  // GAME OVER / VICTORY
  gameOver() {
    state.battleActive = false;
    this.finishRun(false);
    el('gameover-msg').textContent = `${state.player.name} chegou ao andar ${state.floor+1} da torre ${state.tower}. Score final: ${state.player.score || 0}.`;
    showScreen('gameover');
  },

  victoryScreen() {
    const tower = currentTowerDef();
    const defeated = state.enemy ? state.enemy.name : 'chefe';
    const nextBtn = document.querySelector('#screen-victory .btn-primary');

    if (!tower || state.tower >= TOWER_DATA.length) {
      this.finishRun(true);
      el('victory-title').textContent = 'Run Vitoriosa!';
      el('victory-msg').textContent = `Todas as torres foram conquistadas! ${defeated} foi derrotado!`;
      el('victory-details').innerHTML = this.buildRunSummary(true);
      nextBtn.textContent = 'Nova Aventura';
      nextBtn.onclick = () => Game.startNewGame();
    } else {
      el('victory-title').textContent = 'Torre Conquistada!';
      el('victory-msg').textContent = `${tower.name} conquistada! ${defeated} foi derrotado!`;
      el('victory-details').innerHTML = `<div class="run-summary-line">Score atual: ${state.player.score || 0}</div>`;
      nextBtn.textContent = 'Proxima Torre';
      nextBtn.onclick = () => Game.nextTower();
    }
    showScreen('victory');
  },

  nextTower() {
    if (state.tower >= TOWER_DATA.length) {
      this.startNewGame();
      return;
    }

    state.tower++;
    state.floor = 0;
    const p = state.player;
    const ps = getEffectiveStats(p);
    // Full restore between towers
    p.hp = ps.maxHp;
    p.mp = ps.maxMp;
    this.startBattle();
  },

  finishRun(won) {
    if (state.runEnded) return;
    state.runEnded = true;
    addRankingEntry(buildRunResult(won));
    saveGameData(persistedData);
  },

  buildRunSummary(won) {
    const p = state.player;
    const s = getEffectiveStats(p);
    const equipped = Object.entries(p.equipment)
      .filter(([, item]) => item)
      .map(([slot, item]) => `${slot}: ${item.name}`)
      .join('<br>') || 'Nenhum equipamento.';
    const usedItems = (p.usedItems || []).join(', ') || 'Nenhum item usado.';
    return `
      <div class="run-summary-line">Jogador: ${p.name}</div>
      <div class="run-summary-line">Score final: ${p.score || 0}</div>
      <div class="run-summary-line">Nivel: ${p.level} | Torre: ${state.tower} | Resultado: ${won ? 'Vitoria' : 'Derrota'}</div>
      <div class="run-summary-line">ATK ${s.atk} / DEF ${s.def} / DEF.MAG ${s.defm} / VEL ${s.vel} / MAG ${s.mag} / HP ${p.hp}/${s.maxHp} / MP ${p.mp}/${s.maxMp}</div>
      <div class="run-summary-line">Equipamentos:<br>${equipped}</div>
      <div class="run-summary-line">Itens usados: ${usedItems}</div>
    `;
  }
};

window.Game = Game;




