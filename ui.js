// ====== CAMINHO DO LOUCO - Interface ======
import {
  game, ATTRIBUTES, ATTR_ORDER, CLASSES, AVATARS, CLASS_MAP,
  MEASURE, measureLabel, FREQ, CATEGORIES, CAT_MAP,
  ITEMS, RARITIES, ACHIEVEMENTS, TITLES,
  currentSequence, SEQUENCE_BY_LEVEL, maxStreak,
  calcMissionXp,
} from './game.js';
import {
  notify, NOTIF, notifEnabled, setNotifEnabled,
  requestSystemPermission, flushPending,
} from './notifications.js';

const $ = sel => document.querySelector(sel);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));

let currentTab = 'home';
let missionFilter = 'todas';
let collectionSub = 'inventory';
let profileSub = 'stats';

// ---------------- NAVEGAÇÃO ----------------
function setupNav() {
  $('#bottom-nav').addEventListener('click', e => {
    const btn = e.target.closest('.nav-btn');
    if (!btn) return;
    switchTab(btn.dataset.tab);
  });
  const add = document.createElement('button');
  add.className = 'btn-add';
  add.textContent = '＋';
  add.addEventListener('click', () => openMissionModal());
  document.body.appendChild(add);
}

function switchTab(tab) {
  currentTab = tab;
  document.querySelectorAll('#bottom-nav .nav-btn').forEach(b =>
    b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  $(`#tab-${tab}`).classList.add('active');
  renderCurrent();
  $('.app-frame').scrollTop = 0;
}

function renderCurrent() {
  if (currentTab === 'home') renderHome();
  else if (currentTab === 'missions') renderMissions();
  else if (currentTab === 'journey') renderJourney();
  else if (currentTab === 'collection') renderCollection();
  else if (currentTab === 'profile') renderProfile();
  syncAddBtn();
}

// ---------------- HELPERS ----------------
function bar(pct) {
  return `<div class="bar"><div class="bar-fill" style="width:${Math.min(100, Math.max(0, pct))}%"></div></div>`;
}

// ---------------- TOAST / SISTEMA ----------------
const toastEl = $('#toast');
let toastTimer;
function toast(msg, sub, cls = '') {
  toastEl.innerHTML = `${esc(msg)}${sub ? `<span class="t-line2">${esc(sub)}</span>` : ''}`;
  toastEl.className = 'toast show ' + cls;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2400);
}

function overlay(title, sub, cb) {
  const el = document.createElement('div');
  el.className = 'overlay';
  el.innerHTML = `<div class="overlay-card"><div class="o-ico">🌙</div>
    <div class="o-title">${esc(title)}</div>
    <div class="o-sub">${esc(sub)}</div>
    <button class="btn-primary" style="width:auto;padding:12px 28px">Continuar</button></div>`;
  el.addEventListener('click', () => { el.remove(); if (cb) cb(); });
  el.querySelector('button').addEventListener('click', () => { el.remove(); if (cb) cb(); });
  document.body.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  return el;
}

function dispatchEvents(events) {
  if (!events) return;

  // Ordem da fila de notificações (uma por vez, 5s entre elas):
  // 1. Missão concluída  2. Nível  3. Título  4. Moedas  5. Outros
  const order = [];

  const xpE = events.find(e => e.type === 'xp');
  if (xpE) {
    toast(`+${xpE.amount} XP`, 'MISSÃO CONCLUÍDA');
    order.push({ type: 'concluida', title: xpE.name || 'Missão concluída', text: `+${xpE.amount} XP` });
  }

  const lvE = events.find(e => e.type === 'level');
  if (lvE) {
    order.push({ type: 'nivel', title: 'NÍVEL AUMENTADO!', text: `Você alcançou o nível ${lvE.level}!` });
  }

  const ttE = events.find(e => e.type === 'titulo');
  if (ttE) {
    order.push({ type: 'titulo', title: 'NOVO TÍTULO!', text: `Você desbloqueou:\n"${ttE.name}"` });
  }

  const coinsTotal = events.reduce((s, e) => e.type === 'coins' ? s + e.amount : s, 0);
  if (coinsTotal > 0) {
    order.push({ type: 'moedas', title: 'RECOMPENSA!', text: `Você recebeu ${coinsTotal} moedas.` });
  }

  // outros eventos, na ordem natural
  for (const ev of events) {
    if (ev.type === 'xp' || ev.type === 'level' || ev.type === 'titulo' || ev.type === 'coins') continue;
    if (ev.type === 'attr') {
      const a = ATTRIBUTES[ev.attr];
      toast(`+${ev.amount} ${a.name}`, `ATRIBUTO · Nv.${ev.newLv}`, 'gold');
      order.push({ type: 'atributo', title: `${a.name} chegou ao Nv.${ev.newLv}`, text: `+${ev.amount} ${a.name} ganho.` });
    }
    else if (ev.type === 'sequence') {
      order.push({ type: 'sequencia', title: `Sequência ${ev.num} — ${ev.name || 'desbloqueada'}`, text: 'Uma nova etapa do caminho se abriu.' });
    }
    else if (ev.type === 'achievement') {
      toast(`+${ev.ico} CONQUISTA`, ev.name, 'gold');
      order.push({ type: 'conquista', title: `Conquista: ${ev.name}`, text: ev.coins ? `+${ev.coins} 🪙` : 'Nova conquista desbloqueada!' });
    }
    else if (ev.type === 'item') {
      toast(`+${ev.ico} ITEM`, ev.name, 'gold');
      order.push({ type: 'recompensa', title: `Novo item: ${ev.name}`, text: 'Adicionado ao seu inventário.' });
    }
  }

  for (const n of order) notify(n);

  const lv = [...events].reverse().find(e => e.type === 'level');
  if (lv) {
    const multi = events.filter(e => e.type === 'level').length;
    setTimeout(() => {
      overlay('NÍVEL AUMENTOU', `Você alcançou o nível ${lv.level}${multi > 1 ? `\n${multi} níveis de uma vez!` : ''}${lv.coins ? `\n+${lv.coins} 🪙` : ''}`, renderCurrent);
    }, 300);
  }
  const seq = events.find(e => e.type === 'sequence');
  if (seq) {
    setTimeout(() => {
      overlay('NOVA SEQUÊNCIA', `Sequência ${seq.num}\n${seq.name || ''}`, renderCurrent);
    }, 900);
  }
}

// ---------------- NOTIFICAÇÕES ----------------
function setupNotifToggle() {
  if ($('.btn-notif')) return;
  const btn = document.createElement('button');
  btn.className = 'btn-notif';
  btn.setAttribute('aria-label', 'Notificações');
  btn.innerHTML = `<span>🔔</span><span class="bell-dot"></span>`;
  btn.addEventListener('click', () => {
    const on = !notifEnabled();
    setNotifEnabled(on);
    btn.classList.toggle('on', on);
    btn.classList.toggle('off', !on);
    btn.querySelector('.bell-dot').style.display = on ? 'block' : 'none';
    if (on) requestSystemPermission();
    toast(on ? 'NOTIFICAÇÕES ATIVAS' : 'NOTIFICAÇÕES DESATIVADAS', '', 'gold');
  });
  const on = notifEnabled();
  btn.classList.toggle('on', on);
  btn.classList.toggle('off', !on);
  btn.querySelector('.bell-dot').style.display = on ? 'block' : 'none';
  document.body.appendChild(btn);
}

function syncNotifUI(on) {
  const bell = $('.btn-notif');
  if (bell) {
    bell.classList.toggle('on', on);
    bell.classList.toggle('off', !on);
    const dot = bell.querySelector('.bell-dot');
    if (dot) dot.style.display = on ? 'block' : 'none';
  }
  const tg = $('#sett-notif');
  if (tg) tg.classList.toggle('on', on);
}

// ---------------- ONBOARDING ----------------
let selCls = null, selAvatar = AVATARS[0];

function goToOnboarding() {
  selCls = null;
  selAvatar = AVATARS[0];
  const name = $('#ob-name');
  if (name) name.value = '';
  $('#ob-classes').querySelectorAll('.class-item').forEach(x => x.classList.remove('selected'));
  $('#ob-avatars').querySelectorAll('.avatar-cell').forEach((x, i) => x.classList.toggle('selected', i === 0));
  $('#screen-app').classList.remove('active');
  $('#screen-onboarding').classList.add('active');
}

function setupOnboarding() {
  selCls = null; selAvatar = AVATARS[0];

  const cg = $('#ob-classes');
  cg.innerHTML = CLASSES.map(c => `
    <div class="class-item" data-cls="${esc(c.name)}">
      <span class="ci-ico">${c.ico}</span><span class="ci-name">${esc(c.name)}</span>
    </div>`).join('');
  cg.querySelectorAll('.class-item').forEach(el => {
    el.addEventListener('click', () => {
      cg.querySelectorAll('.class-item').forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
      selCls = el.dataset.cls;
    });
  });

  const av = $('#ob-avatars');
  av.innerHTML = AVATARS.map((a, i) => `<div class="avatar-cell ${i === 0 ? 'selected' : ''}" data-av="${a}">${a}</div>`).join('');
  av.querySelectorAll('.avatar-cell').forEach(el => {
    el.addEventListener('click', () => {
      av.querySelectorAll('.avatar-cell').forEach(x => x.classList.remove('selected'));
      el.classList.add('selected');
      selAvatar = el.dataset.av;
    });
  });

  $('#ob-start').addEventListener('click', e => {
    e.preventDefault();
    const name = $('#ob-name').value.trim();
    if (!name) { toast('Adicione seu nome', ''); return; }
    if (!selCls) { toast('Escolha sua classe', ''); return; }
    game.createPlayer(name, selCls, selAvatar);
    $('#screen-onboarding').classList.remove('active');
    $('#screen-app').classList.add('active');
    setupNav();
    switchTab('home');
    setupNotifToggle();
    toast('NOVA JORNADA INICIADA', 'Seja bem-vindo, ' + name);
  });
}

// ---------------- HOME ----------------
function currentStreak() {
  const s = game.state;
  let streak = 0;
  let d = new Date();
  if (!s.days[game.dayKey(d)]) d.setDate(d.getDate() - 1);
  while (s.days[game.dayKey(d)]) { streak++; d.setDate(d.getDate() - 1); }
  return streak;
}

function renderHome() {
  const p = game.state.player;
  const diff = game.playerXpToNext();
  const cur = game.playerXpInLevel();
  const pct = game.playerXpPct();
  const seq = currentSequence(p);
  const pending = game.pendingMissions();
  const streak = currentStreak();

  const todayList = pending.length ? pending.map(m => {
    const xp = game.missionXp(m);
    const mlabel = m.measure ? measureLabel(m.measure) : '';
    return `
      <div class="today-item">
        <button class="today-check" data-complete="${m.id}" aria-label="Concluir">☐</button>
        <div class="today-info">
          <div class="today-name">${esc(m.name)}</div>
          <div class="today-reward">➕ ${xp} XP${mlabel ? ' · ' + esc(mlabel) : ''}</div>
        </div>
        <span class="today-attr">${ATTRIBUTES[m.attr].ico}</span>
      </div>`;
  }).join('') :
    `<div class="empty"><span class="e-ico">🗡️</span><p>Nenhuma missão pendente.<br/>Crie sua primeiro desafio!</p></div>`;

  const attrs = ATTR_ORDER.map(k => {
    const a = ATTRIBUTES[k];
    const lv = game.attrLv(k), ap = game.attrPct(k);
    return `
      <div class="path-attr">
        <span class="pa-ico">${a.ico}</span>
        <div class="pa-main">
          <div class="pa-top"><span class="pa-name">${a.name}</span><span class="pa-num">Lv.${lv}</span></div>
          ${bar(ap)}
          <div class="xp-numbers" style="font-size:10px;margin-top:3px">${ap}% p/ próximo nível</div>
        </div>
      </div>`;
  }).join('');

  const chainHtml = pathChain(seq);

  $('#tab-home').innerHTML = `
    <div class="card glow">
      <div class="hero">
        <div class="hero-avatar">${p.avatar}</div>
        <div class="hero-info">
          <div class="hero-name">${esc(p.name)}</div>
          <span class="hero-class">${esc(p.cls)}</span>
          <div class="hero-title">${esc(game.title())}</div>
        </div>
      </div>
      <div class="hero-coins"><span>🪙</span>${p.coins}</div>
      <div class="level-row">
        <span class="level-tag">NÍVEL ${p.level}</span>
        <span class="lvl-num">${p.level}</span>
        <span class="level-tag">SEQ ${SEQUENCE_BY_LEVEL(p.level)}</span>
      </div>
      ${bar(pct)}
      <div class="xp-numbers" style="margin-top:6px;display:flex;justify-content:space-between;align-items:center">
        <span>${cur} / ${diff} XP</span>
        <span class="xp-pct">${pct}%</span>
      </div>
      <div class="hero-meta">
        <span>🔥 ${streak} ${streak === 1 ? 'dia' : 'dias'} seguidos</span>
        <span class="r-num" id="reset-timer">--:--</span>
      </div>
    </div>

    <div class="section-label"><span class="sl-ico">⚔️</span>Hoje</div>
    <div class="today-list">${todayList}</div>

    <div class="section-label"><span class="sl-ico">🧬</span>Atributos e Caminho</div>
    <div class="card">
      <div class="path-attrs">${attrs}</div>
    </div>
    <div class="card glow">
      <div class="section-label" style="margin:0 0 10px"><span class="sl-ico">🛤️</span>Caminho das Sequências</div>
      ${chainHtml}
    </div>
  `;

  $('#tab-home').querySelectorAll('[data-complete]').forEach(b =>
    b.addEventListener('click', () => {
      const events = game.completeMission(b.dataset.complete);
      dispatchEvents(events);
      renderHome();
    }));
  updateResetTimer();
}

function pathChain(seq) {
  const active = seq ? seq.num : SEQUENCE_BY_LEVEL(game.state.player.level);
  const cls = game.state.player.cls;
  const list = [9,8,7,6,5,4,3,2,1,0];
  return `<div class="chain">
    ${list.map(n => {
      const state = n === active ? 'cur' : (n > active ? 'done' : 'locked');
      const def = cls ? (CLASS_MAP[cls] && CLASS_MAP[cls].sequences[n]) : null;
      return `<div class="chain-step ${state}" title="${def ? def.name : ''}"><span class="cs-num">${n}</span></div>`;
    }).join('')}
  </div>`;
}

// ---------------- MISSÕES ----------------
function missionCard(m) {
  const cat = CAT_MAP[m.category];
  const xp = game.missionXp(m);
  const mlabel = m.measure ? measureLabel(m.measure) : '';
  const attrXp = game.missionAttrXp(m);
  return `
    <div class="mission-card ${m.done ? 'm-done' : ''}">
      <div class="mission-top">
        <div class="m-name">${esc(m.name)}</div>
        ${mlabel ? `<span class="m-tag gold">${esc(mlabel)}</span>` : ''}
      </div>
      ${m.desc ? `<div class="quest-desc" style="margin-top:4px">${esc(m.desc)}</div>` : ''}
      <div class="m-tags">
        <span class="m-tag">${isDone(m) ? '✓ Concluída' : (FREQ[m.frequency] ? FREQ[m.frequency].label : '')}</span>
        <span class="m-tag ${cat ? 'blue' : ''}">${cat ? cat.ico + ' ' + cat.label : '✨ Personalizada'}</span>
        <span class="m-tag">${ATTRIBUTES[m.attr].ico} ${ATTRIBUTES[m.attr].name}</span>
      </div>
      <div class="xp-numbers" style="font-size:12px;margin-top:10px">➕ ${xp} XP · ${ATTRIBUTES[m.attr].ico} +${attrXp} ${ATTRIBUTES[m.attr].name}</div>
      <div class="m-row">
        <button class="m-btn primary" data-complete="${m.id}" ${m.done ? 'disabled' : ''}>${m.done ? 'CONCLUÍDA' : 'CONCLUIR'}</button>
        <button class="m-btn" data-edit="${m.id}">EDITAR</button>
        <button class="m-btn" data-del="${m.id}">EXCLUIR</button>
      </div>
    </div>`;
}
function isDone(m) { return m.done; }

function renderMissions() {
  const s = game.state;
  const typeFilters = [['todas', 'Todos'], ['diaria', '☀️ Diárias'], ['semanal', '📆 Semanais'], ['especial', '✨ Especiais'], ['lendaria', '🟡 Lendárias']];
  let list = s.missions;
  if (missionFilter !== 'todas') list = list.filter(m => m.frequency === missionFilter);

  $('#tab-missions').innerHTML = `
    <div class="view-title"><span class="v-ico">⚔️</span>Missões</div>
    <div class="filters" id="filters">
      ${typeFilters.map(f => `<button class="filter-btn ${missionFilter === f[0] ? 'active' : ''}" data-f="${f[0]}">${f[1]}</button>`).join('')}
    </div>
    ${list.length ? list.map(missionCard).join('') :
      `<div class="empty"><span class="e-ico">🛡️</span><p>Nenhuma missão aqui.<br/>Toque em + para criar.</p></div>`}
  `;

  $('#filters').addEventListener('click', e => {
    const b = e.target.closest('.filter-btn');
    if (!b) return;
    missionFilter = b.dataset.f;
    renderMissions();
  });

  $('#tab-missions').querySelectorAll('[data-complete]').forEach(b =>
    b.addEventListener('click', () => {
      const events = game.completeMission(b.dataset.complete);
      dispatchEvents(events);
      renderMissions();
    }));
  $('#tab-missions').querySelectorAll('[data-edit]').forEach(b =>
    b.addEventListener('click', () => openMissionModal(game.state.missions.find(m => m.id === b.dataset.edit))));
  $('#tab-missions').querySelectorAll('[data-del]').forEach(b =>
    b.addEventListener('click', () => {
      game.removeMission(b.dataset.del);
      toast('MISSÃO EXCLUÍDA', '', 'gold');
      renderMissions();
    }));
}

function syncAddBtn() {
  const add = $('.btn-add');
  if (add) add.style.display = currentTab === 'missions' ? 'grid' : 'none';
}

function openMissionModal(existing) {
  const e = existing || {};
  const mtype = e.measure ? e.measure.type : 'quantidade';
  const munit = e.measure ? e.measure.unit : 'repeticoes';
  const mval = e.measure ? e.measure.value : '';

  const fSel = Object.values(FREQ).map(f =>
    `<option value="${f.key}" ${e.frequency === f.key ? 'selected' : ''}>${f.label}</option>`).join('');
  const cSel = CATEGORIES.map(c =>
    `<option value="${c.key}" ${e.category === c.key ? 'selected' : ''}>${c.ico} ${c.label}</option>`).join('');
  const aSel = ATTR_ORDER.map(k =>
    `<option value="${k}" ${e.attr === k ? 'selected' : ''}>${ATTRIBUTES[k].ico} ${ATTRIBUTES[k].name}</option>`).join('');

  const typeOpts = Object.keys(MEASURE).map(t =>
    `<option value="${t}" ${mtype === t ? 'selected' : ''}>${MEASURE[t].label}</option>`).join('');
  const unitOptsFor = type => Object.entries(MEASURE[type].units)
    .map(([k, u]) => `<option value="${k}" ${munit === k ? 'selected' : ''}>${u.sym} ${u.label}</option>`).join('');

  const modal = $('#modal');
  modal.innerHTML = `
    <h2>${e.id ? 'EDITAR MISSÃO' : 'NOVA MISSÃO'}</h2>
    <form id="mission-form">
      <div class="field"><label>Nome</label><input id="mf-name" maxlength="40" value="${esc(e.name || '')}" placeholder="Ex: Treino de braço" required /></div>
      <div class="field"><label>Descrição</label><textarea id="mf-desc" placeholder="Detalhe o desafio real...">${esc(e.desc || '')}</textarea></div>

      <div class="modal-row">
        <div class="field"><label>Frequência</label><div class="select-wrap"><select class="select" id="mf-freq">${fSel}</select></div></div>
        <div class="field"><label>Atributo</label><div class="select-wrap"><select class="select" id="mf-attr">${aSel}</select></div></div>
      </div>
      <div class="field"><label>Categoria</label><div class="select-wrap"><select class="select" id="mf-cat">${cSel}</select></div></div>

      <div class="field">
        <label>Medida <span style="color:var(--muted);text-transform:none;letter-spacing:0">(define o XP)</span></label>
        <div class="modal-row">
          <div class="field" style="margin-bottom:0"><div class="select-wrap"><select class="select" id="mf-mtype">${typeOpts}</select></div></div>
          <div class="field" style="margin-bottom:0"><input id="mf-mval" type="number" min="1" max="999999" value="${mval}" placeholder="Qtde" style="text-align:center" /></div>
          <div class="field" style="margin-bottom:0"><div class="select-wrap"><select class="select" id="mf-munit">${unitOptsFor(mtype)}</select></div></div>
        </div>
        <div class="diff-preview" id="mf-preview"></div>
      </div>

      <div class="modal-actions">
        ${e.id ? `<button type="button" class="m-btn btn-delete" id="mf-del">🗑</button>` : ''}
        <button type="submit" class="m-btn primary">${e.id ? 'SALVAR' : 'CRIAR'}</button>
      </div>
    </form>`;

  const mType = $('#mf-mtype'), mVal = $('#mf-mval'), mUnit = $('#mf-munit');
  const preview = $('#mf-preview');

  const refreshUnits = () => {
    const t = mType.value;
    mUnit.innerHTML = Object.entries(MEASURE[t].units)
      .map(([k, u]) => `<option value="${k}" ${mUnit.dataset.keep === k ? 'selected' : ''}>${u.sym} ${u.label}</option>`).join('');
    refreshPreview();
  };
  const refreshPreview = () => {
    const attr = ATTRIBUTES[$('#mf-attr').value];
    const val = mVal.value;
    const measure = (val && +val > 0) ? { type: mType.value, value: +val, unit: mUnit.value } : null;
    const xp = measure ? calcMissionXp(measure) : 0;
    const m = measure ? measureLabel(measure) : '';
    preview.innerHTML = `${m ? esc(m) + '<br>' : ''}➕ ${xp} XP · ${attr.ico} +${Math.round(xp * 0.05)} ${attr.name}${!measure ? '<br><span class="diff-preview-hint">Adicione a quantidade ou o tempo para calcular o XP.</span>' : ''}`;
  };

  mType.addEventListener('change', refreshUnits);
  mUnit.addEventListener('change', refreshPreview);
  mVal.addEventListener('input', refreshPreview);
  $('#mf-attr').addEventListener('change', refreshPreview);
  $('#mf-cat').addEventListener('change', () => {
    const cat = CAT_MAP[$('#mf-cat').value];
    if (cat && cat.attr) $('#mf-attr').value = cat.attr;
    refreshPreview();
  });
  refreshPreview();

  const scrim = $('#modal-scrim');
  scrim.classList.remove('hidden');
  modal.classList.remove('hidden');
  scrim.addEventListener('click', closeModal, { once: true });

  $('#mission-form').addEventListener('submit', ev => {
    ev.preventDefault();
    const name = $('#mf-name').value.trim();
    if (!name) { toast('Dê um nome à missão', ''); return; }
    const value = $('#mf-mval').value && +$('#mf-mval').value > 0 ? +$('#mf-mval').value : null;
    if (!value) { toast('Defina a quantidade ou o tempo', ''); return; }
    const data = {
      name,
      desc: $('#mf-desc').value.trim(),
      category: $('#mf-cat').value,
      frequency: $('#mf-freq').value,
      attr: $('#mf-attr').value,
      measure: { type: mType.value, value, unit: mUnit.value },
    };
    if (e.id) { game.updateMission(e.id, data); toast('MISSÃO ATUALIZADA'); }
    else {
      game.addMission(data);
      toast('NOVA MISSÃO RECEBIDA');
      notify({ type: 'missao', title: `Nova missão: ${data.name}`, text: 'Seu próximo desafio aguarda.' });
    }
    closeModal();
    renderMissions();
  });
  const del = $('#mf-del');
  if (del) del.addEventListener('click', () => {
    game.removeMission(e.id);
    closeModal();
    toast('MISSÃO EXCLUÍDA', '', 'gold');
    renderMissions();
  });

  setTimeout(() => $('#mf-name').focus(), 50);
}

// ---------------- JORNADA (Atributos + Caminho + Títulos) ----------------
function renderJourney() {
  const p = game.state.player;
  const seq = currentSequence(p);

  const attrs = ATTR_ORDER.map(k => {
    const a = ATTRIBUTES[k];
    const lv = game.attrLv(k), cur = game.attrXpInLevel(k), need = game.attrXpNeeded(k), ap = game.attrPct(k);
    return `
      <div class="attr-card">
        <div class="attr-ico">${a.ico}</div>
        <div class="attr-info">
          <div class="attr-name">${a.name}</div>
          ${bar(ap)}
          <div class="xp-numbers" style="font-size:10px;margin-top:4px">${cur} / ${need} XP · ${ap}%</div>
        </div>
        <div class="attr-lv">Lv.${lv}</div>
      </div>`;
  }).join('');

  const tree = pathTree(seq);

  const titles = game.unlockedTitles();
  const titleList = TITLES.map(t => {
    const unlocked = titles.some(x => x.id === t.id);
    const selected = p.title === t.id;
    return `
      <div class="title-item ${unlocked ? 'unlocked' : 'locked'} ${selected ? 'selected' : ''}" data-title="${t.id}" ${unlocked ? '' : 'disabled'}>
        <span class="ti-ico">${t.ico}</span>
        <div class="ti-info">
          <div class="ti-name">${t.name}</div>
          <div class="ti-desc">${esc(t.desc)}</div>
        </div>
        ${selected ? '<span class="ti-badge">EQUIPADO</span>' : (unlocked ? '<span class="ti-badge">✓</span>' : '<span class="ti-badge">🔒</span>')}
      </div>`;
  }).join('');

  $('#tab-journey').innerHTML = `
    <div class="view-title"><span class="v-ico">💠</span>Atributos</div>
    ${attrs}

    <div class="view-title" style="margin-top:26px"><span class="v-ico">🛤️</span>Caminho das Sequências</div>
    <div class="card glow">
      ${seq ? `
        <div class="seq-head">
          <span class="seq-ico">${seq.def.ico}</span>
          <div class="seq-headinfo">
            <div class="seq-tag">${seq.cls.ico} ${seq.cls.name}</div>
            <div class="seq-name">${esc(seq.def.name)}</div>
          </div>
        </div>
        <p class="seq-desc">${esc(seq.def.desc)}</p>
        <div class="seq-block">
          <div class="seq-block-title">🎯 Objetivos</div>
          ${seq.def.objectives.map(o => `<div class="seq-line"><span>✦</span>${esc(o)}</div>`).join('')}
        </div>
        <div class="seq-block">
          <div class="seq-block-title">⚔️ Missões</div>
          ${seq.def.missions.map(o => `<div class="seq-line"><span>▸</span>${esc(o)}</div>`).join('')}
        </div>
        <div class="seq-block">
          <div class="seq-block-title">💠 Características</div>
          ${seq.def.traits.map(o => `<div class="seq-line"><span>◆</span>${esc(o)}</div>`).join('')}
        </div>
        ${seq.def.reward ? `<div class="seq-reward"><span>🎁</span> Recompensa: ${esc(seq.def.reward)}</div>` : ''}` :
        ''}
      ${tree}
    </div>

    <div class="view-title" style="margin-top:26px"><span class="v-ico">🏅</span>Títulos</div>
    <div class="title-list">${titleList}</div>
  `;

  $('#tab-journey').querySelectorAll('[data-title]').forEach(el => {
    if (el.hasAttribute('disabled')) return;
    el.addEventListener('click', () => {
      const t = TITLES.find(x => x.id === el.dataset.title);
      game.state.player.title = el.dataset.title;
      game.save();
      renderJourney();
      toast('TÍTULO EQUIPADO', t ? t.name : '', 'gold');
    });
  });
}

function pathTree(seq) {
  const active = seq ? seq.num : SEQUENCE_BY_LEVEL(game.state.player.level);
  const cls = game.state.player.cls;
  const defList = cls && CLASS_MAP[cls] ? CLASS_MAP[cls].sequences : null;
  let html = '<div class="path-tree">';
  for (let n = 9; n >= 0; n--) {
    const state = n === active ? 'cur' : (n > active ? 'done' : 'locked');
    const name = defList && defList[n] ? defList[n].name : '';
    html += `
      <div class="pt-row ${state}">
        <div class="pt-node"><span class="pt-num">${n}</span></div>
        <div class="pt-name">${state === 'done' ? '✓ ' : ''}${esc(name)}</div>
        <div class="pt-state">${state === 'done' ? 'Concluída' : state === 'cur' ? 'Atual' : 'Bloqueada'}</div>
      </div>`;
    if (n > 0) { html += state === 'cur' ? '<div class="pt-line cur"></div>' : '<div class="pt-line"></div>'; }
  }
  html += '</div>';
  return html;
}

// ---------------- COLEÇÃO (Inventário + Conquistas) ----------------
function renderCollection() {
  const tabs = `
    <div class="subnav">
      <button class="sub-btn ${collectionSub === 'inventory' ? 'active' : ''}" data-sub="inventory">🎒 Inventário</button>
      <button class="sub-btn ${collectionSub === 'achievements' ? 'active' : ''}" data-sub="achievements">🏆 Conquistas</button>
    </div>`;
  $('#tab-collection').innerHTML = tabs;

  $('#tab-collection').querySelectorAll('[data-sub]').forEach(b =>
    b.addEventListener('click', () => { collectionSub = b.dataset.sub; renderCollection(); }));

  const body = document.createElement('div');
  body.id = 'sub-body';
  $('#tab-collection').appendChild(body);
  if (collectionSub === 'inventory') renderInventory(body);
  else renderAchievements(body);
}

function renderInventory(body) {
  const p = game.state.player;
  const owned = Object.entries(p.items);
  const order = { comum:0, incomum:1, raro:2, epico:3, lendario:4, mitico:5 };
  const sorted = owned.sort((a, b) => {
    const ra = ITEMS[a[0]] ? order[ITEMS[a[0]].rarity] : 0;
    const rb = ITEMS[b[0]] ? order[ITEMS[b[0]].rarity] : 0;
    return rb - ra;
  });
  const total = owned.reduce((s, [, q]) => s + q, 0);

  const groups = {};
  for (const [id, qty] of sorted) {
    const item = ITEMS[id];
    const rkey = item ? item.rarity : 'comum';
    (groups[rkey] = groups[rkey] || []).push({ id, qty, item });
  }

  let html = `<div class="collection-total">${total} ${total === 1 ? 'item' : 'itens'}</div>`;
  if (!owned.length) {
    html += `<div class="empty"><span class="e-ico">🎒</span><p>Seu inventário está vazio.<br/>Complete missões e suba de nível<br/>para ganhar itens.</p></div>`;
  }
  for (const rkey of Object.keys(order).sort((a, b) => order[a] - order[b])) {
    const list = groups[rkey];
    if (!list) continue;
    const r = RARITIES[rkey];
    html += `<div class="section-label"><span class="sl-ico">${r.ico}</span>${r.label}</div>`;
    html += list.map(({ id, qty, item }) => {
      const name = item ? item.name : id;
      const desc = item ? item.desc : 'Item do caminho';
      const effect = item && item.effect
        ? `+${item.effect.pct}% XP em missões de ${item.effect.attr ? ATTRIBUTES[item.effect.attr].name : 'todas'}`
        : null;
      return `
        <div class="item-card r-${rkey}">
          <span class="item-ico rarity-${rkey}">${item ? item.ico : '🎒'}</span>
          <div class="item-info">
            <div class="item-name">${esc(name)} <span class="item-qty">×${qty}</span></div>
            <div class="item-desc">${esc(desc)}</div>
            ${effect ? `<div class="item-effect">${esc(effect)}</div>` : ''}
          </div>
        </div>`;
    }).join('');
  }
  body.innerHTML = html;
}

function renderAchievements(body) {
  const p = game.state.player;
  const unlocked = Object.keys(p.achievements);
  const html = ACHIEVEMENTS.map(a => {
    const isOn = !!p.achievements[a.id];
    const date = p.achievements[a.id] ? new Date(p.achievements[a.id]).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : null;
    return `
      <div class="ach-item ${isOn ? 'unlocked' : 'locked'}" data-ach="${a.id}">
        <span class="ach-ico ${isOn ? 'on' : ''}">${isOn ? a.ico : '🔒'}</span>
        <div class="ach-info">
          <div class="ach-name">${a.name}</div>
          <div class="ach-desc">${esc(a.desc)}</div>
          ${isOn ? `<div class="ach-date">${date}</div>` : ''}
        </div>
        ${isOn ? `<span class="ach-badge">+${a.coins} 🪙</span>` : `<span class="ach-prog">${a.coins ? '🎁 +' + a.coins + ' 🪙' : ''}</span>`}
      </div>`;
  }).join('');
  body.innerHTML = `
    <div class="collection-total">${unlocked.length} / ${ACHIEVEMENTS.length} desbloqueadas</div>
    ${html}
  `;
}

// ---------------- PERFIL (Estatísticas + Histórico + Configurações) ----------------
function renderProfile() {
  const tabs = `
    <div class="subnav">
      <button class="sub-btn ${profileSub === 'stats' ? 'active' : ''}" data-sub="stats">📊 Estatísticas</button>
      <button class="sub-btn ${profileSub === 'history' ? 'active' : ''}" data-sub="history">📜 Histórico</button>
      <button class="sub-btn ${profileSub === 'settings' ? 'active' : ''}" data-sub="settings">⚙️ Config.</button>
    </div>`;
  $('#tab-profile').innerHTML = tabs;

  $('#tab-profile').querySelectorAll('[data-sub]').forEach(b =>
    b.addEventListener('click', () => { profileSub = b.dataset.sub; renderProfile(); }));

  const body = document.createElement('div');
  body.id = 'sub-body2';
  $('#tab-profile').appendChild(body);
  if (profileSub === 'stats') renderStats(body);
  else if (profileSub === 'history') renderHistory(body);
  else renderSettings(body);
}

function periodFilter(period) {
  const now = Date.now();
  const ms = period === 'week' ? 7 * 864e5 : period === 'month' ? 30 * 864e5 : Infinity;
  return game.state.history.filter(h => now - h.date < ms);
}

function renderStats(body) {
  const p = game.state.player;
  const s = game.state;
  const pending = game.pendingMissions().length;
  const coinsTotal = p.coinTotal;
  const itemsN = Object.values(p.items).reduce((a, b) => a + b, 0);
  const achN = Object.keys(p.achievements).length;
  const topAttr = ATTR_ORDER.map(k => ({ k, lv: game.attrLv(k) })).sort((a, b) => b.lv - a.lv)[0];

  const summary = `
    <div class="stat-grid">
      <div class="stat-box"><div class="sb-num">${p.level}</div><div class="sb-label">Nível</div></div>
      <div class="stat-box"><div class="sb-num">${p.missionsDone}</div><div class="sb-label">Missões</div></div>
      <div class="stat-box"><div class="sb-num">${pending}</div><div class="sb-label">Pendentes</div></div>
      <div class="stat-box"><div class="sb-num">${itemsN}</div><div class="sb-label">Itens</div></div>
    </div>
    <div class="stat-grid">
      <div class="stat-box"><div class="sb-num">${coinsTotal}</div><div class="sb-label">🪙 Moedas</div></div>
      <div class="stat-box"><div class="sb-num">${achN}</div><div class="sb-label">🏆 Conquistas</div></div>
      <div class="stat-box"><div class="sb-num">${Object.keys(s.days).length}</div><div class="sb-label">Dias ativos</div></div>
      <div class="stat-box"><div class="sb-num">${maxStreak(s)}</div><div class="sb-label">Maior sequência</div></div>
    </div>
    ${topAttr ? `<div class="stat-topattr">🎯 Atributo mais desenvolvido: <b>${ATTRIBUTES[topAttr.k].ico} ${ATTRIBUTES[topAttr.k].name}</b> (Nv.${topAttr.lv})</div>` : ''}`;

  const periodTabs = `
    <div class="filters" id="stat-period">
      <button class="filter-btn ${period === 'week' ? 'active' : ''}" data-period="week">Semana</button>
      <button class="filter-btn ${period === 'month' ? 'active' : ''}" data-period="month">Mês</button>
      <button class="filter-btn ${period === 'total' ? 'active' : ''}" data-period="total">Total</button>
    </div>`;

  body.innerHTML = summary + periodTabs + `<div id="stat-body"></div>`;
  $('#tab-profile').querySelectorAll('[data-period]').forEach(b =>
    b.addEventListener('click', () => { period = b.dataset.period; renderStats(body); }));
  renderStatBody(body, period || 'week');
}

function renderStatBody(body, period) {
  const hist = periodFilter(period);
  const xpTotal = hist.reduce((a, h) => a + (h.xp || 0), 0);
  const coinTotal = hist.reduce((a, h) => a + (h.coins || 0), 0);
  const done = hist.length;

  // evolução dos atributos
  const attrGains = {};
  for (const h of hist) for (const k in (h.attrs||{})) attrGains[k] = (attrGains[k] || 0) + (h.attrs[k] || 0);
  const attrHtml = ATTR_ORDER.map(k => {
    const g = attrGains[k] || 0;
    const max = Math.max(1, ...ATTR_ORDER.map(x => attrGains[x] || 0));
    return `
      <div class="stat-attr">
        <span class="sa-ico">${ATTRIBUTES[k].ico}</span>
        <div class="sa-main">
          <div class="sa-top"><span>${ATTRIBUTES[k].name}</span><span>+${g} XP</span></div>
          ${bar((g / max) * 100)}
        </div>
      </div>`;
  }).join('');

  // XP por categoria
  const catXp = {};
  for (const h of hist) if (h.cat) catXp[h.cat] = (catXp[h.cat] || 0) + (h.xp || 0);
  const catHtml = Object.entries(catXp).sort((a, b) => b[1] - a[1]).map(([c, v]) => {
    const cat = CAT_MAP[c];
    const max = Math.max(1, ...Object.values(catXp));
    return `
      <div class="stat-attr">
        <span class="sa-ico">${cat ? cat.ico : '✨'}</span>
        <div class="sa-main">
          <div class="sa-top"><span>${cat ? cat.label : 'Personalizada'}</span><span>${v} XP</span></div>
          ${bar((v / max) * 100)}
        </div>
      </div>`;
  }).join('');

  $('#stat-body').innerHTML = `
    <div class="stat-grid">
      <div class="stat-box"><div class="sb-num">${xpTotal}</div><div class="sb-label">XP</div></div>
      <div class="stat-box"><div class="sb-num">${done}</div><div class="sb-label">Missões</div></div>
      <div class="stat-box"><div class="sb-num">${coinTotal}</div><div class="sb-label">🪙 Moedas</div></div>
    </div>
    <div class="section-label"><span class="sl-ico">📈</span>Evolução dos atributos</div>
    <div class="card">${attrHtml || '<div class="empty"><p>Conclua missões para evoluir.</p></div>'}</div>
    <div class="section-label"><span class="sl-ico">🗂️</span>XP por categoria</div>
    <div class="card">${catHtml || '<div class="empty"><p>Sem dados ainda.</p></div>'}</div>
  `;
}

// precisa ser global para o data-period persistir
let period = 'week';

function renderHistory(body) {
  const s = game.state;
  const hist = [...s.history].reverse();
  const today = game.dayKey();
  const last7 = [];
  for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); last7.push(game.dayKey(d)); }

  body.innerHTML = `
    <div class="section-label"><span class="sl-ico">🔥</span>Sequência de Dias</div>
    <div class="card">
      <div class="streak-row">
        ${last7.map(d => `<div class="streak-dot ${s.days[d] ? 'on' : ''}" title="${d}"></div>`).join('')}
      </div>
      <div class="xp-numbers" style="margin-top:8px">${last7.filter(d => s.days[d]).length} dos últimos 7 dias ativos</div>
    </div>
    <div class="section-label"><span class="sl-ico">📜</span>Registro de Evolução</div>
    ${hist.length ? hist.map(h => {
      const k = Object.keys(h.attrs || {})[0];
      const attrStr = k && ATTRIBUTES[k] ? `+${h.attrs[k]} ${ATTRIBUTES[k].name}` : '';
      return `
      <div class="hist-item">
        <div class="h-ico">⚔️</div>
        <div class="h-info">
          <div class="h-name">${esc(h.name)}</div>
          <div class="h-meta">${new Date(h.date).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })} · ${attrStr}${h.coins ? ' · 🪙 +' + h.coins : ''}</div>
        </div>
        <div class="h-xp">+${h.xp} XP</div>
      </div>`;
    }).join('') :
      `<div class="empty"><span class="e-ico">🌙</span><p>Conclua missões para<br/>montar seu legado.</p></div>`}
  `;
}

// ---------------- CONFIGURAÇÕES / BACKUP ----------------
function renderSettings(body) {
  const on = notifEnabled();
  body.innerHTML = `
    <div class="section-label"><span class="sl-ico">🌐</span>Ambiente</div>
    <div class="card sett-card">
      <div class="sett-row">
        <div class="sett-info">
          <div class="sett-name">🔔 Notificações</div>
          <div class="sett-desc">Banners de evolução ao concluir missões e subir de nível.</div>
        </div>
        <button class="toggle ${on ? 'on' : ''}" id="sett-notif" aria-label="Notificações"></button>
      </div>
    </div>

    <div class="section-label"><span class="sl-ico">💾</span>Backup dos dados</div>
    <div class="card sett-card">
      <div class="sett-row">
        <div class="sett-info">
          <div class="sett-name">📤 Exportar progresso</div>
          <div class="sett-desc">Baixe um arquivo JSON com todos os seus dados.</div>
        </div>
        <button class="m-btn" style="flex:0;padding:10px 16px" id="btn-export">EXPORTAR</button>
      </div>
      <div class="sett-row" style="margin-top:14px">
        <div class="sett-info">
          <div class="sett-name">📥 Importar progresso</div>
          <div class="sett-desc">Restaure o progresso a partir de um arquivo JSON.</div>
        </div>
        <button class="m-btn" style="flex:0;padding:10px 16px" id="btn-import">IMPORTAR</button>
      </div>
      <input type="file" id="file-import" accept="application/json,.json" hidden />
    </div>

    <div class="section-label"><span class="sl-ico">🗃️</span>Dados e progresso</div>
    <div class="card sett-card danger-card">
      <div class="sett-row">
        <div class="sett-info">
          <div class="sett-name danger-name">⚠️ Apagar todo o progresso</div>
          <div class="sett-desc">Apaga personagem, nível, XP, moedas, missões, histórico e sequências.</div>
        </div>
      </div>
      <button class="danger-btn" id="btn-reset">APAGAR TODO O PROGRESSO</button>
    </div>`;

  $('#sett-notif').addEventListener('click', () => {
    const next = !notifEnabled();
    setNotifEnabled(next);
    syncNotifUI(next);
    if (next) requestSystemPermission();
    toast(next ? 'NOTIFICAÇÕES ATIVAS' : 'NOTIFICAÇÕES DESATIVADAS', '', 'gold');
  });

  $('#btn-export').addEventListener('click', exportBackup);
  $('#btn-import').addEventListener('click', () => $('#file-import').click());
  $('#file-import').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        game.importData(reader.result);
        toast('PROGRESSO RESTAURADO', '', 'gold');
        renderProfile();
      } catch (err) { console.error(err); toast('ARQUIVO INVÁLIDO', '', 'gold'); }
    };
    reader.readAsText(file);
  });
  $('#btn-reset').addEventListener('click', openDeleteModal);
}

function exportBackup() {
  const blob = new Blob([game.exportData()], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `caminho-do-louco-backup.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  toast('BACKUP EXPORTADO', 'Arquivo JSON gerado', 'gold');
}

function confirmModal(title, copy, warn, confirmLabel, danger, cb) {
  const modal = $('#modal');
  const scrim = $('#modal-scrim');
  modal.className = 'modal confirm';
  modal.innerHTML = `
    <h2>${esc(title)}</h2>
    <p class="confirm-copy">${esc(copy)}</p>
    ${warn ? `<p class="confirm-warn">${esc(warn)}</p>` : ''}
    <div class="modal-actions">
      <button class="m-btn" id="btn-cancel">Cancelar</button>
      <button class="m-btn ${danger ? 'danger-btn' : 'primary'}" id="btn-confirm">${esc(confirmLabel)}</button>
    </div>`;
  scrim.classList.remove('hidden');
  modal.classList.remove('hidden');
  scrim.addEventListener('click', closeModal, { once: true });
  $('#btn-cancel').addEventListener('click', closeModal);
  $('#btn-confirm').addEventListener('click', () => { closeModal(); cb(); });
}

function openDeleteModal() {
  // confirmação dupla
  confirmModal('Apagar progresso', 'Tem certeza que deseja apagar TUDO o seu progresso?', 'Esta ação é permanente e não pode ser desfeita.', 'Apagar progresso', true, () => {
    confirmModal('Confirmação final', 'Isso apagará permanentemente seu personagem, nível, XP, moedas, missões, histórico, inventário, conquistas e títulos.', 'Digite mentalmente: esta ação é definitiva.', 'APAGAR TUDO', true, () => {
      game.resetAll();
      closeModal();
      goToOnboarding();
      toast('PROGRESSO APAGADO', 'Uma nova jornada começa', 'gold');
    });
  });
}

function closeModal() {
  $('#modal').className = 'modal';
  $('#modal').classList.add('hidden');
  $('#modal-scrim').classList.add('hidden');
}

// ---------------- RESET DIÁRIO ----------------
function pad(n) { return String(n).padStart(2, '0'); }

function updateResetTimer() {
  const el = $('#reset-timer');
  const now = new Date();
  const mid = new Date(now);
  mid.setHours(24, 0, 0, 0);
  let ms = mid - now;
  if (ms < 0) ms = 0;
  const h = Math.floor(ms / 36e5);
  const m = Math.floor((ms % 36e5) / 6e4);
  if (el) el.textContent = `${h}h ${m}m p/ reset`;
}

function tick() {
  const changed = game.checkDaily();
  if (changed) {
    renderCurrent(); syncAddBtn();
    const pending = game.pendingMissions().length;
    if (pending) notify({ type: 'lembrete', title: 'Novo ciclo diário', text: `${pending} missão pendente aguardando seu avanço.` });
  }
  updateResetTimer();
}

// ---------------- INIT ----------------
function init() {
  setupOnboarding();
  const hasPlayer = game.state.player.name;
  if (hasPlayer) {
    $('#screen-onboarding').classList.remove('active');
    $('#screen-app').classList.add('active');
    setupNav();
    switchTab('home');
    setupNotifToggle();
  }
  flushPending();
  setTimeout(() => {
    if (hasPlayer) tick();
    setInterval(tick, 20000);
    updateResetTimer();
  }, 0);
}

init();