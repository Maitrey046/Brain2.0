// Brain Explorer: wires the side panel and toolbar to the 3D viewer.
import { GROUPS, REGIONS, REGION_BY_ID, PROCESSES, PROCESS_BY_ID } from './data.js';
import { BrainViewer } from './viewer.js';

const $ = (sel) => document.querySelector(sel);
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const STEP_MS = 5600;

const state = { tab: 'regions', region: null, proc: null, step: 0, playing: false };
let viewer = null;
let playTimer = 0;

// ------------------------------------------------------------------ helpers

function announce(msg) {
  const el = $('#status');
  el.textContent = '';
  setTimeout(() => { el.textContent = msg; }, 30);
}

function el(tag, props = {}, ...kids) {
  const n = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') n.className = v;
    else if (k === 'text') n.textContent = v;
    else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (v === true) n.setAttribute(k, '');
    else if (v !== false && v != null) n.setAttribute(k, v);
  }
  for (const kid of kids) if (kid) n.append(kid);
  return n;
}

const swatch = (color, shape = 'dot') => el('span', { class: `swatch swatch--${shape}`, style: `--c:${color}`, 'aria-hidden': 'true' });
const withViewer = (fn) => { if (viewer && viewer.ok) fn(viewer); };

// ------------------------------------------------------------------ regions

function buildRegionList() {
  const host = $('#region-list');
  host.textContent = '';
  for (const g of GROUPS) {
    const items = REGIONS.filter((r) => r.group === g.id);
    const list = el('div', { class: 'chips', role: 'group', 'aria-label': g.title });
    for (const r of items) {
      list.append(el('button', {
        type: 'button', class: 'chip', 'data-region': r.id, 'aria-pressed': 'false',
        style: `--c:${r.color}`, onclick: () => selectRegion(r.id),
      }, swatch(r.color), r.name));
    }
    host.append(el('h2', { class: 'group-title', text: g.title }), list);
  }
}

function renderRegion() {
  const card = $('#region-detail');
  for (const b of document.querySelectorAll('#region-list .chip')) {
    b.setAttribute('aria-pressed', String(b.dataset.region === state.region));
  }
  card.textContent = '';
  const r = REGION_BY_ID[state.region];
  if (!r) {
    card.append(
      el('h2', { text: 'Choose a region' }),
      el('p', { text: 'Click a labelled part of the brain, or pick one from the list above, to see where it is and what it does.' }),
      el('p', { class: 'muted', text: 'Try “Processes” to watch how regions work together.' }),
    );
    return;
  }
  card.style.setProperty('--c', r.color);
  card.append(
    el('h2', { class: 'card__title' }, swatch(r.color), r.name),
    el('h3', { text: 'Where it is' }),
    el('p', { text: r.location }),
    el('h3', { text: 'What it does' }),
    el('ul', {}, ...r.functions.map((f) => el('li', { text: f }))),
  );
  if (r.group === 'deep') {
    card.append(el('p', { class: 'muted', text: 'This structure sits inside the brain, so the outer cortex is made see-through while it is selected.' }));
  }
}

function selectRegion(id) {
  stopPlay();
  state.proc = null;
  state.region = id;
  if (state.tab !== 'regions') setTab('regions', { silent: true });
  withViewer((v) => { v.setProcess(null); v.setSelection(id, { focus: !!id }); });
  renderRegion();
  renderProcessChips();
  if (id) announce(`${REGION_BY_ID[id].name}. ${REGION_BY_ID[id].location}`);
  else announce('Selection cleared.');
}

// ------------------------------------------------------------------ processes

function buildProcessList() {
  const host = $('#process-list');
  host.textContent = '';
  for (const p of PROCESSES) {
    host.append(el('button', {
      type: 'button', class: 'chip chip--process', 'data-process': p.id, 'aria-pressed': 'false',
      style: `--c:${p.color}`, onclick: () => startProcess(p.id),
    }, swatch(p.color, 'bar'), p.name));
  }
}

function renderProcessChips() {
  for (const b of document.querySelectorAll('#process-list .chip')) {
    b.setAttribute('aria-pressed', String(b.dataset.process === state.proc));
  }
}

function renderProcess() {
  renderProcessChips();
  const card = $('#process-detail');
  card.textContent = '';
  const p = PROCESS_BY_ID[state.proc];
  if (!p) {
    card.append(el('h2', { text: 'Choose a process' }), el('p', { text: 'Pick a process to see which regions take part and how signals flow between them.' }));
    return;
  }
  const s = p.steps[state.step];
  const last = state.step === p.steps.length - 1;
  card.style.setProperty('--c', p.color);

  const dots = el('div', { class: 'steps', role: 'group', 'aria-label': 'Steps' });
  p.steps.forEach((st, i) => {
    dots.append(el('button', {
      type: 'button', class: 'step-dot', 'aria-label': `Step ${i + 1}: ${st.title}`,
      'aria-current': i === state.step ? 'step' : 'false',
      onclick: () => goStep(i),
    }, String(i + 1)));
  });

  const playLabel = state.playing ? 'Pause' : last && !state.playing && state.step === p.steps.length - 1 ? 'Replay' : 'Play';
  card.append(
    el('h2', { class: 'card__title' }, swatch(p.color, 'bar'), p.name),
    el('p', { class: 'muted', text: p.summary }),
    dots,
    el('div', { class: 'step', 'aria-live': 'off' },
      el('p', { class: 'step__count', text: `Step ${state.step + 1} of ${p.steps.length}` }),
      el('h3', { text: s.title }),
      el('p', { text: s.text }),
      el('p', { class: 'step__regions' }, el('span', { class: 'muted', text: 'Active: ' }),
        ...s.regions.map((id, i) => el('span', { class: 'tag', style: `--c:${REGION_BY_ID[id].color}` }, swatch(REGION_BY_ID[id].color), REGION_BY_ID[id].name))),
    ),
    el('div', { class: 'player' },
      el('button', { type: 'button', class: 'btn', id: 'btn-prev', disabled: state.step === 0, onclick: () => goStep(state.step - 1) }, 'Back'),
      el('button', { type: 'button', class: 'btn btn--primary', id: 'btn-play', onclick: togglePlay }, playLabel),
      el('button', { type: 'button', class: 'btn', id: 'btn-next', disabled: last, onclick: () => goStep(state.step + 1) }, 'Next'),
    ),
    el('p', { class: 'muted small', text: 'Moving dots and arrows show the direction of signal flow. Pathways are drawn on both sides of the brain; the brain is made see-through so you can follow them.' }),
  );
}

function startProcess(id) {
  stopPlay();
  state.proc = id;
  state.step = 0;
  state.region = null;
  if (state.tab !== 'processes') setTab('processes', { silent: true });
  withViewer((v) => { v.setSelection(null, { focus: false }); v.setProcess(id, 0, { home: true }); });
  renderRegion();
  renderProcess();
  announceStep();
  if (!REDUCED) startPlay();
}

function announceStep() {
  const p = PROCESS_BY_ID[state.proc];
  if (!p) return;
  const s = p.steps[state.step];
  announce(`${p.name}, step ${state.step + 1} of ${p.steps.length}: ${s.title}. ${s.text}`);
}

function goStep(i, { keepPlaying = false } = {}) {
  const p = PROCESS_BY_ID[state.proc];
  if (!p) return;
  const n = Math.max(0, Math.min(p.steps.length - 1, i));
  if (!keepPlaying) stopPlay();
  state.step = n;
  withViewer((v) => v.setProcess(state.proc, n));
  renderProcess();
  announceStep();
  if (!keepPlaying) {
    const focusId = document.activeElement && document.activeElement.id;
    if (focusId) { const again = document.getElementById(focusId); if (again && !again.disabled) again.focus(); }
  }
}

function startPlay() {
  const p = PROCESS_BY_ID[state.proc];
  if (!p) return;
  clearTimeout(playTimer);
  state.playing = true;
  const tick = () => {
    if (!state.playing) return;
    if (state.step >= p.steps.length - 1) { stopPlay(); renderProcess(); return; }
    goStep(state.step + 1, { keepPlaying: true });
    playTimer = setTimeout(tick, STEP_MS);
  };
  playTimer = setTimeout(tick, STEP_MS);
  renderProcess();
}

function stopPlay() {
  clearTimeout(playTimer);
  state.playing = false;
}

function togglePlay() {
  const p = PROCESS_BY_ID[state.proc];
  if (!p) return;
  if (state.playing) { stopPlay(); renderProcess(); }
  else {
    if (state.step >= p.steps.length - 1) { state.step = 0; withViewer((v) => v.setProcess(state.proc, 0)); announceStep(); }
    startPlay();
  }
  const b = $('#btn-play'); if (b) b.focus();
}

// ------------------------------------------------------------------ tabs

function setTab(name, { silent = false, focus = false } = {}) {
  state.tab = name;
  for (const t of ['regions', 'processes']) {
    const tab = $(`#tab-${t}`), pane = $(`#pane-${t}`);
    tab.setAttribute('aria-selected', String(t === name));
    tab.tabIndex = t === name ? 0 : -1;
    pane.hidden = t !== name;
  }
  if (focus) $(`#tab-${name}`).focus();
  if (silent) return;
  if (name === 'processes' && !state.proc) startProcess(PROCESSES[0].id);
  else if (name === 'regions' && state.proc) {
    stopPlay();
    state.proc = null;
    withViewer((v) => { v.setProcess(null); v.setSelection(state.region, { focus: false }); });
    renderProcess();
  }
}

function bindTabs() {
  for (const name of ['regions', 'processes']) {
    $(`#tab-${name}`).addEventListener('click', () => setTab(name));
  }
  $('.tabs').addEventListener('keydown', (e) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const next = e.key === 'ArrowLeft' || e.key === 'Home' ? 'regions' : 'processes';
    setTab(next, { focus: true });
  });
}

// ------------------------------------------------------------------ toolbar & legend

function toggleButton(btn, initial, onChange) {
  const set = (v) => { btn.setAttribute('aria-pressed', String(v)); onChange(v); };
  set(initial);
  btn.addEventListener('click', () => set(btn.getAttribute('aria-pressed') !== 'true'));
}

function wholeBrain() {
  stopPlay();
  state.region = null;
  state.proc = null;
  state.step = 0;
  withViewer((v) => { v.setProcess(null); v.setSelection(null, { focus: false }); v.resetCamera(true); });
  setTab('regions', { silent: true });
  renderRegion();
  renderProcess();
  announce('Whole brain view.');
}

function bindToolbar() {
  toggleButton($('#btn-labels'), true, (v) => withViewer((vw) => vw.setLabelsVisible(v)));
  toggleButton($('#btn-inside'), false, (v) => withViewer((vw) => vw.setInside(v)));
  toggleButton($('#btn-rotate'), false, (v) => withViewer((vw) => vw.setAutoRotate(v)));
  $('#btn-reset').addEventListener('click', () => { withViewer((v) => v.resetCamera(true)); announce('Camera reset.'); });
  $('#btn-whole').addEventListener('click', wholeBrain);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && (state.region || state.proc)) wholeBrain();
  });
}

function buildLegend() {
  const body = $('#legend-body');
  body.append(
    el('h3', { text: 'Regions' }),
    el('ul', { class: 'legend__list' }, ...REGIONS.map((r) => el('li', {}, swatch(r.color), r.name))),
    el('h3', { text: 'Signal pathways' }),
    el('ul', { class: 'legend__list' }, ...PROCESSES.map((p) => el('li', {}, swatch(p.color, 'bar'), p.name))),
    el('p', { class: 'muted small', text: 'Solid colour = region. Glowing line with arrow = pathway. Dimmed regions are not involved in the current step.' }),
  );
  if (window.matchMedia('(min-width: 900px)').matches) $('#legend').open = true;
}

// ------------------------------------------------------------------ startup

async function start() {
  buildRegionList();
  buildProcessList();
  buildLegend();
  bindTabs();
  bindToolbar();
  renderRegion();
  renderProcess();

  viewer = new BrainViewer({
    wrap: $('#stage'),
    canvas: $('#canvas'),
    labelLayer: $('#labels'),
    onPick: (id) => { if (id) selectRegion(id); else if (state.region) selectRegion(null); },
  });
  viewer.onContextLost = () => {
    $('#fallback-reason').textContent = 'The graphics context was lost. Reload the page to restore the 3D view.';
    $('#fallback').hidden = false;
  };
  viewer.onContextRestored = () => { $('#fallback').hidden = true; };

  const res = await viewer.init();
  $('#loading').hidden = true;
  if (!res.ok) {
    $('#fallback').hidden = false;
    if (res.reason) $('#fallback-reason').textContent = `The 3D view couldn’t start (${res.reason}).`;
    $('#hint').hidden = true;
    for (const id of ['btn-labels', 'btn-inside', 'btn-rotate', 'btn-reset']) $('#' + id).disabled = true;
    $('#canvas').hidden = true;
  }
  document.body.dataset.ready = res.ok ? 'true' : 'fallback';
  window.__brain = { viewer, state }; // handy for debugging in the console
}

start().catch((err) => {
  console.error(err);
  $('#loading').hidden = true;
  $('#fallback').hidden = false;
  $('#fallback-reason').textContent = `Something went wrong while starting (${err.message}).`;
  document.body.dataset.ready = 'error';
});
