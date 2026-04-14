// shop.js: mercado, ofertas aleatorias, compra, inventario e venda de itens.

const Shop = {
  currentCat: 'ofertas',

  generateOffers() {
    const pool = getAllShopItems();
    state.marketOffers = shuffle(pool).slice(0, Math.min(GAME_CONFIG.marketOfferCount, pool.length));
  },

  show(cat, btn) {
    this.currentCat = cat;
    document.querySelectorAll('.shop-tab').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    this.render(cat);
  },

  render(cat) {
    const p = state.player;
    const grid = el('shop-grid');
    grid.innerHTML = '';
    const items = state.marketOffers || [];

    if (items.length === 0) {
      grid.innerHTML = '<div class="shop-empty">Nenhuma oferta disponivel.</div>';
      return;
    }

    items.forEach((item, i) => {
      const card = document.createElement('div');
      const rarityClass = 'rarity-' + item.rarity;
      card.className = `shop-card ${rarityClass}`;
      const statsText = describeItem(item);
      const canAfford = p.coins >= item.price;

      card.innerHTML = `
        <div class="shop-card-name">${item.name}</div>
        <div class="shop-card-meta">${item.category} | ${item.rarity}</div>
        <div class="shop-card-stats">${statsText}</div>
        <div class="shop-card-footer">
          <span class="shop-card-price">Moedas: ${item.price}</span>
          <button class="btn-buy" ${(!canAfford) ? 'disabled' : ''} onclick="Shop.buy(${i})">Comprar</button>
        </div>`;
      grid.appendChild(card);
    });
  },

  buy(idx) {
    const p = state.player;
    const item = state.marketOffers[idx];
    if (!item) return;
    if (p.coins < item.price) return;
    if ((SPELL_CATEGORIES.includes(item.category) || item.mpCost) && p.spells.find(s => s.id === item.id || s.name === item.name)) return;

    p.coins -= item.price;
    el('merchant-coins').textContent = p.coins;

    if (CONSUMABLE_CATEGORIES.includes(item.category) || (item.effect && !item.mpCost)) {
      p.potions.push(cloneItem(item));
      Game.log?.(`Comprou ${item.name}!`);
      this.render();
      this.renderSellList();
      return;
    }

    if (SPELL_CATEGORIES.includes(item.category) || item.mpCost) {
      p.spells.push(cloneItem(item));
      this.render();
      this.renderSellList();
      return;
    }

    const bought = cloneItem(item);
    if (!autoEquipItem(bought)) p.inventory.push(bought);

    this.render();
    this.renderSellList();
    Game.renderEquipSlots();
    Game.renderStats();
  },

  renderSellList() {
    const grid = el('sell-grid');
    if (!grid) return;

    const sellables = getSellableItems();
    grid.innerHTML = '';

    if (sellables.length === 0) {
      grid.innerHTML = '<div class="shop-empty">Nenhum item para vender.</div>';
      return;
    }

    sellables.forEach((entry, index) => {
      const item = entry.item;
      const card = document.createElement('div');
      card.className = `shop-card rarity-${item.rarity || 'comum'}`;
      card.innerHTML = `
        <div class="shop-card-name">${item.name}</div>
        <div class="shop-card-meta">${entry.label}</div>
        <div class="shop-card-stats">${describeItem(item)}</div>
        <div class="shop-card-footer">
          <span class="shop-card-price">Moedas: ${getSellPrice(item)}</span>
          <button class="btn-buy" onclick="Shop.sell(${index})">Vender</button>
        </div>`;
      grid.appendChild(card);
    });
  },

  sell(index) {
    const sellables = getSellableItems();
    const entry = sellables[index];
    if (!entry) return;

    const p = state.player;
    const price = getSellPrice(entry.item);

    if (entry.source === 'inventory') {
      p.inventory.splice(entry.index, 1);
    } else if (entry.source === 'potions') {
      p.potions.splice(entry.index, 1);
    } else if (entry.source === 'spells') {
      p.spells.splice(entry.index, 1);
    } else if (entry.source === 'equipment') {
      p.equipment[entry.slotId] = null;
    } else {
      return;
    }

    p.coins += price;
    el('merchant-coins').textContent = p.coins;
    this.render();
    this.renderSellList();
    Game.renderEquipSlots();
    Game.renderStats();
  },
};

window.Shop = Shop;

