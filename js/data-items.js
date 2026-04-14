// data-items.js: base de itens da loja, categorias, slots de equipamento e normalizacao dos itens.
const SHOP_DATA = {
  armas: [
    { name:'Espada Curta',   rarity:'comum', price:25, stats:{atk:1, vel:1} },
    { name:'Espada Longa',   rarity:'comum', price:25, stats:{atk:2} },
    { name:'Espada Curta+',  rarity:'rara',  price:50, stats:{atk:2, vel:2, crit:1.25} },
    { name:'Espada Longa+',  rarity:'rara',  price:50, stats:{atk:3, vel:1, crit:3} },
    { name:'Espada Magica',  rarity:'rara',  price:50, stats:{atk:1, vel:1, mag:3, crit:4} },
  ],
  armaduras: [
    { name:'Armadura Leve',  rarity:'comum', price:25, stats:{def:1, vel:1} },
    { name:'Armadura Media', rarity:'comum', price:25, stats:{def:2, defm:1} },
    { name:'Manto de Mago',  rarity:'comum', price:25, stats:{defm:3} },
    { name:'Armadura Leve+', rarity:'rara',  price:50, stats:{def:3, vel:3, crit:1.25} },
    { name:'Armadura Media+',rarity:'rara',  price:50, stats:{def:5, defm:2, crit:3} },
    { name:'Manto de Mago+', rarity:'rara',  price:50, stats:{defm:6, def:1, crit:4, mp:5} },
  ],
  elmos: [
    { name:'Elmo Leve',      rarity:'comum', price:25, stats:{def:1, vel:1} },
    { name:'Elmo Gota',      rarity:'comum', price:25, stats:{def:2, defm:1} },
    { name:'Capuz de Mago',  rarity:'comum', price:25, stats:{defm:2} },
    { name:'Elmo Leve+',     rarity:'rara',  price:50, stats:{def:1, vel:1, crit:1.25} },
    { name:'Elmo Gota+',     rarity:'rara',  price:50, stats:{def:2, defm:1, crit:3} },
    { name:'Capuz de Mago+', rarity:'rara',  price:50, stats:{defm:2, mp:5, crit:4} },
  ],
  joias: [
    { name:'Colar Nobre',    rarity:'comum', price:25, stats:{def:1, vel:1} },
    { name:'Diadema',        rarity:'comum', price:25, stats:{def:2, defm:1} },
    { name:'Bracelete Mago', rarity:'comum', price:25, stats:{defm:2} },
    { name:'Colar Nobre+',   rarity:'rara',  price:50, stats:{def:1, vel:1, crit:1.25} },
    { name:'Diadema+',       rarity:'rara',  price:50, stats:{def:2, defm:1, crit:3} },
    { name:'Bracelete Mago+',rarity:'rara',  price:50, stats:{defm:2, mp:5, crit:4} },
  ],
  aneis: [
    { name:'Anel de Ataque',   rarity:'comum', price:25, stats:{atk:1} },
    { name:'Anel de Defesa',   rarity:'comum', price:25, stats:{def:1} },
    { name:'Anel Def.Magica',  rarity:'comum', price:25, stats:{defm:1} },
    { name:'Anel de Velocidade',rarity:'comum',price:25, stats:{vel:1} },
    { name:'Anel de Magia',    rarity:'comum', price:25, stats:{mag:1} },
    { name:'Anel de Critico',  rarity:'comum', price:25, stats:{crit:1} },
    { name:'Anel de HP',       rarity:'comum', price:25, stats:{hp:10} },
    { name:'Anel de Mana',     rarity:'comum', price:25, stats:{mp:10} },
    { name:'Anel de Ataque+',  rarity:'rara',  price:50, stats:{atk:3} },
    { name:'Anel de Defesa+',  rarity:'rara',  price:50, stats:{def:3} },
    { name:'Anel Def.Magica+', rarity:'rara',  price:50, stats:{defm:3} },
    { name:'Anel Velocidade+', rarity:'rara',  price:50, stats:{vel:3} },
    { name:'Anel de Magia+',   rarity:'rara',  price:50, stats:{mag:3} },
    { name:'Anel de Critico+', rarity:'rara',  price:50, stats:{crit:3} },
    { name:'Anel de HP+',      rarity:'rara',  price:50, stats:{hp:30} },
    { name:'Anel de Mana+',    rarity:'rara',  price:50, stats:{mp:30} },
  ],
  magias: [
    { name:'Gume de Gelo',   rarity:'1', price:20, mpCost:1,  damage:3,   effect:'stun1',   desc:'Dano 3, inimigo pula 1 turno' },
    { name:'Arma Magica',    rarity:'1', price:20, mpCost:2,  damage:10,  effect:null,       desc:'Dano 10' },
    { name:'Escudo Arcano',  rarity:'1', price:20, mpCost:2,  damage:0,   effect:'shield2',  desc:'+2 DEF ate fim do combate' },
    { name:'Relampago',      rarity:'2', price:50, mpCost:4,  damage:15,  effect:'stun50',   desc:'Dano 15, 50% chance stun' },
    { name:'Vida Falsa',     rarity:'2', price:50, mpCost:5,  damage:0,   effect:'heal50',   desc:'Cura 50% do HP restante' },
    { name:'Vampirismo',     rarity:'2', price:50, mpCost:7,  damage:12,  effect:'vamp6',    desc:'Dano 12, cura 6' },
    { name:'Bola de Fogo',   rarity:'3', price:100,mpCost:10, damage:25,  effect:'burn3x5',  desc:'Dano 25, queima 3/turno por 5 turnos' },
    { name:'Lanca de Gelo',  rarity:'3', price:100,mpCost:10, damage:null,effect:'stun2',    desc:'Dano (MAGx2), stun 2 turnos' },
    { name:'Armadura Arcana',rarity:'3', price:100,mpCost:10, damage:0,   effect:'arcane',   desc:'+5 DEF +10 DEF.Mag ate fim do combate' },
  ],
  pocoes: [
    { name:'Pocao de Cura',  rarity:'comum', price:25, effect:'heal50p',  desc:'Cura 50% HP' },
    { name:'Pocao de Mana',  rarity:'comum', price:25, effect:'mana50p',  desc:'Cura 50% MP' },
    { name:'Pocao de Cura+', rarity:'rara',  price:50, effect:'heal100p', desc:'Cura 100% HP' },
    { name:'Pocao de Mana+', rarity:'rara',  price:50, effect:'mana100p', desc:'Cura 100% MP' },
  ],
  epicos: [
    { name:'Lamina Solar', rarity:'epica', price:140, slotType:'armas', stats:{atk:7, vel:3, crit:6}, desc:'+7 ATK / +3 VEL / +6 CRIT' },
    { name:'Armadura Celeste', rarity:'epica', price:150, slotType:'armaduras', stats:{def:8, defm:6, hp:35}, desc:'+8 DEF / +6 DEF.MAG / +35 HP' },
    { name:'Coroa Arcana', rarity:'epica', price:130, slotType:'elmos', stats:{mag:8, defm:4, mp:30}, desc:'+8 MAG / +4 DEF.MAG / +30 MP' },
    { name:'Anel do Campeao', rarity:'epica', price:160, slotType:'aneis', stats:{atk:4, def:4, mag:4, crit:8}, desc:'+4 ATK / +4 DEF / +4 MAG / +8 CRIT' },
    { name:'Elixir Supremo', rarity:'epica', price:120, effect:'healMana100p', desc:'Restaura 100% HP e MP' },
  ],
};

// Slot categories e tipos de item que podem ser equipados neles, alem de categorias gerais para organizacao.
const SLOT_DEFS = [
  { id:'arma',     label:'Arma',       type:'armas' },
  { id:'secundario',label:'Escudo/2a Arma', type:'armas' },
  { id:'armadura', label:'Armadura',   type:'armaduras' },
  { id:'elmo',     label:'Elmo/Joia',  type:['elmos','joias'] },
  { id:'colar',    label:'Colar',      type:'joias' },
  { id:'anel1',    label:'Anel 1',     type:'aneis' },
  { id:'anel2',    label:'Anel 2',     type:'aneis' },
];

const EQUIPMENT_CATEGORIES = ['armas','armaduras','elmos','joias','aneis','epicos'];
const CONSUMABLE_CATEGORIES = ['pocoes'];
const SPELL_CATEGORIES = ['magias'];
const SLOT_MAP = {
  armas: ['arma','secundario'],
  armaduras: ['armadura'],
  elmos: ['elmo'],
  joias: ['elmo','colar'],
  aneis: ['anel1','anel2'],
  epicos: ['arma','secundario','armadura','elmo','colar','anel1','anel2'],
};

normalizeShopData();

function normalizeShopData() {
  Object.entries(SHOP_DATA).forEach(([category, items]) => {
    items.forEach((item, index) => {
      item.id = item.id || `${category}-${slugify(item.name)}-${index}`;
      item.category = item.category || category;
      item.rarity = item.rarity || 'comum';
      item.desc = item.desc || describeItem(item);
    });
  });
}




