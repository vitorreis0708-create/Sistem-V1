// ====== CAMINHO DO LOUCO - Configuração central ======
// Todos os valores ajustáveis (atributos, dificuldades, recompensas, itens,
// conquistas e títulos) vivem aqui, separados da lógica, para facilitar
// futuras expansões sem tocar no núcleo do jogo.

// ---------- ATRIBUTOS (5 principais) ----------
export const ATTRIBUTES = {
  forca:       { ico: '💪', name: 'Força' },
  inteligencia: { ico: '🧠', name: 'Inteligência' },
  agilidade:   { ico: '⚡', name: 'Agilidade' },
  percepcao:   { ico: '👁️', name: 'Percepção' },
  resistencia: { ico: '🛡️', name: 'Resistência' },
};
// ordem de exibição fixa
export const ATTR_ORDER = ['forca', 'inteligencia', 'agilidade', 'percepcao', 'resistencia'];

// ---------- CATEGORIAS (cada uma sugere um atributo) ----------
export const CATEGORIES = [
  { key: 'fisica',   label: 'Físicas',        ico: '🏋️', attr: 'forca' },
  { key: 'cardio',   label: 'Cardio',         ico: '🏃', attr: 'resistencia' },
  { key: 'agilidade',label: 'Agilidade',      ico: '🤸', attr: 'agilidade' },
  { key: 'estudos',  label: 'Estudos',        ico: '📚', attr: 'inteligencia' },
  { key: 'xadrez',   label: 'Xadrez',         ico: '♟️', attr: 'inteligencia' },
  { key: 'meditacao',label: 'Meditação',      ico: '🧘', attr: 'percepcao' },
  { key: 'habitos',  label: 'Hábitos',        ico: '🔄', attr: 'forca' },
  { key: 'personalizada', label: 'Personalizada', ico: '✨', attr: null },
];
export const CAT_MAP = Object.fromEntries(CATEGORIES.map(c => [c.key, c]));

// ---------- XP DE MISSÃO ----------
// As missões não possuem dificuldade. O XP é calculado pela característica da
// missão, que pode ser de dois tipos: por quantidade ou por tempo.
// Não existe limite máximo de XP (progressão não linear, escalável).

// Por QUANTIDADE: XP = 10 × quantidade^0.8, arredondado para o inteiro mais próximo.
export function missionXpByQuantity(quantity) {
  const q = Math.max(1, +quantity || 0);
  return Math.round(10 * Math.pow(q, 0.8));
}

// Por TEMPO (em minutos): progressão não linear crescente, sem limite.
// Ajustada para aproximar: 5min→20, 10→45, 15→75, 20→110, 30→180, 45→300,
// 60→440, 90→750, 120→1100. Continua valendo para períodos maiores.
export function missionXpByTime(minutes) {
  const m = Math.max(1, +minutes || 0);
  return Math.round(2.5 * Math.pow(m, 1.26));
}

// Calcula o XP de uma missão a partir da sua medida (quantidade ou tempo).
export function calcMissionXp(measure) {
  if (!measure || !measure.type || !measure.value || +measure.value <= 0) return 0;
  const val = +measure.value;
  if (measure.type === 'tempo') {
    const minutes = measure.unit === 'horas' ? val * 60 : val;
    return missionXpByTime(minutes);
  }
  return missionXpByQuantity(val);
}

// ---------- FREQUÊNCIAS / TIPOS DE MISSÃO ----------
export const FREQ = {
  diaria:   { label: 'Diária',   key: 'diaria' },
  semanal:  { label: 'Semanal',  key: 'semanal' },
  especial: { label: 'Especial', key: 'especial' },
  lendaria: { label: 'Lendária', key: 'lendaria' },
};

// ---------- CURVAS DE PROGRESSO ----------
// Curva do nível principal: 1→2 = 120 XP; o requisito sobe ~50% a cada nível
// (120 → 180 → 270 → 410 → 610 → 920 → 1380 → 2070 → 3110 → 4670 ...),
// arredondado para cima à dezena (mantém valores limpos, sem limite).
export function xpToNext(level) {
  return Math.ceil(120 * Math.pow(1.5, Math.max(1, level) - 1) / 10) * 10;
}
// Curva de nível de atributo (independente, mais rápida)
export function attrXpToNext(lv) {
  return Math.max(10, Math.round(50 * Math.pow(1.15, lv - 1)));
}

// ---------- RECOMPENSA POR NÍVEL (apenas moedas) ----------
// A única recompensa automática ao subir de nível são moedas. Nível 2→10
// moedas, crescendo progressivamente nos níveis seguintes.
export function levelCoins(level) {
  const table = { 2:10, 3:15, 4:20, 5:30, 6:45, 7:65, 8:95, 9:140, 10:200 };
  if (table[level]) return table[level];
  return Math.max(5, Math.round(200 * Math.pow(1.5, level - 10) / 5) * 5);
}

// ---------- REINO DE RARIDADES ----------
export const RARITIES = {
  comum:    { label: 'Comum',    ico: '⚪', order: 0 },
  incomum:  { label: 'Incomum',  ico: '🟢', order: 1 },
  raro:     { label: 'Raro',     ico: '🔵', order: 2 },
  epico:    { label: 'Épico',    ico: '🟣', order: 3 },
  lendario: { label: 'Lendário', ico: '🟡', order: 4 },
  mitico:   { label: 'Mítico',   ico: '🔴', order: 5 },
};

// ---------- CATÁLOGO DE ITENS (efeitos aplicados automaticamente) ----------
// effect: { attr, pct } → bônus de XP nas missões daquele atributo
export const ITEMS = {
  espada_novico: {
    id: 'espada_novico', name: 'Espada do Noviço', ico: '🗡️', rarity: 'comum',
    desc: 'Uma lâmina simples para começar.', effect: { attr: 'forca', pct: 5 },
  },
  grimorio_arcano: {
    id: 'grimorio_arcano', name: 'Grimório Arcano', ico: '📖', rarity: 'raro',
    desc: 'Saberes antigos que aceleram a mente.', effect: { attr: 'inteligencia', pct: 5 },
  },
  olho_observador: {
    id: 'olho_observador', name: 'Olho do Observador', ico: '👁️', rarity: 'epico',
    desc: 'Enxerga detalhes que passam despercebidos.', effect: { attr: 'percepcao', pct: 5 },
  },
  botas_rapidas: {
    id: 'botas_rapidas', name: 'Botas Rápidas', ico: '👟', rarity: 'incomum',
    desc: 'Movimento mais fluido e veloz.', effect: { attr: 'agilidade', pct: 5 },
  },
  escudo_tenaz: {
    id: 'escudo_tenaz', name: 'Escudo Tenaz', ico: '🛡️', rarity: 'incomum',
    desc: 'Aguenta mais do que parece.', effect: { attr: 'resistencia', pct: 5 },
  },
  anel_do_louco: {
    id: 'anel_do_louco', name: 'Anel do Louco', ico: '💍', rarity: 'mitico',
    desc: 'Bonus universal para todas as missões.', effect: { attr: null, pct: 10 },
  },
};

// ---------- CONQUISTAS ----------
// check(s) recebe o estado e retorna true quando desbloqueada.
export const ACHIEVEMENTS = [
  { id: 'primeiro_passo', ico: '👣', name: 'Primeiro Passo', desc: 'Complete a sua primeira missão.', check: s => s.player.missionsDone >= 1, coins: 50 },
  { id: 'sete_dias', ico: '🔥', name: '7 Dias', desc: 'Complete missões durante 7 dias consecutivos.', check: s => maxStreak(s) >= 7, coins: 100 },
  { id: 'cinquenta_missoes', ico: '⚔️', name: '50 Missões', desc: 'Complete 50 missões.', check: s => s.player.missionsDone >= 50, coins: 250 },
  { id: 'mente_desperta', ico: '🧠', name: 'Mente Desperta', desc: 'Complete 30 missões de Inteligência.', check: s => (s.player.attrDone.inteligencia || 0) >= 30, coins: 200 },
  { id: 'corpo_disciplinado', ico: '💪', name: 'Corpo Disciplinado', desc: 'Complete 30 missões físicas.', check: s => (s.player.attrDone.forca || 0) + (s.player.attrDone.resistencia || 0) + (s.player.attrDone.agilidade || 0) >= 30, coins: 200 },
  { id: 'caminhante', ico: '🚶', name: 'Caminhante', desc: 'Alcance a Sequência 4 ou além.', check: s => currentSeqNum(s.player.level) <= 4, coins: 150 },
  { id: 'o_invicto', ico: '♾️', name: 'O Invicto', desc: 'Alcance a Sequência 0.', check: s => currentSeqNum(s.player.level) === 0, coins: 500 },
  { id: 'colecionador', ico: '🎒', name: 'Colecionador', desc: 'Tenha 5 itens diferentes no inventário.', check: s => Object.keys(s.player.items).length >= 5, coins: 100 },
  { id: 'rico', ico: '🪙', name: 'Riqueza', desc: 'Acumule 1000 moedas.', check: s => s.player.coinTotal >= 1000, coins: 200 },
];

// ---------- TÍTULOS (selecionáveis no perfil) ----------
export const TITLES = [
  { id: 'novato',       ico: '🌱', name: 'Novato',       desc: 'O primeiro passo de todo caminho.', unlock: s => true },
  { id: 'discipulo',    ico: '📖', name: 'Discípulo',    desc: 'Alcance o nível 5.', unlock: s => s.player.level >= 5 },
  { id: 'guerreiro',    ico: '⚔️', name: 'Guerreiro',    desc: 'Alcance nível 10 de Força.', unlock: s => attrLv(s, 'forca') >= 10 },
  { id: 'estrategista', ico: '♟️', name: 'Estrategista', desc: 'Alcance a Sequência 7.', unlock: s => currentSeqNum(s.player.level) <= 7 },
  { id: 'observador',   ico: '👁️', name: 'Observador',   desc: 'Alcance nível 10 de Percepção.', unlock: s => attrLv(s, 'percepcao') >= 10 },
  { id: 'mestre',       ico: '🏅', name: 'Mestre',       desc: 'Alcance o nível 50.', unlock: s => s.player.level >= 50 },
  { id: 'lendario',     ico: '🌟', name: 'Lendário',     desc: 'Alcance o nível 70.', unlock: s => s.player.level >= 70 },
  { id: 'invicto',      ico: '♾️', name: 'O Invicto',    desc: 'Alcance a Sequência 0.', unlock: s => currentSeqNum(s.player.level) === 0 },
];

// ---------- HELPERS DE ESTADO ----------
export function attrLv(s, key) {
  const a = s.player.attrs[key];
  return a ? (a.lv != null ? a.lv : a) : 1;
}
export function currentSeqNum(level) {
  if (level <= 10) return 9;
  if (level <= 20) return 8;
  if (level <= 30) return 7;
  if (level <= 40) return 6;
  if (level <= 50) return 5;
  if (level <= 60) return 4;
  if (level <= 70) return 3;
  if (level <= 80) return 2;
  if (level <= 90) return 1;
  return 0;
}
export function maxStreak(s) {
  const days = Object.keys(s.days);
  if (!days.length) return 0;
  const set = new Set(days);
  let best = 0, cur = 0;
  const first = Math.min(...days.map(d => Date.parse(d + 'T00:00:00')));
  const last = Math.max(...days.map(d => Date.parse(d + 'T00:00:00')));
  for (let t = first; t <= last; t += 864e5) {
    const d = new Date(t).toISOString().slice(0, 10);
    if (set.has(d)) { cur++; if (cur > best) best = cur; }
    else cur = 0;
  }
  return best;
}