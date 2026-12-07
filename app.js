'use strict';

// Versión de la app (se ve en la pantalla de inicio). Arreglos y ajustes: 0.1.x; novedades: 0.x.0.
const APP_VERSION = '0.5.1';
// Uso de la app en Vercel Analytics: es una sola página, así que cada función se cuenta como una
// página virtual. Solo se envía el nombre de la función, nunca el contenido de los documentos.
const track = (path) => { try { window.va?.('pageview', { path }); } catch (_) { /* sin analítica */ } };
const trackLabel = (label) => track(`/${label.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`);
const DISPLAY_KEY = 'cloudctrl:display';
const INSTALL_HINT_KEY = 'cloudctrl:installHint';
const TEXT_URL = 'https://text-app-olive.vercel.app/';
const SHEET_URL = 'https://sheet-app-lake.vercel.app/';
const SPLIT_URL = 'https://split-app-r7y3.vercel.app/'; // SplitCTRL divide los PDF de la nube (?open=id)
const REFRESH_MS = 60 * 1000;

const ICONS = {
  doc: '<path d="M7 3.5h7l4.5 4.5v12.5H7a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V8h4.5M9 12.5h6M9 16h6"/>',
  sheet: '<rect x="3.5" y="5" width="17" height="14" rx="1.5"/><path d="M3.5 9.7h17M3.5 14.3h17M9.2 5v14M14.8 5v14"/>',
  file: '<path d="M7 3.5h7l4.5 4.5v12.5H7a1.5 1.5 0 0 1-1.5-1.5V5A1.5 1.5 0 0 1 7 3.5z"/><path d="M14 3.5V8h4.5"/>',
  upload: '<path d="M12 16V5M7.5 9.5L12 5l4.5 4.5"/><path d="M4.5 16v2.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V16"/>',
  save: '<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5"/><path d="M4.5 16v2.5A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5V16"/>',
  open: '<path d="M14 4.5h5.5V10M19.5 4.5L11 13"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
  more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  restore: '<path d="M8.5 7.5L4.5 11.5l4 4"/><path d="M4.5 11.5H15a4.5 4.5 0 0 1 0 9h-2.5"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3L19.5 9"/><path d="M19.5 4v5h-5"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c.8-4 3.9-6 7.5-6s6.7 2 7.5 6"/>',
  palette: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.9 1.2-1.8-.5-1-.1-2.2 1.1-2.2H17a4 4 0 0 0 4-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.6a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1.1.8-1.1 1.5v.4"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>',
  chevron: '<path d="M9 5l7 7-7 7"/>',
  cut: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.6 8l11.4 9M8.6 16L20 7"/>',
};
const icon = (name, size = 22) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

// Logo de CloudCTRL (by OmT Finance), como UnderCTRL 2.0: una nube blanca con una flecha de subida sobre
// un cuadrado redondeado con degradado rosa. En la entrada el cuadrado aparece, la nube se dibuja, sube la
// flecha y un brillo lo recorre (clases lg-*, animadas solo dentro de .splash).
// Cada logo lleva sus propios id (puede haber varios en la página).
let logoCount = 0;
function logoSVG(size) {
  const n = logoCount++;
  return `
    <svg class="logo-mark" viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <defs>
        <linearGradient id="cld-bg${n}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stop-color="#831843"/><stop offset=".55" stop-color="#db2777"/><stop offset="1" stop-color="#f472b6"/>
        </linearGradient>
        <linearGradient id="cld-gl${n}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <linearGradient id="cld-sh${n}" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
        </linearGradient>
        <clipPath id="cld-cl${n}"><rect width="120" height="120" rx="26.9"/></clipPath>
      </defs>
      <g class="lg-tile">
        <rect width="120" height="120" rx="26.9" fill="url(#cld-bg${n})"/>
        <rect width="120" height="120" rx="26.9" fill="url(#cld-gl${n})"/>
      </g>
      <g clip-path="url(#cld-cl${n})"><rect class="lg-shine" x="-50" y="-10" width="34" height="140" fill="url(#cld-sh${n})"/></g>
      <path class="lg-doc" pathLength="1" d="M33 90h55.5a19.5 19.5 0 0 0 3.75-38.7A28.5 28.5 0 0 0 38.25 43.5 23.4 23.4 0 0 0 33 90z" stroke="#fff" stroke-width="6.5"/>
      <path class="lg-fold" pathLength="1" d="M60 80V64" stroke="#fff" stroke-width="6"/>
      <path class="lg-dot" d="M49.5 67L60 56l10.5 11z" fill="#fff" stroke="#fff" stroke-width="3"/>
    </svg>`;
}
document.querySelectorAll('[data-logo]').forEach((el) => { el.innerHTML = logoSVG(Number(el.dataset.logo)); });
document.getElementById('app-version').textContent = `Versión ${APP_VERSION}`;

// ---------- Utilidades ----------

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const load = (key, fallback) => { try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (_) { return fallback; } };
const save = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) { /* sin almacenamiento */ } };
const isTouch = matchMedia('(pointer: coarse)').matches;
const newId = () => crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
const fmtDate = (t) => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
const fmtSize = (n) => {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} KB`;
  return `${(n / 1024 / 1024).toLocaleString('es-ES', { maximumFractionDigits: 1 })} MB`;
};

// ---------- Entrar o crear la cuenta ----------

const view = $('view');
let loginMode = 'login';

function renderLogin(message = '') {
  const create = loginMode === 'create';
  view.innerHTML = `
    <section class="home-hero">
      <h1>Tu nube</h1>
      <p>Los textos de TextCTRL, las hojas de SheetCTRL y tus archivos, en un solo sitio y cifrados en tu dispositivo.</p>
    </section>
    <form class="card login" id="login-form" style="padding:16px">
      <div class="seg" role="group" aria-label="Cuenta">
        <button type="button" data-mode="login" class="${create ? '' : 'on'}" aria-pressed="${!create}">Entrar</button>
        <button type="button" data-mode="create" class="${create ? 'on' : ''}" aria-pressed="${create}">Crear cuenta</button>
      </div>
      <label class="field"><span>Usuario</span><input id="l-user" autocomplete="username" autocapitalize="none" autocorrect="off" required /></label>
      <label class="field"><span>Contraseña</span><input id="l-pass" type="password" autocomplete="${create ? 'new-password' : 'current-password'}" required /></label>
      ${create ? `
        <label class="field"><span>Repite la contraseña</span><input id="l-pass2" type="password" autocomplete="new-password" required /></label>
        <label class="field"><span>Clave de registro</span><input id="l-invite" autocomplete="off" autocapitalize="none" autocorrect="off" required /></label>
        <p class="small muted" style="margin:0">Guarda bien la contraseña: con ella se cifra todo y no se puede recuperar. Si la pierdes, pierdes los archivos.</p>` : ''}
      <p class="err" id="l-err" ${message ? '' : 'hidden'}>${esc(message)}</p>
      <button class="primary-btn" id="l-go" type="submit">${create ? 'Crear cuenta' : 'Entrar'}</button>
    </form>`;
  view.querySelectorAll('[data-mode]').forEach((b) => b.addEventListener('click', () => { loginMode = b.dataset.mode; renderLogin(); }));
  $('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fail = (text) => { $('l-err').hidden = false; $('l-err').textContent = text; };
    const user = $('l-user').value;
    const pass = $('l-pass').value;
    if (create && pass !== $('l-pass2').value) return fail('Las contraseñas no coinciden.');
    if (create && pass.length < 8) return fail('La contraseña necesita al menos 8 caracteres.');
    $('l-go').disabled = true;
    $('l-go').textContent = 'Un momento…';
    try {
      await Cloud.connect(user, pass, create ? $('l-invite').value : undefined);
      track(create ? '/cuenta-creada' : '/entrar');
      showFiles();
    } catch (err) {
      $('l-go').disabled = false;
      $('l-go').textContent = create ? 'Crear cuenta' : 'Entrar';
      fail(Cloud.errorText(err));
    }
  });
}

// ---------- Archivos ----------

const KINDS = {
  text: { label: 'Texto', icon: 'doc', cls: 'k-text', app: 'TextCTRL', url: TEXT_URL },
  sheet: { label: 'Hoja', icon: 'sheet', cls: 'k-sheet', app: 'SheetCTRL', url: SHEET_URL },
  file: { label: 'Archivo', icon: 'file', cls: 'k-file' },
};
const FILTERS = [['all', 'Todo'], ['text', 'Textos'], ['sheet', 'Hojas'], ['file', 'Archivos']];

let files = [];
let usage = { used: 0, quota: 0 };
let filter = 'all';
let query = '';
let inTrash = false;
let loadError = '';

const kindOf = (f) => KINDS[f.kind] || KINDS.file;

async function refresh() {
  if (!Cloud.account) return;
  try {
    const out = await Cloud.list();
    files = out.files;
    usage = out;
    loadError = '';
  } catch (err) {
    if (err.message === 'auth') { Cloud.logout(); showFiles(); return; }
    loadError = Cloud.errorText(err);
  }
  if ($('file-list')) drawFiles();
}

function showFiles() {
  closeSheet();
  if (!Cloud.account) { files = []; renderLogin(); return; }
  view.innerHTML = `
    <section class="card usage" id="usage"></section>
    <div class="home-actions">
      <button class="primary-btn" id="upload" type="button">${icon('upload', 20)} Subir archivo</button>
      <button class="ghost-big" id="reload" type="button">${icon('refresh', 20)} Actualizar</button>
    </div>
    <div class="chips" id="chips"></div>
    <input class="search" id="search" type="search" placeholder="Buscar" aria-label="Buscar archivos" value="${esc(query)}" />
    <section class="doc-list" id="file-list"></section>
    <p class="home-note" id="foot"></p>`;
  $('upload').addEventListener('click', () => $('file-open').click());
  $('reload').addEventListener('click', refresh);
  $('search').addEventListener('input', (e) => { query = e.target.value; drawList(); });
  drawFiles();
  refresh();
}

function drawFiles() {
  const live = files.filter((f) => !f.trashed);
  const pct = usage.quota ? Math.min(100, (usage.used / usage.quota) * 100) : 0;
  $('usage').innerHTML = `
    <div class="usage-row"><b>${live.length} ${live.length === 1 ? 'archivo' : 'archivos'}</b><span>${fmtSize(usage.used)} de ${fmtSize(usage.quota)}</span></div>
    <div class="usage-bar"><i style="width:${pct}%"></i></div>`;
  $('chips').innerHTML = [...FILTERS.map(([id, label]) =>
    `<button type="button" class="chip ${!inTrash && filter === id ? 'on' : ''}" data-f="${id}">${label}</button>`),
    `<button type="button" class="chip ${inTrash ? 'on' : ''}" data-f="trash">Papelera</button>`].join('');
  $('chips').querySelectorAll('[data-f]').forEach((b) => b.addEventListener('click', () => {
    inTrash = b.dataset.f === 'trash';
    if (!inTrash) filter = b.dataset.f;
    else track('/papelera');
    drawFiles();
  }));
  drawList();
}

function drawList() {
  const q = query.trim().toLowerCase();
  const list = files
    .filter((f) => !!f.trashed === inTrash)
    .filter((f) => inTrash || filter === 'all' || (filter === 'file' ? !['text', 'sheet'].includes(f.kind) : f.kind === filter))
    .filter((f) => !q || f.name.toLowerCase().includes(q))
    .sort((a, b) => (b.trashed || b.upd) - (a.trashed || a.upd));
  $('file-list').innerHTML = list.length ? list.map((f) => `
    <div class="card doc-row">
      <button class="doc-open" type="button" data-file="${esc(f.id)}">
        <span class="file-icon ${kindOf(f).cls}">${icon(kindOf(f).icon, 20)}</span>
        <span><b>${esc(f.name)}</b><small>${kindOf(f).label} · ${fmtDate(f.upd)} · ${fmtSize(f.bytes)}</small></span>
      </button>
      <button class="doc-more" type="button" data-file="${esc(f.id)}" aria-label="Opciones de ${esc(f.name)}">${icon('more', 18)}</button>
    </div>`).join('') : `<p class="empty">${loadError ? '' : inTrash ? 'La papelera está vacía.' : q ? 'Nada coincide con la búsqueda.' : 'Aún no hay nada. Conecta TextCTRL y SheetCTRL desde su menú ⋯, o sube un archivo.'}</p>`;
  $('file-list').querySelectorAll('[data-file]').forEach((b) => b.addEventListener('click', () => openActions(files.find((f) => f.id === b.dataset.file))));
  $('foot').textContent = loadError || (inTrash ? 'Lo que lleva 30 días en la papelera se borra solo.' : 'Todo se cifra en tu dispositivo antes de subirse: ni el servidor ve los nombres.');
}

// ---------- Emergente del archivo: vista previa y, debajo, las opciones ----------

const PREVIEW_ROWS = 60;
const PREVIEW_COLS = 16;
const PREVIEW_TEXT_CHARS = 60000;
const MAX_PDF_PAGES = 20;
const PDFJS_SRC = 'vendor/pdf.min.js'; // pdf.js 3.11.174 (Apache 2.0), se carga solo al ver un PDF
const PDFJS_WORKER = 'vendor/pdf.worker.min.js';
const EXT_TYPES = {
  image: ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg', 'avif', 'bmp'],
  video: ['mp4', 'mov', 'm4v', 'webm'],
  audio: ['mp3', 'm4a', 'aac', 'wav', 'ogg', 'flac'],
  text: ['txt', 'md', 'markdown', 'csv', 'tsv', 'json', 'log', 'xml', 'html', 'htm', 'css', 'js', 'yml', 'yaml'],
};
const EXT_MIME = { svg: 'image/svg+xml', mov: 'video/quicktime', m4v: 'video/mp4', pdf: 'application/pdf' };

const fileExt = (f) => (/\.([^.]+)$/.exec(f.name)?.[1] || '').toLowerCase();
function previewType(f) {
  const ext = fileExt(f);
  if (ext === 'pdf' || f.mime === 'application/pdf') return 'pdf';
  const found = Object.keys(EXT_TYPES).find((t) => EXT_TYPES[t].includes(ext));
  if (found) return found;
  const m = /^(image|video|audio|text)\//.exec(f.mime || '');
  return m ? m[1] : '';
}

let lastBytes = null; // el último archivo descargado: «Descargar» no lo baja otra vez
let previewUrls = [];
function releasePreview() {
  activePdf?.destroy();
  activePdf = null;
  previewUrls.forEach((u) => URL.revokeObjectURL(u));
  previewUrls = [];
}
async function fileBytes(file, onProgress) {
  if (lastBytes?.id === file.id && lastBytes.rev === file.rev) return lastBytes.bytes;
  const bytes = await Cloud.get(file, onProgress);
  lastBytes = { id: file.id, rev: file.rev, bytes };
  return bytes;
}
const blobUrl = (bytes, type) => {
  const url = URL.createObjectURL(new Blob([bytes], { type }));
  previewUrls.push(url);
  return url;
};

// El documento va en un marco sin permisos: lo que contenga no puede ejecutar nada
function textPreview(box, payload) {
  const frame = document.createElement('iframe');
  frame.className = 'pv-frame';
  frame.title = 'Vista previa del documento';
  frame.setAttribute('sandbox', '');
  frame.srcdoc = `<!doctype html><meta charset="utf-8"><style>
    html { background: #fff; } body { margin: 20px; color: #111; font: 11pt/1.4 Arial, sans-serif; overflow-wrap: anywhere; }
    h1 { font-size: 22pt; } h2 { font-size: 16pt; } h3 { font-size: 13pt; } p { margin: 0 0 6pt; }
    img { max-width: 100%; height: auto; } table { width: 100%; border-collapse: collapse; } td, th { padding: 5px; border: 1px solid #999; }
    font[size="1"] { font-size: 8pt; } font[size="2"] { font-size: 10pt; } font[size="3"] { font-size: 11pt; } font[size="4"] { font-size: 12pt; }
    font[size="5"] { font-size: 14pt; } font[size="6"] { font-size: 18pt; } font[size="7"] { font-size: 24pt; }
  </style>${payload.html || ''}`;
  box.replaceChildren(frame);
}

const loadEngine = () => new Promise((resolve, reject) => {
  if (typeof Calc !== 'undefined') { resolve(); return; }
  const s = document.createElement('script');
  s.src = 'engine.js';
  s.onload = resolve;
  s.onerror = reject;
  document.head.append(s);
});
// Mismo formato que guarda SheetCTRL; engine.js es una copia del suyo y calcula las fórmulas
function restoreBook(d) {
  const wb = { name: d.name, styles: d.styles || [{}], names: d.names || {}, sheets: [] };
  for (const s of d.sheets) {
    const sh = { ...newSheetData(s.name), hidden: s.hidden };
    for (const [r, c, v, f, st] of s.cells) {
      const x = ensureCell(sh, r, c);
      if (v !== undefined && v !== null) x.v = v;
      if (f !== undefined && f !== null) x.f = f;
      if (st) x.s = st;
    }
    wb.sheets.push(sh);
  }
  return wb;
}
function cellText(calc, wb, si, r, c) {
  const v = calc.safe(si, r, c);
  if (v === undefined || v === null) return '';
  if (typeof v === 'object') return v.e ?? '';
  if (typeof v === 'boolean') return v ? 'VERDADERO' : 'FALSO';
  if (typeof v !== 'number') return String(v);
  const nf = wb.styles[getCell(wb.sheets[si], r, c)?.s || 0]?.nf;
  return formatNumber(v, nf).text;
}
const colLabel = (c) => {
  let out = '';
  for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) out = String.fromCharCode(65 + ((n - 1) % 26)) + out;
  return out;
};
function drawBookTable(box, wb, calc, si) {
  const sh = wb.sheets[si];
  const rows = [...sh.cells.keys()];
  const lastRow = rows.length ? Math.max(...rows) : -1;
  let lastCol = -1;
  for (const row of sh.cells.values()) for (const c of row.keys()) if (c > lastCol) lastCol = c;
  const nr = Math.min(lastRow + 1, PREVIEW_ROWS);
  const nc = Math.min(lastCol + 1, PREVIEW_COLS);
  const seq = (n) => Array.from({ length: n }, (_, i) => i);
  const visible = wb.sheets.map((s, i) => ({ s, i })).filter((x) => !x.s.hidden);
  box.innerHTML = `
    ${visible.length > 1 ? `<div class="pv-tabs">${visible.map((x) => `<button type="button" class="chip ${x.i === si ? 'on' : ''}" data-si="${x.i}">${esc(x.s.name)}</button>`).join('')}</div>` : ''}
    ${nr && nc ? `<div class="pv-scroll"><table class="pv-table">
      <thead><tr><th></th>${seq(nc).map((c) => `<th>${colLabel(c)}</th>`).join('')}</tr></thead>
      <tbody>${seq(nr).map((r) => `<tr><th>${r + 1}</th>${seq(nc).map((c) => `<td>${esc(cellText(calc, wb, si, r, c))}</td>`).join('')}</tr>`).join('')}</tbody>
    </table></div>` : '<p class="pv-msg">Esta hoja está vacía.</p>'}
    ${lastRow >= PREVIEW_ROWS || lastCol >= PREVIEW_COLS ? `<p class="pv-note">Se ven las primeras ${PREVIEW_ROWS} filas y ${PREVIEW_COLS} columnas.</p>` : ''}`;
  box.querySelectorAll('[data-si]').forEach((b) => b.addEventListener('click', () => drawBookTable(box, wb, calc, Number(b.dataset.si))));
}
async function sheetPreview(box, payload) {
  await loadEngine();
  const wb = restoreBook(payload);
  const first = Math.max(0, wb.sheets.findIndex((s) => !s.hidden));
  drawBookTable(box, wb, new Calc(wb), first);
}

const loadScript = (src) => new Promise((resolve, reject) => {
  const el = document.createElement('script');
  el.src = src;
  el.onload = resolve;
  el.onerror = reject;
  document.head.append(el);
});
async function loadPdfjs() {
  if (!window.pdfjsLib) await loadScript(PDFJS_SRC);
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER;
  return window.pdfjsLib;
}
// El PDF se dibuja página a página con pdf.js: el visor del navegador no funciona dentro de la app
// (iOS no lo muestra en un marco y la política de seguridad bloquea el de Chrome). Sin eval por la CSP.
// Zoom como en BingAPP: pellizco, doble toque y − / +. Solo las páginas a la vista se vuelven a dibujar
// con más resolución (el iPhone limita la memoria de los lienzos); las demás se quedan a la normal.
let activePdf = null;
async function pdfPreview(box, bytes) {
  activePdf?.destroy();
  const pdf = await (await loadPdfjs()).getDocument({ data: bytes.slice(0), isEvalSupported: false }).promise;
  activePdf = pdf;
  if (!box.isConnected) return;
  box.innerHTML = '<div class="pv-pdf"><div class="pv-pages"></div></div>';
  const scroller = box.firstElementChild;
  const inner = scroller.firstElementChild;
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pages = [];
  for (let n = 1; n <= Math.min(pdf.numPages, MAX_PDF_PAGES); n += 1) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', `Página ${n} de ${pdf.numPages}`);
    inner.append(canvas);
    pages.push({ page: await pdf.getPage(n), canvas, w: 0 });
  }
  if (pdf.numPages > MAX_PDF_PAGES) inner.insertAdjacentHTML('beforeend', `<p class="pv-note">Se ven las primeras ${MAX_PDF_PAGES} páginas de ${pdf.numPages}. Descárgalo para ver el resto.</p>`);
  // 600 si aún no tiene tamaño (abriéndose)
  const baseWidth = () => Math.min(Math.max(scroller.clientWidth, 600) * ratio, 1200);
  const draw = async (p, width) => {
    width = Math.round(width);
    if (p.w === width) return;
    const vp = p.page.getViewport({ scale: width / p.page.getViewport({ scale: 1 }).width });
    const off = document.createElement('canvas'); // se dibuja aparte para que la página no parpadee
    off.width = Math.round(vp.width);
    off.height = Math.round(vp.height);
    await p.page.render({ canvasContext: off.getContext('2d'), viewport: vp }).promise;
    p.canvas.width = off.width;
    p.canvas.height = off.height;
    p.canvas.getContext('2d').drawImage(off, 0, 0);
    p.w = width;
  };
  let gen = 0;
  const zoom = setupZoom(box.closest('.preview-sheet')?.querySelector('.preview-head'), scroller, inner, () => refresh());
  const refresh = async () => {
    const my = ++gen;
    const view = scroller.getBoundingClientRect();
    for (const p of pages) {
      if (my !== gen || !box.isConnected) return;
      const r = p.canvas.getBoundingClientRect();
      const near = r.bottom > view.top - view.height / 2 && r.top < view.bottom + view.height / 2;
      await draw(p, near && zoom.z > 1 ? Math.max(baseWidth(), Math.min(scroller.clientWidth * zoom.z * ratio, 3000)) : baseWidth());
    }
  };
  await refresh(); // primera vez: todas a la resolución normal (o a la del zoom si ya se ha ampliado)
  let idle = 0;
  scroller.addEventListener('scroll', () => {
    if (zoom.z <= 1) return;
    clearTimeout(idle);
    idle = setTimeout(refresh, 200);
  }, { passive: true });
}

// Zoom (como BingAPP y PayCTRL): pellizco con dos dedos centrado donde se pellizca, doble toque
// (100 % ↔ 250 %) y botones − / +. Al parar, `onSettle` vuelve a dibujar con más resolución.
function setupZoom(head, box, inner, onSettle) {
  const MIN = 1, MAX = 5;
  const state = { z: 1 };
  let settle = 0;
  const ctl = document.createElement('span');
  ctl.className = 'pv-zoom';
  ctl.setAttribute('role', 'group');
  ctl.setAttribute('aria-label', 'Zoom');
  ctl.innerHTML = '<button type="button" data-z="out" aria-label="Reducir">−</button><span class="pv-zoom-val">100 %</span><button type="button" data-z="in" aria-label="Ampliar">+</button>';
  head?.append(ctl);
  const label = ctl.querySelector('.pv-zoom-val');
  const apply = (nz, cx = box.clientWidth / 2, cy = box.clientHeight / 2) => {
    nz = Math.min(MAX, Math.max(MIN, nz));
    if (Math.abs(nz - state.z) < 0.001) return;
    const ox = box.scrollLeft + cx, oy = box.scrollTop + cy;
    const k = nz / state.z;
    state.z = nz;
    inner.style.width = `${nz * 100}%`;
    box.classList.toggle('zoomed', nz > 1.001);
    box.scrollLeft = ox * k - cx;
    box.scrollTop = oy * k - cy;
    label.textContent = `${Math.round(nz * 100)} %`;
    clearTimeout(settle);
    settle = setTimeout(onSettle, 250);
  };
  const local = (x, y) => { const r = box.getBoundingClientRect(); return [x - r.left, y - r.top]; };
  ctl.querySelector('[data-z="in"]').addEventListener('click', () => apply(state.z + 0.5));
  ctl.querySelector('[data-z="out"]').addEventListener('click', () => apply(state.z - 0.5));
  box.addEventListener('dblclick', (e) => apply(state.z > 1 ? 1 : 2.5, ...local(e.clientX, e.clientY)));
  let pinch = null, lastTap = 0, moved = false;
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  const mid = (t) => local((t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2);
  box.addEventListener('touchstart', (e) => {
    moved = false;
    if (e.touches.length === 2) pinch = { d: dist(e.touches), z: state.z };
  }, { passive: true });
  box.addEventListener('touchmove', (e) => {
    moved = true;
    if (e.touches.length !== 2 || !pinch) return;
    e.preventDefault();
    apply(pinch.z * dist(e.touches) / pinch.d, ...mid(e.touches));
  }, { passive: false });
  box.addEventListener('touchend', (e) => {
    if (e.touches.length < 2) pinch = null;
    if (e.touches.length || e.changedTouches.length !== 1 || moved) return;
    const now = Date.now();
    if (now - lastTap < 300) {
      e.preventDefault();
      const t = e.changedTouches[0];
      apply(state.z > 1 ? 1 : 2.5, ...local(t.clientX, t.clientY));
      lastTap = 0;
    } else lastTap = now;
  });
  // Con trackpad o ratón: ctrl/⌘ + rueda (también el pellizco del trackpad) amplía donde está el puntero
  box.addEventListener('wheel', (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    apply(state.z * Math.exp(-e.deltaY / 200), ...local(e.clientX, e.clientY));
  }, { passive: false });
  return state;
}

async function filePreview(box, file, bytes) {
  const type = previewType(file);
  const ext = fileExt(file);
  const mime = file.mime || EXT_MIME[ext] || '';
  if (type === 'image') {
    // Con el mismo zoom que los PDF; una imagen no hace falta volver a dibujarla al ampliar
    box.innerHTML = '<div class="pv-pdf pv-image"><div class="pv-pages"></div></div>';
    const img = new Image();
    img.className = 'pv-img';
    img.alt = file.name;
    img.onerror = () => { box.innerHTML = '<p class="pv-msg">No se puede mostrar esta imagen.</p>'; };
    img.src = blobUrl(bytes, mime || `image/${ext}`);
    box.querySelector('.pv-pages').append(img);
    setupZoom(box.closest('.preview-sheet')?.querySelector('.preview-head'), box.firstElementChild, box.querySelector('.pv-pages'), () => {});
  } else if (type === 'pdf') {
    await pdfPreview(box, bytes);
  } else if (type === 'video' || type === 'audio') {
    box.innerHTML = `<${type} class="pv-media" controls playsinline src="${blobUrl(bytes, mime || `${type}/${ext}`)}"></${type}>`;
  } else if (type === 'text') {
    const text = new TextDecoder().decode(bytes);
    const cut = text.length > PREVIEW_TEXT_CHARS;
    box.innerHTML = `<pre class="pv-text">${esc(cut ? text.slice(0, PREVIEW_TEXT_CHARS) : text)}</pre>${cut ? '<p class="pv-note">Se ve solo el principio.</p>' : ''}`;
  } else {
    box.innerHTML = `<div class="pv-msg">${icon('file', 40)}<p>No hay vista previa de este tipo de archivo.</p></div>`;
  }
}

async function showPreview(box, file) {
  const stale = () => !box.isConnected;
  try {
    const bytes = await fileBytes(file, (p) => { if (!stale()) box.innerHTML = `<p class="pv-msg">Cargando… ${Math.round(p * 100)} %</p>`; });
    if (stale()) return;
    if (file.kind === 'text') textPreview(box, JSON.parse(new TextDecoder().decode(bytes)));
    else if (file.kind === 'sheet') await sheetPreview(box, JSON.parse(new TextDecoder().decode(bytes)));
    else await filePreview(box, file, bytes);
  } catch (err) {
    console.error(err);
    if (!stale()) box.innerHTML = `<p class="pv-msg">No se ha podido cargar la vista previa.<br>${esc(Cloud.errorText(err))}</p>`;
  }
}

function openActions(file) {
  if (!file) return;
  const k = kindOf(file);
  const actions = file.trashed
    ? [['restore', 'restore', 'Recuperar'], ['purge', 'trash', 'Borrar', 'danger']]
    : [
        ...(k.url ? [['app', 'open', `Abrir en ${k.app}`]] : [
          ...(previewType(file) === 'pdf' ? [['split', 'cut', 'Dividir en SplitCTRL']] : []),
          ['download', 'save', 'Descargar'],
        ]),
        ['trash', 'trash', 'Borrar', 'danger'],
      ];
  releasePreview();
  const back = newSheet();
  back.innerHTML = `
    <div class="sheet preview-sheet" role="dialog" aria-modal="true" aria-label="Archivo">
      <div class="preview-head">
        <span class="file-icon ${k.cls}">${icon(k.icon, 20)}</span>
        <div>
          <h2 class="sheet-title">${esc(file.name)}</h2>
          <p class="small muted">${k.label} · ${fmtDate(file.upd)} · ${fmtSize(file.bytes)}</p>
        </div>
      </div>
      <div class="preview" id="preview"><p class="pv-msg">Cargando…</p></div>
      <div class="action-list">
        ${actions.map(([id, ic, label, cls]) => `<button type="button" class="action ${cls || ''}" data-a="${id}">${icon(ic, 20)}${label}</button>`).join('')}
        <button type="button" class="action" data-close>Cerrar</button>
      </div>
    </div>`;
  back.querySelector('[data-close]').addEventListener('click', closeSheet);
  back.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
    track(`/archivo/${b.dataset.a}`);
    runAction(b.dataset.a, file, k);
  }));
  track('/archivo/vista-previa');
  showPreview($('preview'), file);
}

async function runAction(action, file, k) {
  if (action === 'app' || action === 'split') {
    closeSheet();
    window.open(`${action === 'split' ? SPLIT_URL : k.url}?open=${encodeURIComponent(file.id)}`, '_blank', 'noopener');
    return;
  }
  if (action === 'purge') { confirmPurge(file); return; }
  closeSheet();
  try {
    if (action === 'download') {
      toast('Descargando…', { stay: true });
      const bytes = await fileBytes(file, (p) => toast(`Descargando… ${Math.round(p * 100)} %`, { stay: true }));
      await deliver(new Blob([bytes], { type: file.mime || 'application/octet-stream' }), file.name);
    } else {
      await Cloud[action](file.id);
      toast(action === 'trash' ? 'Movido a la papelera' : 'Recuperado');
    }
    await refresh();
  } catch (err) {
    toast(Cloud.errorText(err), { warn: true });
  }
}

function confirmPurge(file) {
  const back = newSheet(true);
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Borrar para siempre">
      <h2 class="sheet-title">¿Borrar «${esc(file.name)}»?</h2>
      <p class="small muted">Desaparece de la nube y no se puede recuperar.</p>
      <div class="sheet-actions">
        <button class="ghost-btn" type="button" data-close>Cancelar</button>
        <button class="danger-btn" type="button" id="purge-ok">Borrar</button>
      </div>
    </div>`;
  back.querySelector('[data-close]').addEventListener('click', closeSheet);
  back.querySelector('#purge-ok').addEventListener('click', async () => {
    closeSheet();
    try { await Cloud.purge(file.id); await refresh(); } catch (err) { toast(Cloud.errorText(err), { warn: true }); }
  });
}

async function deliver(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  if (isTouch && navigator.canShare?.({ files: [file] })) { // en móvil, abre «Guardar en Archivos» y compañía
    $('toast').hidden = true;
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
  toast(`Descargado: ${name}`);
}

async function uploadFiles(list) {
  if (!Cloud.account) return;
  let done = 0;
  for (const file of list) {
    try {
      toast(`Subiendo ${file.name}…`, { stay: true });
      await Cloud.put({
        id: newId(), kind: 'file', name: file.name, mime: file.type, upd: Date.now(), bytes: await file.arrayBuffer(),
        onProgress: (p) => toast(`Subiendo ${file.name}… ${Math.round(p * 100)} %`, { stay: true }),
      });
      done += 1;
    } catch (err) {
      toast(`${file.name}: ${Cloud.errorText(err)}`, { warn: true });
      await refresh();
      return;
    }
  }
  track('/subir');
  toast(done === 1 ? 'Subido' : `${done} archivos subidos`);
  await refresh();
}
$('file-open').addEventListener('change', (e) => {
  const list = [...e.target.files];
  e.target.value = '';
  if (list.length) uploadFiles(list);
});
// Arrastrar archivos a la ventana (escritorio)
document.addEventListener('dragover', (e) => { e.preventDefault(); if (Cloud.account) document.body.classList.add('drop-on'); });
document.addEventListener('dragleave', (e) => { if (!e.relatedTarget) document.body.classList.remove('drop-on'); });
document.addEventListener('drop', (e) => {
  e.preventDefault();
  document.body.classList.remove('drop-on');
  const list = [...(e.dataTransfer?.files || [])];
  if (list.length) uploadFiles(list);
});

// Otro dispositivo o las otras apps pueden haber cambiado la nube
document.addEventListener('visibilitychange', () => { if (!document.hidden) refresh(); });
setInterval(() => { if (!document.hidden) refresh(); }, REFRESH_MS);

// ---------- Menú ⋯ ----------

const MENU = [
  { label: 'Cuenta', icon: 'user', run: () => openAccountSheet() },
  { label: 'Opciones de visualización', icon: 'palette', run: () => openDisplaySheet() },
  { label: 'Instrucciones de uso', icon: 'help', run: () => openHelpSheet() },
  { label: 'Información', icon: 'info', run: () => openInfoSheet() },
];

function openMenu() {
  const menu = $('menu');
  const items = MENU.filter((m) => m.label !== 'Cuenta' || Cloud.account);
  menu.innerHTML = items.map((m, i) =>
    `<button class="menu-item" role="menuitem" data-i="${i}">${icon(m.icon, 20)}<span>${m.label}</span></button>`).join('');
  menu.querySelectorAll('.menu-item').forEach((b) => b.addEventListener('click', () => {
    closeMenu();
    trackLabel(items[b.dataset.i].label);
    items[b.dataset.i].run();
  }));
  const r = $('menu-btn').getBoundingClientRect();
  menu.style.top = `${r.bottom + 6}px`;
  menu.style.right = `${Math.max(8, window.innerWidth - r.right)}px`;
  menu.hidden = false;
  $('menu-btn').setAttribute('aria-expanded', 'true');
}
function closeMenu() {
  $('menu').hidden = true;
  $('menu-btn').setAttribute('aria-expanded', 'false');
}
$('menu-btn').addEventListener('click', (e) => {
  e.stopPropagation();
  if ($('menu').hidden) openMenu();
  else closeMenu();
});
document.addEventListener('click', (e) => {
  if (!$('menu').hidden && !e.target.closest('#menu')) closeMenu();
});
window.addEventListener('resize', closeMenu);

function openAccountSheet() {
  const back = newSheet(true);
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Cuenta">
      <h2 class="sheet-title">Cuenta</h2>
      <p class="small">Has entrado como <b>${esc(Cloud.account.username)}</b>.</p>
      <p class="small muted">Para que TextCTRL y SheetCTRL guarden aquí, entra con este mismo usuario desde su menú ⋯ → Nube. Al salir, tus archivos siguen en la nube.</p>
      <div class="sheet-actions">
        <button class="ghost-btn" type="button" data-close>Cerrar</button>
        <button class="done-btn" type="button" id="logout">Salir</button>
      </div>
    </div>`;
  back.querySelector('[data-close]').addEventListener('click', closeSheet);
  back.querySelector('#logout').addEventListener('click', () => { Cloud.logout(); showFiles(); });
}

// ---------- Instrucciones de uso ----------
const HELP = [
  { icon: 'user', title: 'Primeros pasos', items: [
    '<b>Instálala en el móvil</b> para abrirla como una app más: en el iPhone o iPad, desde Safari, botón Compartir › <b>Añadir a pantalla de inicio</b>; en Android, desde Chrome, menú de los tres puntos › <b>Instalar aplicación</b>. En el ordenador funciona en el navegador.',
    'La primera vez, <b>Crear cuenta</b> con un usuario, una contraseña y la <b>clave de registro</b>; después, <b>Entrar</b> con el mismo usuario en cada dispositivo.',
    'Todo se cifra con tu contraseña <b>antes de salir del dispositivo</b>, también los nombres. Por eso la contraseña <b>no se puede recuperar</b>: guárdala bien.',
  ] },
  { icon: 'doc', title: 'Documentos de TextCTRL y SheetCTRL', items: [
    'En <b>TextCTRL</b> y <b>SheetCTRL</b>, entra con el mismo usuario desde <b>⋯ › Nube</b>: sus documentos y hojas se guardan aquí y quedan iguales en todos tus dispositivos.',
    'Toca un documento para verlo y pulsa <b>Abrir en TextCTRL</b> o <b>Abrir en SheetCTRL</b> para editarlo en su app.',
    'Toca un PDF y pulsa <b>Dividir en SplitCTRL</b> para separarlo en varios archivos. Si allí eliges guardar en CloudCTRL, los recortes aparecen aquí, cifrados.',
    'Si se edita lo mismo en dos dispositivos a la vez, se guardan las dos versiones («(otra versión)») para que no se pierda nada.',
  ] },
  { icon: 'upload', title: 'Subir y ver archivos', items: [
    '<b>Subir archivo</b> guarda cualquier archivo (fotos, PDF, música, vídeo…) de hasta 36 MB; en el ordenador también puedes arrastrarlo a la ventana.',
    'Toca un archivo para ver una vista previa (imágenes, PDF, audio, vídeo y texto) y descargarlo, o moverlo a la papelera.',
    'En los PDF y las imágenes puedes hacer <b>zoom</b>: pellizca con dos dedos, toca dos veces o usa <b>−</b> y <b>+</b> (en el ordenador, también ctrl o ⌘ con la rueda).',
    'Arriba, los filtros <b>Todo</b>, <b>Textos</b>, <b>Hojas</b> y <b>Archivos</b>, y el buscador, ayudan a encontrar lo que buscas.',
  ] },
  { icon: 'trash', title: 'Papelera y espacio', items: [
    'Lo que eliminas va a la <b>Papelera</b>, donde puedes recuperarlo; a los <b>30 días</b> se borra solo.',
    'La barra de arriba muestra el espacio usado de los <b>200 MB</b> de tu cuenta.',
    '<b>⋯ › Cuenta</b> permite salir en este dispositivo; tus archivos siguen en la nube.',
  ] },
  { icon: 'palette', title: 'Visualización', items: [
    '<b>⋯ › Opciones de visualización</b>: modo oscuro, claro o automático y el estilo: <b>Apple</b> (por defecto, fondo liso y colores del sistema) u <b>OmT</b> (el de siempre, con fondos de color a elegir).',
  ] },
];
const helpOpen = new Set();
function openHelpSheet() {
  const back = newSheet();
  back.innerHTML = `
    <div class="sheet help-sheet" role="dialog" aria-modal="true" aria-label="Instrucciones de uso">
      <h2 class="sheet-title">Instrucciones de uso</h2>
      <p class="muted small">Toca cada apartado para ver cómo funciona.</p>
      <div class="help-list">${HELP.map((h, i) => `
        <details class="help-sec" data-h="${i}" ${helpOpen.has(i) ? 'open' : ''}>
          <summary><span class="help-icon">${icon(h.icon, 20)}</span><b>${h.title}</b><span class="help-chev">${icon('chevron', 18)}</span></summary>
          <ul>${h.items.map((t) => `<li>${t}</li>`).join('')}</ul>
        </details>`).join('')}
      </div>
      <div class="sheet-actions"><button class="done-btn" type="button">Listo</button></div>
    </div>`;
  back.querySelector('.done-btn').addEventListener('click', closeSheet);
  back.querySelectorAll('.help-sec').forEach((d) => d.addEventListener('toggle', () => {
    const i = Number(d.dataset.h);
    if (d.open) helpOpen.add(i); else helpOpen.delete(i);
  }));
}

function openInfoSheet() {
  const back = newSheet(true);
  back.innerHTML = `
    <div class="sheet" role="dialog" aria-modal="true" aria-label="Información">
      <span class="install-logo">${logoSVG(56)}</span>
      <h2 class="sheet-title">CloudCTRL</h2>
      <p class="small muted">Versión ${APP_VERSION} · by OmT Finance</p>
      <p class="small">Tu nube privada. Reúne los documentos de TextCTRL, las hojas de SheetCTRL y los archivos que subas, y los mantiene iguales en todos tus dispositivos.</p>
      <p class="small muted">Todo se cifra en tu dispositivo con tu contraseña antes de subirse, también los nombres. Nadie más puede leerlo, y por eso la contraseña no se puede recuperar.</p>
      <div class="sheet-actions"><button type="button" class="done-btn" data-close>Cerrar</button></div>
    </div>`;
  back.querySelector('[data-close]').addEventListener('click', closeSheet);
}

// ---------- Hojas ----------

function closeSheet() {
  document.querySelector('.sheet-backdrop')?.remove();
}
function newSheet(center = false) {
  closeSheet();
  const back = document.createElement('div');
  back.className = `sheet-backdrop${center ? ' center' : ''}`;
  document.body.append(back);
  back.addEventListener('click', (e) => { if (e.target === back) closeSheet(); });
  return back;
}

// ---------- Opciones de visualización (modo y fondo) ----------

const WALLS = {
  nube: { name: 'Nube', c: ['236 72 153', '217 70 239', '244 63 94', '249 168 212'] },
  noche: { name: 'Noche', c: ['59 130 246', '100 116 139', '99 102 241', '14 165 233'] },
  alba: { name: 'Alba', c: ['249 115 22', '244 114 182', '251 191 36', '168 85 247'] },
  cielo: { name: 'Cielo', c: ['14 165 233', '56 189 248', '6 182 212', '59 130 246'] },
};
const lightQuery = matchMedia('(prefers-color-scheme: light)');
let display = { theme: 'auto', wall: 'nube', ui: 'apple', ...load(DISPLAY_KEY, {}) };
if (!WALLS[display.wall]) display.wall = 'nube';

function applyDisplay() {
  const light = display.theme === 'light' || (display.theme === 'auto' && lightQuery.matches);
  document.documentElement.dataset.theme = light ? 'light' : 'dark';
  document.documentElement.dataset.wall = display.wall;
  const apple = display.ui !== 'omt'; // estilo Apple por defecto, como UnderCTRL 2.0; OmT es el de siempre
  document.documentElement.dataset.ui = apple ? 'apple' : 'omt';
  document.querySelector('meta[name="theme-color"]').setAttribute('content', apple ? (light ? '#f2f2f7' : '#000000') : light ? '#fdf4f9' : '#140a10');
}
lightQuery.addEventListener('change', () => { if (display.theme === 'auto') applyDisplay(); });

function wallPreview(key) {
  const [c1, c2, c3, c4] = WALLS[key].c;
  const light = document.documentElement.dataset.theme === 'light';
  const a = light ? 0.4 : 0.5;
  const base = light ? '#fdf4f9' : '#140a10';
  return `radial-gradient(70% 60% at 15% 10%, rgb(${c1} / ${a}), transparent 70%), radial-gradient(60% 55% at 90% 25%, rgb(${c2} / ${a * 0.8}), transparent 72%),
    radial-gradient(70% 60% at 75% 95%, rgb(${c3} / ${a * 0.85}), transparent 70%), radial-gradient(60% 55% at 5% 85%, rgb(${c4} / ${a * 0.8}), transparent 72%), ${base}`;
}

function openDisplaySheet() {
  const back = newSheet();
  const draw = () => {
    back.innerHTML = `
      <div class="sheet" role="dialog" aria-modal="true" aria-label="Opciones de visualización">
        <h2 class="sheet-title">Opciones de visualización</h2>
        <p class="opt-label">Modo</p>
        <div class="seg" role="group" aria-label="Modo">
          ${[['dark', 'Oscuro'], ['light', 'Claro'], ['auto', 'Automático']].map(([v, l]) =>
            `<button type="button" data-theme-opt="${v}" class="${display.theme === v ? 'on' : ''}" aria-pressed="${display.theme === v}">${l}</button>`).join('')}
        </div>
        <p class="muted small">${display.theme === 'auto' ? 'Sigue el modo claro u oscuro del sistema.' : '&nbsp;'}</p>
        <p class="opt-label">Estilo</p>
        <div class="seg" role="group" aria-label="Estilo">
          ${[['apple', 'Apple'], ['omt', 'OmT']].map(([v, l]) =>
            `<button type="button" data-ui-opt="${v}" class="${(display.ui === 'omt' ? 'omt' : 'apple') === v ? 'on' : ''}" aria-pressed="${(display.ui === 'omt' ? 'omt' : 'apple') === v}">${l}</button>`).join('')}
        </div>
        <p class="muted small">${display.ui === 'omt' ? 'El estilo de siempre, con fondos de color.' : 'Como las apps de Apple: fondo liso, listas agrupadas y colores del sistema.'}</p>
        ${display.ui === 'omt' ? `<p class="opt-label">Fondo</p>
        <div class="walls">
          ${Object.entries(WALLS).map(([k, w]) =>
            `<button type="button" class="wall ${display.wall === k ? 'on' : ''}" data-wall-opt="${k}" style="background:${wallPreview(k)}" aria-pressed="${display.wall === k}">${w.name}</button>`).join('')}
        </div>` : ''}
        <div class="sheet-actions"><button class="done-btn" type="button">Listo</button></div>
      </div>`;
    back.querySelectorAll('[data-theme-opt]').forEach((b) => b.addEventListener('click', () => {
      display.theme = b.dataset.themeOpt;
      save(DISPLAY_KEY, display);
      applyDisplay();
      draw();
    }));
    back.querySelectorAll('[data-ui-opt]').forEach((b) => b.addEventListener('click', () => {
      display.ui = b.dataset.uiOpt;
      save(DISPLAY_KEY, display);
      applyDisplay();
      draw();
    }));
    back.querySelectorAll('[data-wall-opt]').forEach((b) => b.addEventListener('click', () => {
      display.wall = b.dataset.wallOpt;
      save(DISPLAY_KEY, display);
      applyDisplay();
      draw();
    }));
    back.querySelector('.done-btn').addEventListener('click', closeSheet);
  };
  draw();
}

// ---------- Aviso breve ----------

let toastTimer = 0;
function toast(text, { warn = false, stay = false } = {}) {
  const el = $('toast');
  el.textContent = text;
  el.classList.toggle('warn', warn);
  el.hidden = false;
  clearTimeout(toastTimer);
  if (!stay) toastTimer = setTimeout(() => { el.hidden = true; }, warn ? 5000 : 2400);
}

// ---------- Pantalla de inicio ----------
// Sin botón Entrar: se pasa sola a la app con la transición de cristal, como en las demás apps.
// El icono aparece, la nube se dibuja, sube la flecha y lo recorre un brillo; la espera acaba cuando el
// brillo la ha recorrido una vez: si se cambian los tiempos de .lg-shine en styles.css, cambiarlos aquí.
const SHINE_DELAY_MS = 600, SHINE_CYCLE_MS = 2400;
const SPLASH_HOLD_MS = SHINE_DELAY_MS + SHINE_CYCLE_MS * 0.41 + 100;
const SPLASH_OUT_MS = 700;
function enterApp() {
  const body = document.body;
  if (!$('splash') || body.classList.contains('entering')) return;
  body.classList.add('entering');
  setTimeout(() => {
    $('splash').remove();
    body.classList.remove('booting', 'entering');
    maybeShowInstallHint();
  }, SPLASH_OUT_MS);
}
setTimeout(enterApp, SPLASH_HOLD_MS);

// ---------- Aviso: añadir a la pantalla de inicio (solo móvil y tablet) ----------

const ua = navigator.userAgent;
const isIOS = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
const isAndroid = /Android/.test(ua);
const isStandalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const HINT_ICONS = {
  share: '<path d="M12 3.5v11M8 7.5l4-4 4 4"/><path d="M7 10.5H6a1.5 1.5 0 0 0-1.5 1.5v7A1.5 1.5 0 0 0 6 20.5h12a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5h-1"/>',
  more: '<circle cx="12" cy="5.5" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="18.5" r="1.5" fill="currentColor"/>',
  add: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><path d="M12 8.5v7M8.5 12h7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
};
const hintIcon = (name) =>
  `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HINT_ICONS[name]}</svg>`;

function maybeShowInstallHint() {
  if (!(isIOS || isAndroid) || isStandalone()) return;
  if (load(INSTALL_HINT_KEY, null) === 'off') return;
  const steps = isIOS
    ? [
        ['share', 'Pulsa el botón <b>Compartir</b> de Safari (abajo en el iPhone, arriba en el iPad).'],
        ['add', 'Desliza hacia abajo y elige <b>Añadir a pantalla de inicio</b>.'],
        ['check', 'Pulsa <b>Añadir</b>. El icono de CloudCTRL aparecerá junto a tus apps.'],
      ]
    : [
        ['more', 'Pulsa el menú <b>⋮</b> de Chrome, arriba a la derecha.'],
        ['add', 'Elige <b>Añadir a pantalla de inicio</b> o <b>Instalar aplicación</b>.'],
        ['check', 'Confirma con <b>Instalar</b>. El icono de CloudCTRL aparecerá junto a tus apps.'],
      ];
  const back = newSheet(true);
  back.innerHTML = `
    <div class="sheet install-sheet" role="dialog" aria-modal="true" aria-labelledby="install-title">
      <span class="install-logo">${logoSVG(56)}</span>
      <h2 class="sheet-title" id="install-title">Añade CloudCTRL a tu pantalla de inicio</h2>
      <p class="muted small">Así la abrirás como una app más, a pantalla completa y con un solo toque.</p>
      <ol class="install-steps">
        ${steps.map(([ic, text]) => `<li><span class="step-icon">${hintIcon(ic)}</span><span>${text}</span></li>`).join('')}
      </ol>
      <div class="install-footer">
        <label class="no-more"><input type="checkbox" id="install-no-more" /> No mostrar más</label>
        <button class="done-btn" type="button" id="install-ok">Aceptar</button>
      </div>
    </div>`;
  back.querySelector('#install-ok').addEventListener('click', () => {
    if (back.querySelector('#install-no-more').checked) save(INSTALL_HINT_KEY, 'off');
    closeSheet();
  });
}

// ---------- Sin zoom (Safari en iOS ignora user-scalable=no) ----------
document.addEventListener('gesturestart', (e) => e.preventDefault());

// ---------- Service worker ----------
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

applyDisplay();
showFiles();
