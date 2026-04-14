// helpers.js: funcoes utilitarias compartilhadas por dados, loja, ranking e combate.

function slugify(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function describeItem(item) {
  if (item.desc) return item.desc;
  if (item.stats) return Object.entries(item.stats).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(' / ');
  if (item.mpCost) return `Custo ${item.mpCost} MP`;
  return 'Item especial.';
}

function cloneItem(item) {
  return { ...item, stats: item.stats ? { ...item.stats } : undefined };
}

function getAllShopItems() {
  return Object.values(SHOP_DATA).flatMap(items => items.map(cloneItem));
}

function shuffle(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function autoEquipItem(item) {
  if (!item.stats) return false;
  const p = state.player;
  const slotCategory = item.slotType || item.category;
  const slots = SLOT_MAP[slotCategory] || [];
  for (const slotId of slots) {
    if (!p.equipment[slotId] && slotAcceptsItem(slotId, slotCategory)) {
      p.equipment[slotId] = item;
      return true;
    }
  }
  return false;
}

function slotAcceptsItem(slotId, category) {
  const slot = SLOT_DEFS.find(s => s.id === slotId);
  if (!slot) return false;
  return Array.isArray(slot.type)
    ? slot.type.includes(category) || category === 'epicos'
    : slot.type === category || category === 'epicos';
}

function getSellPrice(item) {
  return Math.ceil((Number(item?.price) || 0) / 2);
}

function getSellableItems() {
  const p = state.player;
  const entries = [];
  (p.inventory || []).forEach((item, index) => entries.push({ source:'inventory', index, item, label:'Inventario' }));
  (p.potions || []).forEach((item, index) => entries.push({ source:'potions', index, item, label:'Pocao' }));
  (p.spells || []).forEach((item, index) => entries.push({ source:'spells', index, item, label:'Magia' }));
  Object.entries(p.equipment || {}).forEach(([slotId, item]) => {
    if (item) entries.push({ source:'equipment', slotId, item, label:`Equipado: ${slotId}` });
  });
  return entries;
}

function formatDate(date) {
  try {
    return new Date(date).toLocaleString('pt-BR', { dateStyle:'short', timeStyle:'short' });
  } catch {
    return '';
  }
}

function el(id) { return document.getElementById(id); }

function pct(val, max) {
  return Math.max(0, Math.min(100, (val / max) * 100)).toFixed(1) + '%';
}
