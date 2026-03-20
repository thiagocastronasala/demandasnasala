// ═══════════════════════════════════════════════════
//  FIREBASE CONFIG — preencha com seus dados
//  (firebase.google.com > seu projeto > configurações)
// ═══════════════════════════════════════════════════
const FIREBASE_CONFIG = {
  apiKey:            "",
  authDomain:        "",
  databaseURL:       "",   // ex: https://PROJETO-default-rtdb.firebaseio.com
  projectId:         "",
  storageBucket:     "",
  messagingSenderId: "",
  appId:             ""
};
const FB_PATH = "demandas"; // chave no Realtime Database

// ═══════════════════════════════════════════════════
//  CONSTANTES
// ═══════════════════════════════════════════════════
const CATS    = ['NSCO','CIDADE','EVENTOS','OUTROS'];
const SCYCLE  = ['pendente','em andamento','concluído'];
const PALETTE = ['#FF6B6B','#FF9F43','#F9CA24','#6AB04C','#4ECDC4','#45B7D1','#0A84FF','#BF5AF2','#FF453A','#636E72'];

// ═══════════════════════════════════════════════════
//  ESTADO
// ═══════════════════════════════════════════════════
let team = [
  {name:'Luiza',     color:'#FF6B6B', svg:null},
  {name:'Vitão',     color:'#FF9F43', svg:null},
  {name:'Thiago',    color:'#45B7D1', svg:null},
  {name:'Pedro',     color:'#6AB04C', svg:null},
  {name:'Marcela',   color:'#BF5AF2', svg:null},
  {name:'Marcelo',   color:'#0A84FF', svg:null},
  {name:'Pedro Melo',color:'#4ECDC4', svg:null},
];

let tasks = [
  {id:1,  title:'SWLX Digitais Templates e Interno', category:'NSCO',    description:'Ceno Sinalização — Start 02/03.', responsible:['Luiza'],            dueDate:'2025-03-02', status:'em andamento'},
  {id:2,  title:'SWLX Templates Motion Interno',     category:'NSCO',    description:'Start 02/03. Podendo alterar.',   responsible:['Vitão'],            dueDate:'2025-03-02', status:'em andamento'},
  {id:3,  title:'Fiat 50 anos Funcionários',          category:'NSCO',    description:'',                                responsible:['Vitão'],            dueDate:'2025-03-20', status:'pendente'},
  {id:4,  title:'Átrio Festival',                     category:'NSCO',    description:'',                                responsible:['Luiza'],            dueDate:'2025-03-23', status:'pendente'},
  {id:5,  title:'XP Concorrência',                    category:'NSCO',    description:'',                                responsible:['Vitão','Pedro Melo'],dueDate:'2025-03-24', status:'pendente'},
  {id:6,  title:'Arena Brasileira / Drogaria SP',     category:'NSCO',    description:'',                                responsible:['Luiza','Marcela'],  dueDate:'2025-03-27', status:'pendente'},
  {id:7,  title:'Bradesco + Cidade',                  category:'NSCO',    description:'',                                responsible:['Marcelo'],          dueDate:'2025-03-26', status:'pendente'},
  {id:8,  title:'Syngenta GTEC Integração',           category:'NSCO',    description:'',                                responsible:['Marcelo'],          dueDate:'2025-06-13', status:'pendente'},
  {id:9,  title:'CIDADE JUNINA CENO',                 category:'CIDADE',  description:'',                                responsible:['Thiago'],           dueDate:'2025-03-13', status:'pendente'},
  {id:10, title:'CIDADE JUNINA LP AJUSTES',           category:'CIDADE',  description:'',                                responsible:['Thiago'],           dueDate:'',           status:'pendente'},
  {id:11, title:'CIDADE JUNINA GUIDE',                category:'CIDADE',  description:'',                                responsible:['Pedro','Thiago'],   dueDate:'2025-03-16', status:'pendente'},
  {id:12, title:'CIDADE JUNINA Pré-Venda',            category:'CIDADE',  description:'',                                responsible:['Thiago'],           dueDate:'2025-03-18', status:'pendente'},
  {id:13, title:'CIDADE JUNINA PEÇAS',                category:'CIDADE',  description:'Sempre',                          responsible:['Thiago'],           dueDate:'',           status:'em andamento'},
  {id:14, title:'RODA Ajustes',                       category:'EVENTOS', description:'',                                responsible:['Thiago'],           dueDate:'2025-03-13', status:'pendente'},
  {id:15, title:'CrossHouse IDV',                     category:'EVENTOS', description:'',                                responsible:['Thiago','Pedro'],   dueDate:'',           status:'pendente'},
];

let dark       = true;
let hideDone   = false;
let fCat       = 'CASAS';
let fResp      = 'TIME';
let appTitle   = 'Gestão de Demandas';
let collapsed  = {NSCO:false, CIDADE:false, EVENTOS:false, OUTROS:false};
let catOpen    = true;
let respOpen   = true;
let srchOpen   = false;
let log        = [];
let selectedResp  = [];
let editingAvIdx  = null;
let avEditContext = 'team';
let avDraftColor  = '';
let avDraftSvg    = null;
let draftTeam     = [];

// Firebase handles
let fbApp = null, fbDb = null, fbRef = null;
let fbReady = false;
let syncTimeout = null;

// ═══════════════════════════════════════════════════
//  FIREBASE INIT
// ═══════════════════════════════════════════════════
function isFirebaseConfigured() {
  return FIREBASE_CONFIG.databaseURL && FIREBASE_CONFIG.apiKey;
}

async function initFirebase() {
  if (!isFirebaseConfigured()) return false;
  try {
    const { initializeApp }     = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js');
    const { getDatabase, ref, onValue, set } = await import('https://www.gstatic.com/firebasejs/10.12.0/firebase-database.js');
    fbApp = initializeApp(FIREBASE_CONFIG);
    fbDb  = getDatabase(fbApp);
    fbRef = ref(fbDb, FB_PATH);
    window._fbSet = set;
    window._fbRef = fbRef;

    // Real-time listener
    onValue(fbRef, (snapshot) => {
      const data = snapshot.val();
      if (!data) return;
      applyRemoteData(data);
    });

    fbReady = true;
    showSync('ok', 'Sincronizado');
    return true;
  } catch(e) {
    console.error('Firebase error:', e);
    showSync('error', 'Erro de conexão');
    return false;
  }
}

function applyRemoteData(data) {
  if (data.tasks)    tasks     = data.tasks.map(t => ({...t, responsible: Array.isArray(t.responsible) ? t.responsible : [t.responsible].filter(Boolean)}));
  if (data.team)     team      = data.team.map(m => typeof m === 'string' ? {name:m,color:'#888',svg:null} : m);
  if (data.log)      log       = data.log;
  if (data.appTitle) appTitle  = data.appTitle;
  if (data.collapsed) collapsed = {...collapsed, ...data.collapsed};
  if (data.dark !== undefined) dark = data.dark;
  document.getElementById('titleDisplay').textContent = appTitle;
  applyTheme();
  buildFilters();
  render();
}

// ═══════════════════════════════════════════════════
//  SYNC BANNER
// ═══════════════════════════════════════════════════
function showSync(state, msg) {
  const banner = document.getElementById('syncBanner');
  const dot    = banner.querySelector('.sync-dot');
  const lbl    = banner.querySelector('.sync-label');
  dot.className = 'sync-dot ' + state;
  lbl.textContent = msg;
  banner.classList.remove('hidden');
  clearTimeout(syncTimeout);
  if (state === 'ok') syncTimeout = setTimeout(() => banner.classList.add('hidden'), 2000);
}

// ═══════════════════════════════════════════════════
//  PERSIST
// ═══════════════════════════════════════════════════
function persist() {
  const data = {tasks, team, dark, appTitle, collapsed, log};
  // Always save to localStorage as fallback
  try { localStorage.setItem('demandas-data', JSON.stringify(data)); } catch(_) {}
  // Save to Firebase if available
  if (fbReady && window._fbSet && window._fbRef) {
    showSync('saving', 'Salvando…');
    window._fbSet(window._fbRef, data)
      .then(() => showSync('ok', 'Salvo'))
      .catch(() => showSync('error', 'Erro ao salvar'));
  }
}

async function load() {
  const hasFb = await initFirebase();
  if (!hasFb) {
    // Fallback to localStorage
    try {
      const raw = localStorage.getItem('demandas-data');
      if (raw) {
        const p = JSON.parse(raw);
        if (p.tasks)    tasks     = p.tasks.map(t => ({...t, responsible: Array.isArray(t.responsible) ? t.responsible : [t.responsible].filter(Boolean)}));
        if (p.team)     team      = p.team.map(m => typeof m === 'string' ? {name:m,color:'#888',svg:null} : m);
        if (p.log)      log       = p.log;
        if (p.appTitle) appTitle  = p.appTitle;
        if (p.collapsed) collapsed = {...collapsed, ...p.collapsed};
        if (typeof p.dark === 'boolean') dark = p.dark;
      }
    } catch(_) {}
    document.getElementById('titleDisplay').textContent = appTitle;
    if (log.length) { const b = document.getElementById('btnLog'); if (b) b.style.color = 'var(--acc)'; }
    applyTheme();
    buildFilters();
    render();
  } else {
    // Firebase onValue handles the render
    document.getElementById('titleDisplay').textContent = appTitle;
    if (log.length) { const b = document.getElementById('btnLog'); if (b) b.style.color = 'var(--acc)'; }
  }
}

// ═══════════════════════════════════════════════════
//  SETUP SCREEN
// ═══════════════════════════════════════════════════
function checkSetup() {
  if (!isFirebaseConfigured()) {
    document.getElementById('setupScreen').classList.remove('hidden');
  }
}

function saveSetupConfig() {
  const url = document.getElementById('setupDbUrl').value.trim();
  const key = document.getElementById('setupApiKey').value.trim();
  if (!url || !key) { alert('Preencha os dois campos.'); return; }
  // Write to a config comment — instruct user to edit the file
  alert('Para ativar o sync:\n\n1. Abra o arquivo assets/app.js\n2. Preencha o objeto FIREBASE_CONFIG com seus dados\n3. Faça o commit no GitHub\n\nOs dados digitados aqui foram copiados para sua área de transferência.');
  navigator.clipboard?.writeText(`apiKey: "${key}",\ndatabaseURL: "${url}"`);
}

function skipSetup() {
  document.getElementById('setupScreen').classList.add('hidden');
  load();
}

// ═══════════════════════════════════════════════════
//  UTILS
// ═══════════════════════════════════════════════════
function today() { const d = new Date(); d.setHours(0,0,0,0); return d; }
function parseLocalDate(s) { const [y,m,d] = s.split('-').map(Number); return new Date(y,m-1,d); }
function isDueToday(d, s) {
  if (!d || s === 'concluído') return false;
  return parseLocalDate(d).getTime() === today().getTime();
}
function fmtDate(d) {
  if (!d) return null;
  const [y,m,day] = d.split('-');
  return `${day}/${m}/${y}`;
}
function memberOf(name) { return team.find(m => m.name === name) || {name, color:'#888', svg:null}; }
function avInits(name)  { return (name||'?').split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase(); }

function avHTML(name, sz, surfColor) {
  const m = memberOf(name);
  const border = surfColor ? `border-color:${surfColor}` : 'border-color:var(--surf)';
  const click  = `onclick="openAvForName('${name.replace(/'/g,"\\'")}')"`;
  if (m.svg) {
    return `<div class="av" style="width:${sz}px;height:${sz}px;background:${m.color};${border}" ${click}>
      <img src="${m.svg}" style="width:100%;height:100%;object-fit:cover"/></div>`;
  }
  return `<div class="av" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.36)}px;background:${m.color};${border}" ${click}>
    ${avInits(name)}</div>`;
}

// ═══════════════════════════════════════════════════
//  THEME
// ═══════════════════════════════════════════════════
function applyTheme() {
  document.body.className = dark ? '' : 'light';
  const ic = document.getElementById('themeIcon');
  document.getElementById('themeLbl').textContent = dark ? 'Claro' : 'Escuro';
  if (dark) {
    ic.innerHTML = `<circle cx="7" cy="7" r="2.6" stroke="currentColor" stroke-width="1.1"/>
      <line x1="7" y1=".5" x2="7" y2="2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="7" y1="12" x2="7" y2="13.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1=".5" y1="7" x2="2" y2="7" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="12" y1="7" x2="13.5" y2="7" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="2.4" y1="2.4" x2="3.5" y2="3.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="10.5" y1="10.5" x2="11.6" y2="11.6" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="11.6" y1="2.4" x2="10.5" y2="3.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
      <line x1="3.5" y1="10.5" x2="2.4" y2="11.6" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>`;
  } else {
    ic.innerHTML = `<path d="M8 2a5.5 5.5 0 1 0 4 4.5 4 4 0 0 1-4-4.5z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>`;
  }
}
function toggleTheme() { dark = !dark; applyTheme(); persist(); }

// ═══════════════════════════════════════════════════
//  EDITABLE TITLE
// ═══════════════════════════════════════════════════
function startTitleEdit() {
  document.getElementById('titleDisplay').style.display = 'none';
  const inp = document.getElementById('titleInput');
  inp.value = appTitle;
  inp.style.display = 'block';
  inp.focus(); inp.select();
}
function saveTitleEdit() {
  const inp = document.getElementById('titleInput');
  appTitle = inp.value.trim() || 'Gestão de Demandas';
  document.getElementById('titleDisplay').textContent = appTitle;
  inp.style.display = 'none';
  document.getElementById('titleDisplay').style.display = '';
  persist();
}

// ═══════════════════════════════════════════════════
//  HIDE DONE
// ═══════════════════════════════════════════════════
function toggleHide() {
  hideDone = !hideDone;
  const b = document.getElementById('btnHide');
  b.className = 'pill-btn' + (hideDone ? ' on' : '');
  b.innerHTML = hideDone
    ? `<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1 6.5s2-4 5.5-4 5.5 4 5.5 4-2 4-5.5 4-5.5-4-5.5-4z" stroke="currentColor" stroke-width="1.1"/></svg> Ver concluídas`
    : `<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M1 6.5s2-4 5.5-4 5.5 4 5.5 4-2 4-5.5 4-5.5-4-5.5-4z" stroke="currentColor" stroke-width="1.1"/><line x1="2" y1="11" x2="11" y2="2" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/></svg> Ocultar concluídas`;
  render();
}

// ═══════════════════════════════════════════════════
//  FILTER BAR
// ═══════════════════════════════════════════════════
function toggleCatOpen() {
  catOpen = !catOpen;
  document.getElementById('fgroupCat').classList.toggle('closed', !catOpen);
  document.getElementById('catPills').classList.toggle('closed', !catOpen);
  buildCatChip();
}
function toggleRespOpen() {
  respOpen = !respOpen;
  document.getElementById('fgroupResp').classList.toggle('closed', !respOpen);
  document.getElementById('respPills').classList.toggle('closed', !respOpen);
  buildRespChip();
}
function toggleSearch() {
  srchOpen = !srchOpen;
  const wrap = document.getElementById('srchWrap');
  const inp  = document.getElementById('srch');
  wrap.classList.toggle('open', srchOpen);
  if (srchOpen) { setTimeout(() => inp.focus(), 60); }
  else { inp.value = ''; render(); }
}

function buildFilters() {
  // Category pills
  const cp = document.getElementById('catPills');
  cp.innerHTML = CATS.map(c => `<button class="fp${fCat===c?' on':''}" onclick="setCat('${c}')">${c}</button>`).join('');
  const gc = document.getElementById('fgroupCat');
  gc.classList.toggle('closed', !catOpen);
  cp.classList.toggle('closed', !catOpen);
  gc.classList.toggle('has-sel', fCat !== 'CASAS');
  buildCatChip();

  // Resp pills
  const rp = document.getElementById('respPills');
  rp.innerHTML = team.map(m => {
    const av = avHTML(m.name, 16, 'var(--surf)');
    return `<button class="fp${fResp===m.name?' on':''}" onclick="setResp('${m.name.replace(/'/g,"\\'")}')">
      <span style="display:flex;align-items:center;gap:4px;pointer-events:none">${av}${m.name.split(' ')[0]}</span>
    </button>`;
  }).join('');
  const gr = document.getElementById('fgroupResp');
  gr.classList.toggle('closed', !respOpen);
  rp.classList.toggle('closed', !respOpen);
  gr.classList.toggle('has-sel', fResp !== 'TIME');
  buildRespChip();
}

function buildCatChip() {
  const el = document.getElementById('catChip');
  const gc = document.getElementById('fgroupCat');
  if (!catOpen && fCat !== 'CASAS') {
    el.innerHTML = `<span class="sel-chip">${fCat}<button class="chip-clear" onclick="setCat('CASAS')" title="Limpar">×</button></span>`;
    gc.classList.add('has-sel');
  } else {
    el.innerHTML = '';
    gc.classList.toggle('has-sel', fCat !== 'CASAS');
  }
}
function buildRespChip() {
  const el = document.getElementById('respChip');
  const gr = document.getElementById('fgroupResp');
  if (!respOpen && fResp !== 'TIME') {
    const m  = memberOf(fResp);
    const av = avHTML(fResp, 18, 'rgba(255,255,255,.2)');
    el.innerHTML = `<span class="sel-chip" style="background:${m.color}">${av}
      <span style="margin-left:2px">${fResp.split(' ')[0]}</span>
      <button class="chip-clear" onclick="setResp('TIME')" title="Limpar">×</button></span>`;
    gr.classList.add('has-sel');
  } else {
    el.innerHTML = '';
    gr.classList.toggle('has-sel', fResp !== 'TIME');
  }
}

function setCat(c)  { fCat  = (fCat  === c ? 'CASAS' : c); buildFilters(); render(); }
function setResp(r) { fResp = (fResp === r ? 'TIME'  : r); buildFilters(); render(); }

// ═══════════════════════════════════════════════════
//  SECTION COLLAPSE
// ═══════════════════════════════════════════════════
function toggleSection(cat) {
  collapsed[cat] = !collapsed[cat];
  persist(); render();
}

// ═══════════════════════════════════════════════════
//  RENDER
// ═══════════════════════════════════════════════════
function render() {
  const q = (document.getElementById('srch').value || '').toLowerCase();
  const fil = tasks.filter(t => {
    if (hideDone && t.status === 'concluído') return false;
    if (fCat  !== 'CASAS' && t.category !== fCat) return false;
    if (fResp !== 'TIME'  && !(t.responsible||[]).includes(fResp)) return false;
    if (q && !t.title.toLowerCase().includes(q) && !(t.description||'').toLowerCase().includes(q)) return false;
    return true;
  });

  const tot  = tasks.length;
  const don  = tasks.filter(t => t.status === 'concluído').length;
  const pend = tasks.filter(t => t.status === 'pendente').length;
  const due  = tasks.filter(t => isDueToday(t.dueDate, t.status)).length;

  document.getElementById('sub').textContent =
    `${don}/${tot} concluídas${due > 0 ? ` · ${due} vencendo hoje` : ' · tudo em dia'}`;

  document.getElementById('stats').innerHTML = [
    ['Total',     tot,  'var(--tx)'],
    ['Concluídas',don,  'var(--grn)'],
    ['Pendentes', pend, 'var(--org)'],
    ['Vencendo',  due,  due ? 'var(--red)' : 'var(--txt)'],
  ].map(([l,v,c]) => `<div class="sc"><div class="sl">${l}</div><div class="sv" style="color:${c}">${v}</div></div>`).join('');

  const grp = {};
  CATS.forEach(c => { const its = fil.filter(t => t.category === c); if (its.length) grp[c] = its; });

  const el = document.getElementById('taskList');
  if (!Object.keys(grp).length) {
    el.innerHTML = '<div style="text-align:center;padding:60px 0;color:var(--txt);font-size:14px">Nenhuma demanda encontrada.</div>';
    return;
  }
  el.innerHTML = Object.entries(grp).map(([cat, its]) => {
    const dc     = its.filter(t => t.status === 'concluído').length;
    const isOpen = !collapsed[cat];
    return `<div class="cat-sec">
      <div class="cat-hdr" onclick="toggleSection('${cat}')">
        <span class="cat-lbl">${cat}</span>
        <span class="cat-cnt">${dc}/${its.length}</span>
        <div class="cat-line"></div>
        <span class="cat-arrow ${isOpen?'open':'closed'}">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M3 5l4 4 4-4" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </span>
      </div>
      <div class="cat-body${isOpen?'':' collapsed'}">${its.map(cardHTML).join('')}</div>
    </div>`;
  }).join('');
}

function cardHTML(t) {
  const done = t.status === 'concluído';
  const prog = t.status === 'em andamento';
  const sc   = done ? 'var(--grn)' : prog ? 'var(--acc)' : 'var(--org)';

  const chkIn = done
    ? `<svg width="11" height="11" viewBox="0 0 11 11" fill="none"><path d="M1.5 5.5l3 3 5-5" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`
    : prog ? '<div class="chk-dot"></div>' : '';

  const pill = done
    ? '<span class="spill sp-done">Concluído</span>'
    : prog ? '<span class="spill sp-prog">Em andamento</span>'
    : '<span class="spill sp-pend">Pendente</span>';

  const resp = Array.isArray(t.responsible) ? t.responsible : [t.responsible].filter(Boolean);
  const avs  = resp.map(n => avHTML(n, 22, '')).join('');
  const names = resp.length > 2
    ? resp[0].split(' ')[0] + ` +${resp.length-1}`
    : resp.map(n => n.split(' ')[0]).join(', ');

  let dateHtml = '';
  if (t.dueDate) {
    if (isDueToday(t.dueDate, t.status)) {
      dateHtml = `<span style="display:flex;align-items:center;gap:3px;font-size:12px;color:var(--red)">
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M6 1.5L11 10.5H1L6 1.5z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/>
          <line x1="6" y1="5.5" x2="6" y2="7.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>
          <circle cx="6" cy="9" r=".6" fill="currentColor"/>
        </svg>${fmtDate(t.dueDate)}</span>`;
    } else {
      dateHtml = `<span style="font-size:12px;color:var(--txt)">${fmtDate(t.dueDate)}</span>`;
    }
  }

  const editIco = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M9 1.5l2.5 2.5-7.5 7.5H1.5v-2.5l7.5-7.5z" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round"/></svg>`;
  const delIco  = `<svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M2 3.5h9M5 3.5V2h3v1.5M5 6v4M8 6v4M3 3.5l.5 7h6l.5-7" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  return `<div class="card${done?' done-card':''}">
    <div class="card-row">
      <button class="chk${done?' s-done':prog?' s-prog':''}"
        style="border-color:${sc};${done?`background:${sc}`:'background:transparent'}"
        onclick="toggleStat(${t.id})">${chkIn}</button>
      <div class="card-body">
        <div class="title-row"><span class="card-title">${t.title}</span>${pill}</div>
        ${t.description ? `<div class="card-desc">${t.description}</div>` : ''}
        <div class="card-meta">
          <div style="display:flex;align-items:center;gap:4px">
            <div class="avatars">${avs}</div>
            <span class="resp-names">${names}</span>
          </div>
          ${dateHtml}
        </div>
      </div>
      <div class="card-acts">
        <button class="act" onclick="openModal(${t.id})" title="Editar">${editIco}</button>
        <button class="act" onclick="delTask(${t.id})"  title="Remover">${delIco}</button>
      </div>
    </div>
  </div>`;
}

// ═══════════════════════════════════════════════════
//  TASK ACTIONS
// ═══════════════════════════════════════════════════
function toggleStat(id) {
  const prev = tasks.find(t => t.id === id);
  tasks = tasks.map(t => {
    if (t.id !== id) return t;
    const i = SCYCLE.indexOf(t.status);
    return {...t, status: SCYCLE[(i+1) % 3]};
  });
  const next = tasks.find(t => t.id === id);
  const lbl = {pendente:'Pendente','em andamento':'Em andamento',concluído:'Concluído'};
  addLog('status', `"${next.title}" → <b>${lbl[next.status]}</b>`);
  persist(); render();
}

function delTask(id) {
  const t = tasks.find(x => x.id === id);
  if (!confirm(`Remover "${t?.title}"?`)) return;
  addLog('delete', `Tarefa removida: "${t?.title}"`);
  tasks = tasks.filter(x => x.id !== id);
  persist(); render();
}

// ═══════════════════════════════════════════════════
//  TASK MODAL
// ═══════════════════════════════════════════════════
function openModal(id) {
  const t = id ? tasks.find(x => x.id === id) : null;
  document.getElementById('taskModalTitle').textContent = t ? 'Editar demanda' : 'Nova demanda';
  document.getElementById('eId').value     = t ? t.id : '';
  document.getElementById('fTitle').value  = t ? t.title : '';
  document.getElementById('fDesc').value   = t ? t.description : '';
  document.getElementById('fDate').value   = t ? t.dueDate : '';
  document.getElementById('fStatus').value = t ? t.status : 'pendente';
  document.getElementById('fCat').innerHTML = CATS.map(c => `<option${t&&t.category===c?' selected':''}>${c}</option>`).join('');
  selectedResp = t ? [...(Array.isArray(t.responsible) ? t.responsible : [t.responsible].filter(Boolean))] : [];
  renderMulti();
  document.getElementById('taskOverlay').classList.remove('hidden');
}
function closeTask() { document.getElementById('taskOverlay').classList.add('hidden'); }

function renderMulti() {
  const wrap = document.getElementById('multiWrap');
  const drop = document.getElementById('multiDrop');
  wrap.innerHTML = selectedResp.length
    ? selectedResp.map(n => `<span class="chip">${avInits(n)} ${n.split(' ')[0]}<button class="chip-x" onclick="rmResp('${n.replace(/'/g,"\\'")}');event.stopPropagation()">×</button></span>`).join('')
    : '<span style="color:var(--txt);font-size:13px;padding:3px 2px">Selecionar responsáveis…</span>';
  drop.innerHTML = team.map(m => `<div class="mopt${selectedResp.includes(m.name)?' sel':''}" onclick="togResp('${m.name.replace(/'/g,"\\'")}')">
    <div class="mopt-check">${selectedResp.includes(m.name)?'<svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M1.5 5l2.5 2.5 5-5" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</div>
    ${avHTML(m.name, 22, '')} ${m.name}
  </div>`).join('');
}
function toggleDrop() {
  const d = document.getElementById('multiDrop');
  d.className = 'multi-dropdown' + (d.classList.contains('open') ? '' : ' open');
}
function togResp(n)  { selectedResp = selectedResp.includes(n) ? selectedResp.filter(x => x !== n) : [...selectedResp, n]; renderMulti(); }
function rmResp(n)   { selectedResp = selectedResp.filter(x => x !== n); renderMulti(); }

document.addEventListener('click', e => {
  const d = document.getElementById('multiDrop');
  const w = document.getElementById('multiWrap');
  if (d && !d.contains(e.target) && w && !w.contains(e.target)) d.className = 'multi-dropdown';
});

function saveTask() {
  const title = document.getElementById('fTitle').value.trim();
  if (!title) return;
  const id = document.getElementById('eId').value;
  const task = {
    id: id ? parseInt(id) : Date.now(),
    title,
    description: document.getElementById('fDesc').value,
    category:    document.getElementById('fCat').value,
    responsible: selectedResp.length ? selectedResp : [team[0]?.name || '—'],
    status:      document.getElementById('fStatus').value,
    dueDate:     document.getElementById('fDate').value,
  };
  if (id) {
    const old = tasks.find(t => t.id === parseInt(id));
    const changes = [];
    if (old.title !== task.title)   changes.push(`título: "${old.title}" → "${task.title}"`);
    if (old.status !== task.status) changes.push(`status: ${old.status} → ${task.status}`);
    if (old.category !== task.category) changes.push(`categoria: ${old.category} → ${task.category}`);
    if ((old.dueDate||'') !== (task.dueDate||'')) changes.push(`data: ${old.dueDate||'—'} → ${task.dueDate||'—'}`);
    if (JSON.stringify(old.responsible) !== JSON.stringify(task.responsible))
      changes.push(`responsáveis: ${old.responsible.join(', ')} → ${task.responsible.join(', ')}`);
    addLog('edit', `"${task.title}" editada${changes.length ? ' · '+changes.join(' · ') : ''}`);
    tasks = tasks.map(t => t.id === parseInt(id) ? task : t);
  } else {
    addLog('create', `Nova tarefa: "${task.title}" [${task.category}] → ${task.responsible.join(', ')}`);
    tasks = [...tasks, task];
  }
  persist(); closeTask(); render();
}

// ═══════════════════════════════════════════════════
//  TEAM MODAL
// ═══════════════════════════════════════════════════
function openTeam() {
  draftTeam = team.map(m => ({...m}));
  renderTeamList();
  document.getElementById('teamOverlay').classList.remove('hidden');
}
function closeTeam() { document.getElementById('teamOverlay').classList.add('hidden'); }

function renderTeamList() {
  document.getElementById('teamList').innerHTML = draftTeam.map((m, i) => `
    <div class="team-item">
      <div style="cursor:pointer;flex-shrink:0" onclick="openAvEdit(${i},'team')">
        ${m.svg
          ? `<div style="width:32px;height:32px;border-radius:50%;background:${m.color};overflow:hidden;border:1.5px solid var(--bord)"><img src="${m.svg}" style="width:100%;height:100%;object-fit:cover"/></div>`
          : `<div style="width:32px;height:32px;border-radius:50%;background:${m.color};display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:#fff;border:1.5px solid var(--bord)">${avInits(m.name)}</div>`}
      </div>
      <input type="text" value="${m.name.replace(/"/g,'&quot;')}" oninput="draftTeam[${i}].name=this.value" placeholder="Nome"/>
      <button class="team-del" onclick="draftTeam.splice(${i},1);renderTeamList()">×</button>
    </div>`).join('');
}

function addMember() {
  draftTeam.push({name:'', color:PALETTE[draftTeam.length % PALETTE.length], svg:null});
  renderTeamList();
  setTimeout(() => { const ins = document.querySelectorAll('.team-item input'); if (ins.length) ins[ins.length-1].focus(); }, 50);
}

function saveTeam() {
  const newTeam  = draftTeam.map(m => ({...m, name:m.name.trim()})).filter(m => m.name);
  const added    = newTeam.filter(m => !team.find(o => o.name === m.name)).map(m => m.name);
  const removed  = team.filter(o => !newTeam.find(m => m.name === o.name)).map(m => m.name);
  if (added.length)   addLog('team', `Membro(s) adicionado(s): ${added.join(', ')}`);
  if (removed.length) addLog('team', `Membro(s) removido(s): ${removed.join(', ')}`);
  team = newTeam;
  persist(); closeTeam(); catOpen = true; respOpen = true; buildFilters(); render();
}

// ═══════════════════════════════════════════════════
//  AVATAR EDITOR
// ═══════════════════════════════════════════════════
function openAvForName(name) {
  const idx = team.findIndex(m => m.name === name);
  if (idx < 0) return;
  openAvEdit(idx, 'direct');
}

function openAvEdit(idx, ctx) {
  editingAvIdx  = idx;
  avEditContext = ctx;
  const m = (ctx === 'team' ? draftTeam : team)[idx];
  avDraftColor  = m.color;
  avDraftSvg    = m.svg || null;
  document.getElementById('colorSwatches').innerHTML = PALETTE.map(c =>
    `<div class="swatch${avDraftColor===c?' active':''}" style="background:${c}" onclick="setAvColor('${c}')"></div>`).join('');
  document.getElementById('customColor').value = avDraftColor;
  document.getElementById('removeSvgBtn').style.display = avDraftSvg ? '' : 'none';
  updateAvPreview();
  document.getElementById('avOverlay').classList.remove('hidden');
}
function closeAv() { document.getElementById('avOverlay').classList.add('hidden'); }

function setAvColor(c) {
  avDraftColor = c;
  document.getElementById('customColor').value = c;
  document.querySelectorAll('.swatch').forEach(s => s.classList.toggle('active', s.style.background === c));
  updateAvPreview();
}
function updateAvPreview() {
  const m  = (avEditContext === 'team' ? draftTeam : team)[editingAvIdx];
  const el = document.getElementById('avPreviewLg');
  el.style.background = avDraftColor;
  if (avDraftSvg) { el.innerHTML = `<img src="${avDraftSvg}" style="width:100%;height:100%;object-fit:cover"/>`; }
  else { el.style.fontSize = '28px'; el.style.fontWeight = '700'; el.innerHTML = avInits(m.name); }
}
function removeAvSvg() { avDraftSvg = null; document.getElementById('removeSvgBtn').style.display = 'none'; updateAvPreview(); }
function handleSvg(e) {
  const f = e.target.files[0]; if (!f) return;
  const reader = new FileReader();
  reader.onload = ev => { avDraftSvg = ev.target.result; document.getElementById('removeSvgBtn').style.display = ''; updateAvPreview(); };
  reader.readAsDataURL(f);
}
function saveAv() {
  const arr = avEditContext === 'team' ? draftTeam : team;
  arr[editingAvIdx] = {...arr[editingAvIdx], color:avDraftColor, svg:avDraftSvg};
  if (avEditContext === 'direct') { persist(); buildFilters(); render(); }
  else { renderTeamList(); }
  closeAv();
}

// ═══════════════════════════════════════════════════
//  LOG
// ═══════════════════════════════════════════════════
const LOG_COLORS = {create:'var(--grn)', edit:'var(--acc)', status:'var(--org)', delete:'var(--red)', team:'var(--pur)'};

function addLog(type, msg) {
  const now = new Date();
  const ts  = now.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'}) + ' ' + now.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  log.unshift({type, msg, ts});
  if (log.length > 200) log = log.slice(0, 200);
  const btn = document.getElementById('btnLog');
  if (btn) btn.style.color = 'var(--acc)';
}
function openLog() {
  const list = document.getElementById('logList');
  document.getElementById('logCount').textContent = log.length ? `${log.length} entradas` : '';
  list.innerHTML = log.length
    ? log.map(e => `<div class="log-entry">
        <div class="log-dot" style="background:${LOG_COLORS[e.type]||'var(--txt)'}"></div>
        <div class="log-msg">${e.msg}</div>
        <div class="log-ts">${e.ts}</div>
      </div>`).join('')
    : '<div class="log-empty">Nenhuma atividade registrada ainda.</div>';
  document.getElementById('logOverlay').classList.remove('hidden');
}
function closeLog() { document.getElementById('logOverlay').classList.add('hidden'); }
function clearLog() {
  if (!confirm('Limpar todo o histórico?')) return;
  log = []; persist();
  document.getElementById('logList').innerHTML = '<div class="log-empty">Nenhuma atividade registrada ainda.</div>';
  document.getElementById('logCount').textContent = '';
  const btn = document.getElementById('btnLog');
  if (btn) btn.style.color = '';
}

// ═══════════════════════════════════════════════════
//  TUTORIAL
// ═══════════════════════════════════════════════════
function openTut()  { document.getElementById('tutOverlay').classList.remove('hidden'); }
function closeTut() { document.getElementById('tutOverlay').classList.add('hidden'); }

// ═══════════════════════════════════════════════════
//  INIT
// ═══════════════════════════════════════════════════
document.addEventListener('DOMContentLoaded', () => {
  if (!isFirebaseConfigured()) {
    document.getElementById('setupScreen').classList.remove('hidden');
  } else {
    document.getElementById('setupScreen').classList.add('hidden');
    load();
  }
});
