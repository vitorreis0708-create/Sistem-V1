// ====== CAMINHO DO LOUCO - Sistema de Notificações 🌙 ======
// Banner flutuante estilo Android no topo da tela, com efeito de vidro.
// As notificações são exibidas uma a uma através de uma FILA: nunca há duas
// ao mesmo tempo, e a próxima só aparece 5 segundos depois da anterior ter
// desaparecido completamente.

const PREF_KEY = 'caminhoLouco_notif';
const PENDING_KEY = 'caminhoLouco_notif_pending';
const APP_NAME = 'Caminho do Louco 🌙';
const ICON = '🌙';
const DURATION = 4600; // tempo visível antes de desaparecer sozinha
const EXIT_MS = 300;   // duração da animação de saída
const BETWEEN_MS = 5000; // intervalo pós-desaparecimento antes da próxima

// ---------- Tipos de mensagem ----------
export const NOTIF = {
  missao:      { ico: '⚔️', tone: 'purple', tag: 'NOVA MISSÃO' },
  progresso:   { ico: '✨', tone: 'green',  tag: 'EVOLUÇÃO REGISTRADA' },
  atributo:    { ico: '💠', tone: 'blue',   tag: 'ATRIBUTO AUMENTADO' },
  concluida:   { ico: '🏁', tone: 'gold',   tag: 'MISSÃO CONCLUÍDA' },
  nivel:       { ico: '🆙', tone: 'gold',   tag: 'NÍVEL AUMENTADO' },
  titulo:      { ico: '🏆', tone: 'purple', tag: 'NOVO TÍTULO' },
  lembrete:    { ico: '🔔', tone: 'cyan',   tag: 'MISSÃO PENDENTE' },
  conquista:   { ico: '🏆', tone: 'gold',   tag: 'CONQUISTA' },
  sequencia:   { ico: '🔥', tone: 'purple', tag: 'SEQUÊNCIA' },
  recompensa:  { ico: '🎁', tone: 'blue',   tag: 'RECOMPENSA' },
  moedas:      { ico: '🪙', tone: 'gold',   tag: 'RECOMPENSA' },
};

// ---------- Preferências (localStorage) ----------
function prefs() {
  try { return JSON.parse(localStorage.getItem(PREF_KEY)) || { on: true }; }
  catch { return { on: true }; }
}
function savePrefs(p) {
  try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch {}
}
export function notifEnabled() { return prefs().on; }
export function setNotifEnabled(v) {
  const p = prefs();
  p.on = v;
  savePrefs(p);
  return v;
}

// ---- Permissão p/ notificações reais do sistema (quando app fechado) ----
let permAsked = false;
export function requestSystemPermission() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  if (Notification.permission === 'denied' || permAsked) return false;
  permAsked = true;
  try { Notification.requestPermission(); } catch {}
  return false;
}

// Guarda notificações importantes caso o app esteja fechado, para entregá-las
// quando o jogador voltar (equivalente web de "notificações recebidas").
function stash(n) {
  try {
    const list = JSON.parse(localStorage.getItem(PENDING_KEY)) || [];
    list.push({ type: n.type, title: n.title, text: n.text, at: Date.now() });
    if (list.length > 8) list.shift();
    localStorage.setItem(PENDING_KEY, JSON.stringify(list));
  } catch {}
}
export function takeStashed() {
  try {
    const list = JSON.parse(localStorage.getItem(PENDING_KEY)) || [];
    localStorage.removeItem(PENDING_KEY);
    return list;
  } catch { return []; }
}

// ---------- Fila de banners ----------
let layer = null;
let active = [];
let queue = [];
let busy = false; // true enquanto exibe OU aguarda os 5s seguintes

function ensureLayer() {
  if (layer) return layer;
  layer = document.createElement('div');
  layer.className = 'notif-layer';
  document.body.appendChild(layer);
  return layer;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
}

function timeNow() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function buildNode(n) {
  const meta = NOTIF[n.type] || NOTIF.missao;
  const el = document.createElement('div');
  el.className = `notif-card tone-${meta.tone}`;
  el.setAttribute('role', 'status');
  el.innerHTML = `
    <div class="n-glow"></div>
    <div class="n-app">
      <div class="n-icon">${meta.ico}</div>
      <div class="n-meta">
        <div class="n-appname">${esc(APP_NAME)}</div>
        <div class="n-time">${timeNow()} <span class="n-live">●</span></div>
      </div>
      <span class="n-tag">${esc(meta.tag)}</span>
    </div>
    <div class="n-copy">
      <div class="n-title">${esc(n.title)}</div>
      ${n.text ? `<div class="n-text">${esc(n.text).replace(/\n/g, '<br>')}</div>` : ''}
    </div>
    <div class="n-bar"><i></i></div>`;

  // fechar
  el.addEventListener('click', e => {
    if (e.target.closest('.n-close')) { close(el); return; }
    dismiss(el, true);
  });

  return el;
}

function pump() {
  if (busy || !queue.length) return;
  busy = true;
  const n = queue.shift();
  ensureLayer();
  const el = buildNode(n);
  active = [el];
  layer.appendChild(el);
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('in')));

  // auto-desaparece
  const t = setTimeout(() => close(el), DURATION);
  el._timer = t;

  let gone = false;
  const onGone = () => {
    if (gone) return;
    gone = true;
    setTimeout(() => { busy = false; pump(); }, BETWEEN_MS);
  };
  el._onGone = onGone;
}

function close(el) {
  if (!el || !el.parentNode || el.classList.contains('out')) return;
  el.classList.add('out');
  clearTimeout(el._timer);
  setTimeout(() => {
    if (el.parentNode) el.parentNode.removeChild(el);
    active = active.filter(x => x !== el);
    const cb = el._onGone;
    el._onGone = null;
    if (cb) cb();
  }, EXIT_MS);
}

function dismiss(el, openApp = false) {
  close(el);
  if (openApp) document.dispatchEvent(new CustomEvent('notif-open', { detail: {} }));
}

// Enfileira uma notificação. Tudo passa por aqui e é exibido individualmente.
export function notify(n) {
  // fora do app? entrega via Notifications API real, e guarda como pendente
  if (!notifEnabled()) return;

  if (('Notification' in window) && document.hidden && Notification.permission === 'granted') {
    try {
      new Notification(APP_NAME, {
        body: `${(n.title || '')}${n.text ? ' — ' + n.text : ''}`.slice(0, 140),
        icon: undefined,
        tag: 'caminho-do-louco',
      });
    } catch {}
  } else if (document.hidden) {
    stash(n); // app aberto noutra aba: entrega quando voltar
    return;
  }

  if (document.hidden) return;
  queue.push(n);
  pump();
}

// ---------- Avisa notificações acumuladas ao abrir o app ----------
export function flushPending() {
  const list = takeStashed().slice(-4);
  if (!list.length || !notifEnabled()) return;
  setTimeout(() => {
    if (document.hidden) return;
    list.forEach(n => queue.push(n));
    pump();
  }, 900);
}
