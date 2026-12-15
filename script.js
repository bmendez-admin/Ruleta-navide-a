'use strict';

const EXCHANGE_PARTICIPANTS = Object.freeze([
  'Paola Mendez',
  'Bryan Mendez',
  'Carlos Carrillo',
  'Aldair Espinoza',
  'Dafne Mazatan',
  'Mariana Gutiérrez',
  'Diana Barajas',
  'Ricardo Méndez',
  'Alethia Moreno',
  'Vicky González',
  'Victor Contreras',
  'Lorenza Méndez',
  'Dariana Flores',
  'Jennifer Jimenez',
]);

const RAFFLE_GROUPS = Object.freeze({
  general: Object.freeze({
    label: 'General',
    names: Object.freeze([
      'Paola Mendez',
      'Bryan Mendez',
      'Carlos Carrillo',
      'Aldair Espinoza',
      'Dafne Mazatan',
      'Mariana Gutiérrez',
      'Diana Barajas',
      'Alethia Moreno',
      'Vicky González',
      'Victor Contreras',
      'Lorenza Méndez',
    ]),
  }),
  nuevos: Object.freeze({
    label: 'Nuevos ingresos',
    names: Object.freeze(['Dariana Flores', 'Jennifer Jimenez']),
  }),
});

const RAFFLE_GROUP_IDS = Object.keys(RAFFLE_GROUPS);

const CONFIG = {
  storageKey: 'posada-admira-ruleta-v2',
  spinMs: 7500,
  minTurns: 6,
  musicVolume: 0.7,
  musicFadeInMs: 1500,
  tickVolume: 0.08,
  chimeVolume: 0.22,
  segmentColors: [
    { fill: '#4f7330', text: '#ffffff' },
    { fill: '#f0efe9', text: '#262e33' },
    { fill: '#343e44', text: '#ffffff' },
    { fill: '#9b2f45', text: '#ffffff' },
  ],
  separator: 'rgba(251, 176, 64, 0.85)',
  lights: 28,
  videoFolder: 'assets/videos/',
  videoExtension: '.mp4',
  videoDuckVolume: 0.12,
  videoDuckMs: 600,
  videoStartDelayMs: 450,
};

const $ = (selector) => document.querySelector(selector);

const dom = {
  body: document.body,
  wheel: $('#wheel'),
  wheelArea: $('.wheel-area'),
  pointer: $('.pointer'),
  lights: $('.lights'),
  hub: $('#btn-spin'),
  hint: $('#hint'),
  tabs: [...document.querySelectorAll('.mode-tab')],
  views: [...document.querySelectorAll('.panel-view')],
  resets: [...document.querySelectorAll('[data-reset]')],
  rifaGroups: $('#rifa-groups'),
  rifaList: $('#rifa-list'),
  rifaEmpty: $('#rifa-empty'),
  rifaCounter: $('#rifa-counter'),
  ixTurn: $('#ix-turn'),
  ixTurnName: $('#ix-turn-name'),
  pickGiver: $('#btn-pick-giver'),
  randomGiver: $('#btn-random-giver'),
  picker: $('#picker'),
  pickerGrid: $('#picker-grid'),
  pickerProgress: $('#picker-progress'),
  pickerRandom: $('#btn-picker-random'),
  pickerSpin: $('#btn-picker-spin'),
  pickerClose: $('#btn-picker-close'),
  ixList: $('#ix-list'),
  ixEmpty: $('#ix-empty'),
  ixCounter: $('#ix-counter'),
  reveal: $('#reveal'),
  revealCard: $('.reveal-card'),
  revealMedia: $('#reveal-media'),
  revealKicker: $('#reveal-kicker'),
  revealTitle: $('#reveal-title'),
  revealJoiner: $('#reveal-joiner'),
  revealSecond: $('#reveal-second'),
  closeReveal: $('#btn-close-reveal'),
  intro: $('#intro'),
  start: $('#btn-start'),
  mute: $('#btn-mute'),
  fullscreen: $('#btn-fullscreen'),
  music: $('#music'),
  snowBg: $('#snow-bg'),
  snowFg: $('#snow-fg'),
};

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const state = {
  mode: 'rifa',
  raffleGroup: 'general',
  winners: emptyWinners(),
  pairs: [],
  selectedGiver: null,
  pickerOpen: false,
  shuffling: false,
  muted: false,
  started: false,
  spinning: false,
  revealOpen: false,
  rotation: 0,
  entries: [],
};

let musicAvailable = true;
let audioContext = null;
let musicFade = null;
let winnerVideo = null;
let videoStartTimer = null;
let videoDucking = false;
let shuffleTimer = null;
let pendingSwap = null;
let highlightGiver = null;

function emptyWinners() {
  return Object.fromEntries(RAFFLE_GROUP_IDS.map((group) => [group, []]));
}

function randomInt(max) {
  const buffer = new Uint32Array(1);
  window.crypto.getRandomValues(buffer);
  return buffer[0] % max;
}

function randomUnit() {
  return randomInt(1_000_000) / 1_000_000;
}

function uniqueValidNames(list, allowed) {
  if (!Array.isArray(list)) return [];
  return [...new Set(list.filter((name) => allowed.includes(name)))];
}

function sanitizePairs(list) {
  if (!Array.isArray(list)) return [];
  const givers = new Set();
  const receivers = new Set();
  return list.filter((pair) => {
    const valid =
      pair &&
      EXCHANGE_PARTICIPANTS.includes(pair.giver) &&
      EXCHANGE_PARTICIPANTS.includes(pair.receiver) &&
      pair.giver !== pair.receiver &&
      !givers.has(pair.giver) &&
      !receivers.has(pair.receiver);
    if (valid) {
      givers.add(pair.giver);
      receivers.add(pair.receiver);
    }
    return valid;
  });
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(CONFIG.storageKey) ?? 'null');
    if (!saved) return;
    const savedWinners = saved.winners && typeof saved.winners === 'object' ? saved.winners : {};
    state.winners = Object.fromEntries(
      RAFFLE_GROUP_IDS.map((group) => [
        group,
        uniqueValidNames(savedWinners[group], RAFFLE_GROUPS[group].names),
      ]),
    );
    state.pairs = sanitizePairs(saved.pairs);
    state.muted = saved.muted === true;
    state.mode = saved.mode === 'intercambio' ? 'intercambio' : 'rifa';
    state.raffleGroup = RAFFLE_GROUP_IDS.includes(saved.raffleGroup)
      ? saved.raffleGroup
      : 'general';
  } catch {
    state.winners = emptyWinners();
    state.pairs = [];
  }
}

function saveState() {
  try {
    localStorage.setItem(
      CONFIG.storageKey,
      JSON.stringify({
        winners: state.winners,
        pairs: state.pairs,
        muted: state.muted,
        mode: state.mode,
        raffleGroup: state.raffleGroup,
      }),
    );
  } catch {
    return;
  }
}

function raffleGroup() {
  return RAFFLE_GROUPS[state.raffleGroup];
}

function raffleWinners(group = state.raffleGroup) {
  return state.winners[group];
}

function rifaPool(group = state.raffleGroup) {
  const winners = raffleWinners(group);
  return RAFFLE_GROUPS[group].names.filter((name) => !winners.includes(name));
}

function pendingGivers() {
  const given = new Set(state.pairs.map((pair) => pair.giver));
  return EXCHANGE_PARTICIPANTS.filter((name) => !given.has(name));
}

function pendingReceivers() {
  const received = new Set(state.pairs.map((pair) => pair.receiver));
  return EXCHANGE_PARTICIPANTS.filter((name) => !received.has(name));
}

function eligibleReceivers(giver) {
  const receivers = pendingReceivers().filter((name) => name !== giver);
  const otherGivers = pendingGivers().filter((name) => name !== giver);
  if (otherGivers.length === 1 && receivers.includes(otherGivers[0])) {
    return [otherGivers[0]];
  }
  return receivers;
}

function currentEntries() {
  if (state.mode === 'rifa') return rifaPool();
  if (state.selectedGiver) return eligibleReceivers(state.selectedGiver);
  return pendingReceivers();
}

function segmentColor(index, total) {
  const palette = CONFIG.segmentColors;
  let colorIndex = index % palette.length;
  if (total > 1 && index === total - 1 && colorIndex === 0) {
    colorIndex = 2;
  }
  return palette[colorIndex];
}

function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed.trimEnd()}…`;
}

function drawWheel() {
  const canvas = dom.wheel;
  const size = Math.round(canvas.clientWidth * (window.devicePixelRatio || 1));
  if (size === 0) return;
  canvas.width = size;
  canvas.height = size;

  const ctx = canvas.getContext('2d');
  const center = size / 2;
  const radius = center - size * 0.005;
  const entries = state.entries;
  const total = entries.length;

  ctx.clearRect(0, 0, size, size);

  if (total === 0) {
    ctx.fillStyle = '#2a3237';
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  const slice = (Math.PI * 2) / total;
  const hubRadius = radius * 0.24;
  const textSpace = radius - hubRadius - size * 0.07;
  ctx.font = `700 100px Montserrat, system-ui, sans-serif`;
  const widest = Math.max(...entries.map((name) => ctx.measureText(name).width / 100));
  const fontSize = Math.max(
    size * 0.022,
    Math.min(size * 0.046, (radius * slice) / 2.2, textSpace / widest),
  );

  entries.forEach((name, index) => {
    const start = -Math.PI / 2 + index * slice;
    const end = start + slice;
    const color = segmentColor(index, total);

    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radius, start, end);
    ctx.closePath();
    ctx.fillStyle = color.fill;
    ctx.fill();

    ctx.save();
    ctx.translate(center, center);
    ctx.rotate(start + slice / 2);
    ctx.font = `700 ${fontSize}px Montserrat, system-ui, sans-serif`;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color.text;
    const label = fitText(ctx, name, textSpace);
    ctx.fillText(label, radius - size * 0.04, 0);
    ctx.restore();
  });

  if (total > 1) {
    ctx.strokeStyle = CONFIG.separator;
    ctx.lineWidth = size * 0.004;
    entries.forEach((_, index) => {
      const angle = -Math.PI / 2 + index * slice;
      ctx.beginPath();
      ctx.moveTo(center, center);
      ctx.lineTo(center + Math.cos(angle) * radius, center + Math.sin(angle) * radius);
      ctx.stroke();
    });
  }

  ctx.beginPath();
  ctx.arc(center, center, radius, 0, Math.PI * 2);
  ctx.lineWidth = size * 0.01;
  ctx.strokeStyle = CONFIG.separator;
  ctx.stroke();
}

function applyRotation() {
  dom.wheel.style.transform = `rotate(${state.rotation}rad)`;
}

function indexUnderPointer(rotation, total) {
  const turn = Math.PI * 2;
  const angle = ((-rotation % turn) + turn) % turn;
  return Math.floor(angle / (turn / total)) % total;
}

function refreshWheel() {
  state.entries = currentEntries();
  drawWheel();
  applyRotation();
}

function setHint(html) {
  dom.hint.innerHTML = html;
}

function escapeHtml(text) {
  const span = document.createElement('span');
  span.textContent = text;
  return span.innerHTML;
}

function updateHint() {
  if (state.mode === 'rifa') {
    const remaining = rifaPool().length;
    const label = escapeHtml(raffleGroup().label);
    if (remaining === 0) {
      setHint(`<strong>${label}</strong> · ¡Sección completa! Todos tienen regalo.`);
    } else {
      setHint(
        `<strong>${label}</strong> · Quedan <strong>${remaining}</strong> por ganar · presiona <strong>Girar</strong>`,
      );
    }
    return;
  }

  if (pendingGivers().length === 0) {
    setHint('¡Intercambio completo! Felices fiestas.');
  } else if (!state.selectedGiver) {
    setHint('Presiona <strong>Girar</strong> para elegir quién regala.');
  } else {
    setHint(
      `Regala <strong>${escapeHtml(state.selectedGiver)}</strong> · presiona <strong>Girar</strong>`,
    );
  }
}

function isBusy() {
  return state.spinning || state.revealOpen || state.shuffling;
}

function canSpin() {
  if (!state.started || isBusy() || state.pickerOpen) return false;
  if (state.mode === 'rifa') return rifaPool().length > 0;
  return Boolean(state.selectedGiver) && state.entries.length > 0;
}

function canOpenPicker() {
  if (!state.started || isBusy() || state.pickerOpen) return false;
  return state.mode === 'intercambio' && pendingGivers().length > 0;
}

function updateControls() {
  const busy = isBusy() || state.pickerOpen;
  dom.hub.disabled = !(canSpin() || (canOpenPicker() && !state.selectedGiver));
  dom.tabs.forEach((tab) => {
    tab.disabled = busy;
  });
  dom.resets.forEach((button) => {
    button.disabled = busy;
  });
  const pending = pendingGivers();
  dom.pickerGrid.querySelectorAll('.picker-option').forEach((option) => {
    option.disabled = state.shuffling;
  });
  dom.randomGiver.disabled = busy || pending.length === 0;
  dom.pickGiver.disabled = busy || pending.length === 0;
  dom.pickerRandom.disabled = state.shuffling || pending.length === 0;
  dom.pickerSpin.disabled = state.shuffling || !state.selectedGiver;
  dom.pickerClose.disabled = state.shuffling;
  dom.rifaGroups.querySelectorAll('button').forEach((button) => {
    button.disabled = busy;
  });
  document.querySelectorAll('.restore-btn').forEach((button) => {
    button.disabled = busy;
  });
}

function buildRaffleGroups() {
  dom.rifaGroups.replaceChildren(
    ...RAFFLE_GROUP_IDS.map((group) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'segment-option';
      option.dataset.group = group;
      option.setAttribute('role', 'radio');
      const label = document.createElement('span');
      label.className = 'segment-label';
      label.textContent = RAFFLE_GROUPS[group].label;
      const count = document.createElement('span');
      count.className = 'segment-count';
      count.setAttribute('aria-hidden', 'true');
      option.append(label, count);
      option.addEventListener('click', () => setRaffleGroup(group));
      return option;
    }),
  );
}

function renderRaffleGroups() {
  dom.rifaGroups.querySelectorAll('.segment-option').forEach((option) => {
    const group = option.dataset.group;
    const selected = group === state.raffleGroup;
    const won = raffleWinners(group).length;
    const total = RAFFLE_GROUPS[group].names.length;
    option.setAttribute('aria-checked', String(selected));
    option.tabIndex = selected ? 0 : -1;
    option.setAttribute(
      'aria-label',
      `${RAFFLE_GROUPS[group].label}, ${won} de ${total} ganadores`,
    );
    option.querySelector('.segment-count').textContent = `${won}/${total}`;
  });
}

function renderRifaPanel() {
  const winners = raffleWinners();
  dom.rifaCounter.textContent = `${winners.length} de ${raffleGroup().names.length}`;
  renderRaffleGroups();
  dom.rifaList.replaceChildren(
    ...winners.map((name) => {
      const item = document.createElement('li');
      const label = document.createElement('span');
      label.className = 'name';
      label.textContent = name;
      const restore = document.createElement('button');
      restore.type = 'button';
      restore.className = 'restore-btn';
      restore.textContent = 'Regresar';
      restore.setAttribute('aria-label', `Regresar a ${name} a la ruleta`);
      restore.addEventListener('click', () => restoreWinner(name));
      item.append(label, restore);
      return item;
    }),
  );
  dom.rifaEmpty.hidden = winners.length > 0;
}

function buildPickerOptions() {
  dom.pickerGrid.replaceChildren(
    ...EXCHANGE_PARTICIPANTS.map((name) => {
      const option = document.createElement('button');
      option.type = 'button';
      option.className = 'picker-option';
      option.dataset.name = name;
      option.setAttribute('role', 'radio');
      option.textContent = name;
      option.addEventListener('click', () => setGiver(name));
      return option;
    }),
  );
}

function renderGiverSelection() {
  const pending = pendingGivers();
  const complete = pending.length === 0;
  dom.ixTurnName.textContent = complete
    ? 'Intercambio completo'
    : (state.selectedGiver ?? 'Nadie elegido');
  dom.ixTurn.classList.toggle('has-giver', Boolean(state.selectedGiver));
  dom.ixTurn.classList.toggle('is-complete', complete);
  dom.ixTurn.classList.toggle('is-shuffling', state.shuffling);
  dom.pickerGrid.querySelectorAll('.picker-option').forEach((option) => {
    option.hidden = !pending.includes(option.dataset.name);
    option.setAttribute('aria-checked', String(state.selectedGiver === option.dataset.name));
  });
  dom.pickerProgress.textContent = `Intercambio · Faltan ${pending.length} por regalar`;
}

function renderIntercambioPanel() {
  dom.ixCounter.textContent = `${state.pairs.length} de ${EXCHANGE_PARTICIPANTS.length}`;

  const givers = pendingGivers();
  if (state.selectedGiver && !givers.includes(state.selectedGiver)) {
    state.selectedGiver = null;
  }
  if (!state.selectedGiver && !state.shuffling && givers.length === 1) {
    state.selectedGiver = givers[0];
  }

  renderGiverSelection();

  const latest = state.revealOpen ? null : highlightGiver;
  if (latest) highlightGiver = null;

  dom.ixList.replaceChildren(
    ...state.pairs
      .map((pair, index) => ({ pair, number: index + 1 }))
      .reverse()
      .map(({ pair, number }) => {
        const item = document.createElement('li');
        item.dataset.n = String(number);
        if (pair.giver === latest) item.classList.add('is-new');
        const label = document.createElement('span');
        label.className = 'name';
        const giver = document.createElement('span');
        giver.className = 'pair-giver';
        giver.textContent = pair.giver;
        const receiver = document.createElement('span');
        receiver.className = 'pair-receiver';
        const arrow = document.createElement('span');
        arrow.className = 'arrow';
        arrow.textContent = '→';
        arrow.setAttribute('aria-hidden', 'true');
        receiver.append(arrow, pair.receiver);
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = ' le regala a ';
        label.append(giver, sr, receiver);
        const undo = document.createElement('button');
        undo.type = 'button';
        undo.className = 'restore-btn';
        undo.textContent = 'Deshacer';
        undo.setAttribute('aria-label', `Deshacer ${pair.giver} le regala a ${pair.receiver}`);
        undo.addEventListener('click', () => undoPair(pair.giver));
        item.append(label, undo);
        return item;
      }),
  );

  dom.ixEmpty.hidden = state.pairs.length > 0;
}

function render() {
  dom.tabs.forEach((tab) => {
    tab.setAttribute('aria-selected', String(tab.dataset.mode === state.mode));
  });
  dom.views.forEach((view) => {
    view.hidden = view.dataset.view !== state.mode;
  });
  renderRifaPanel();
  renderIntercambioPanel();
  refreshWheel();
  updateHint();
  updateControls();
}

function swapWheel() {
  if (prefersReducedMotion) {
    render();
    return;
  }
  pendingSwap?.cancel();
  const animation = dom.wheel.animate(
    [
      { opacity: 1, scale: 1 },
      { opacity: 0, scale: 0.94 },
    ],
    { duration: 180, easing: 'ease-in' },
  );
  pendingSwap = animation;
  animation.onfinish = () => {
    pendingSwap = null;
    render();
    dom.wheel.animate(
      [
        { opacity: 0, scale: 0.94 },
        { opacity: 1, scale: 1 },
      ],
      { duration: 260, easing: 'ease-out' },
    );
  };
}

function setMode(mode) {
  if (state.spinning || state.revealOpen || mode === state.mode) return;
  state.mode = mode;
  saveState();
  swapWheel();
}

function setRaffleGroup(group) {
  if (state.spinning || state.revealOpen || !RAFFLE_GROUP_IDS.includes(group)) return;
  if (group === state.raffleGroup) return;
  state.raffleGroup = group;
  saveState();
  renderRaffleGroups();
  swapWheel();
  revealWheelIfHidden();
}

function handleRaffleGroupKeys(event) {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  if (!step) return;
  event.preventDefault();
  const index = RAFFLE_GROUP_IDS.indexOf(state.raffleGroup);
  const next = RAFFLE_GROUP_IDS[(index + step + RAFFLE_GROUP_IDS.length) % RAFFLE_GROUP_IDS.length];
  setRaffleGroup(next);
  dom.rifaGroups.querySelector(`[data-group="${next}"]`)?.focus();
}

function revealWheelIfHidden() {
  const box = dom.wheel.getBoundingClientRect();
  const visible = box.top >= 0 && box.bottom <= window.innerHeight;
  if (!visible) {
    dom.wheelArea.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'center',
    });
  }
}

function setGiver(name) {
  if (isBusy() || !pendingGivers().includes(name)) return;
  if (state.selectedGiver === name) return;
  state.selectedGiver = name;
  renderGiverSelection();
  updateControls();
  swapWheel();
  if (!state.pickerOpen) revealWheelIfHidden();
}

function pickRandomGiver() {
  if (isBusy() || state.mode !== 'intercambio') return;
  const pending = pendingGivers();
  if (pending.length === 0) return;
  const chosen = pending[randomInt(pending.length)];
  if (pending.length === 1 || prefersReducedMotion) {
    finishRandomGiver(chosen);
    return;
  }

  const delays = [55, 55, 60, 65, 70, 80, 90, 105, 120, 140, 165, 195, 230];
  state.shuffling = true;
  updateControls();
  let previous = state.selectedGiver;
  let step = 0;

  const tick = () => {
    if (step === delays.length) {
      finishRandomGiver(chosen);
      return;
    }
    const isLast = step === delays.length - 1;
    const options = pending.filter((name) => name !== previous && (isLast || name !== chosen));
    const name = isLast ? chosen : (options[randomInt(options.length)] ?? chosen);
    previous = name;
    state.selectedGiver = name;
    renderGiverSelection();
    playTick();
    shuffleTimer = window.setTimeout(tick, delays[step]);
    step += 1;
  };

  tick();
}

function finishRandomGiver(name) {
  window.clearTimeout(shuffleTimer);
  state.shuffling = false;
  state.selectedGiver = null;
  setGiver(name);
  renderGiverSelection();
  updateControls();
  playChime();
  const target = state.pickerOpen ? dom.pickerSpin : dom.hub;
  target.focus({ preventScroll: true });
}

function openPicker() {
  if (!canOpenPicker()) return;
  state.pickerOpen = true;
  renderGiverSelection();
  dom.picker.classList.remove('closing');
  dom.picker.hidden = false;
  updateControls();
  const target =
    dom.pickerGrid.querySelector('.picker-option[aria-checked="true"]:not([hidden])') ??
    dom.pickerGrid.querySelector('.picker-option:not([hidden])');
  window.setTimeout(() => target?.focus({ preventScroll: true }), 50);
}

function closePicker() {
  if (!state.pickerOpen || state.shuffling) return;
  state.pickerOpen = false;
  dom.picker.classList.add('closing');
  updateControls();
  window.setTimeout(
    () => {
      if (state.pickerOpen) return;
      dom.picker.hidden = true;
      dom.picker.classList.remove('closing');
    },
    prefersReducedMotion ? 0 : 250,
  );
  if (!state.spinning) dom.hub.focus({ preventScroll: true });
}

function spinFromPicker() {
  if (!state.pickerOpen || state.shuffling || !state.selectedGiver) return;
  closePicker();
  revealWheelIfHidden();
  spin();
}

function restoreWinner(name) {
  if (state.spinning || state.revealOpen) return;
  state.winners[state.raffleGroup] = raffleWinners().filter((winner) => winner !== name);
  saveState();
  swapWheel();
}

function undoPair(giver) {
  if (state.spinning || state.revealOpen) return;
  state.pairs = state.pairs.filter((pair) => pair.giver !== giver);
  saveState();
  swapWheel();
}

function resetMode(mode) {
  if (state.spinning || state.revealOpen) return;
  const label = mode === 'rifa' ? `la rifa de ${raffleGroup().label}` : 'el intercambio';
  if (!window.confirm(`¿Reiniciar ${label}? Todos regresan a la ruleta.`)) return;
  if (mode === 'rifa') {
    state.winners[state.raffleGroup] = [];
  } else {
    state.pairs = [];
    state.selectedGiver = null;
  }
  saveState();
  swapWheel();
}

function getAudioContext() {
  if (!audioContext) {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context) return null;
    audioContext = new Context();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  return audioContext;
}

function playTick() {
  if (state.muted || CONFIG.tickVolume <= 0) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(1800, now);
  osc.frequency.exponentialRampToValueAtTime(700, now + 0.04);
  gain.gain.setValueAtTime(CONFIG.tickVolume, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.06);
}

function playChime() {
  if (state.muted) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  const notes = [783.99, 987.77, 1174.66, 1567.98];
  notes.forEach((frequency, index) => {
    const start = ctx.currentTime + index * 0.11;
    [1, 2.01].forEach((harmonic, layer) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = frequency * harmonic;
      const peak = CONFIG.chimeVolume * (layer === 0 ? 1 : 0.25);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(peak, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.6);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 1.7);
    });
  });
}

function fadeMusic(target, duration, onDone) {
  cancelAnimationFrame(musicFade);
  const audio = dom.music;
  const from = audio.volume;
  const startTime = performance.now();
  const step = (now) => {
    const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
    audio.volume = Math.min(1, Math.max(0, from + (target - from) * progress));
    if (progress < 1) {
      musicFade = requestAnimationFrame(step);
    } else if (onDone) {
      onDone();
    }
  };
  musicFade = requestAnimationFrame(step);
}

function musicTarget() {
  return videoDucking ? CONFIG.videoDuckVolume : CONFIG.musicVolume;
}

function startMusic() {
  if (!state.started || state.muted || !musicAvailable) return;
  const audio = dom.music;
  if (!audio.paused) return;
  audio.volume = 0;
  const playing = audio.play();
  if (playing && typeof playing.catch === 'function') {
    playing.catch(() => {
      musicAvailable = false;
      markMusicMissing();
    });
  }
  fadeMusic(musicTarget(), CONFIG.musicFadeInMs);
}

function setMusicDucking(active) {
  if (videoDucking === active) return;
  videoDucking = active;
  if (!dom.music.paused) fadeMusic(musicTarget(), CONFIG.videoDuckMs);
}

function markMusicMissing() {
  dom.mute.title = 'No se encontró musica.mp3 en la carpeta (M)';
}

function setMuted(muted) {
  state.muted = muted;
  dom.mute.setAttribute('aria-pressed', String(muted));
  dom.mute.setAttribute('aria-label', muted ? 'Activar música' : 'Silenciar música');
  if (muted) {
    cancelAnimationFrame(musicFade);
    dom.music.pause();
  } else {
    startMusic();
  }
  if (winnerVideo) winnerVideo.element.muted = muted;
  saveState();
}

function videoFileFor(name) {
  const slug = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${CONFIG.videoFolder}${slug}${CONFIG.videoExtension}`;
}

function prepareWinnerVideo(name) {
  discardWinnerVideo();
  const element = document.createElement('video');
  element.className = 'reveal-video';
  element.playsInline = true;
  element.preload = 'auto';
  element.muted = state.muted;
  element.disablePictureInPicture = true;
  element.setAttribute('playsinline', '');
  element.setAttribute('aria-label', `Video para ${name}`);

  const video = { name, element, failed: false };
  element.addEventListener('loadedmetadata', () => {
    if (element.videoWidth > 0 && element.videoHeight > 0) {
      element.style.setProperty('--video-ratio', String(element.videoWidth / element.videoHeight));
    }
    if (winnerVideo === video) showWinnerVideo();
  });
  element.addEventListener('error', () => {
    video.failed = true;
    if (winnerVideo === video) hideWinnerVideo();
  });
  element.addEventListener('play', () => setMusicDucking(true));
  element.addEventListener('pause', () => setMusicDucking(false));

  element.src = videoFileFor(name);
  winnerVideo = video;
}

function attachWinnerVideo() {
  if (!winnerVideo || winnerVideo.failed) return;
  dom.revealMedia.replaceChildren(winnerVideo.element);
  if (winnerVideo.element.readyState >= HTMLMediaElement.HAVE_METADATA) showWinnerVideo();
}

function showWinnerVideo() {
  if (!state.revealOpen || !winnerVideo || winnerVideo.failed) return;
  if (!dom.revealMedia.contains(winnerVideo.element)) return;
  if (!dom.revealMedia.hidden) return;
  dom.revealMedia.hidden = false;
  dom.revealCard.classList.add('has-video');
  window.clearTimeout(videoStartTimer);
  videoStartTimer = window.setTimeout(playWinnerVideo, CONFIG.videoStartDelayMs);
}

function playWinnerVideo() {
  if (!state.revealOpen || !winnerVideo || winnerVideo.failed) return;
  const element = winnerVideo.element;
  const playing = element.play();
  if (playing && typeof playing.catch === 'function') {
    playing.catch(() => {
      if (winnerVideo?.element === element && !winnerVideo.failed) element.controls = true;
    });
  }
}

function hideWinnerVideo() {
  window.clearTimeout(videoStartTimer);
  dom.revealMedia.hidden = true;
  dom.revealMedia.replaceChildren();
  dom.revealCard.classList.remove('has-video');
  setMusicDucking(false);
}

function discardWinnerVideo() {
  window.clearTimeout(videoStartTimer);
  if (winnerVideo) {
    const element = winnerVideo.element;
    winnerVideo = null;
    element.pause();
    element.removeAttribute('src');
    element.load();
    element.remove();
  }
  setMusicDucking(false);
}

function easeOut(t) {
  return 1 - Math.pow(1 - t, 4);
}

function flashPointer() {
  dom.pointer.classList.remove('tick');
  void dom.pointer.offsetWidth;
  dom.pointer.classList.add('tick');
}

function spin() {
  if (state.mode === 'intercambio' && !state.selectedGiver) {
    openPicker();
    return;
  }
  if (pendingSwap) {
    pendingSwap.cancel();
    pendingSwap = null;
    render();
  }
  if (!canSpin()) return;

  const entries = [...state.entries];
  const total = entries.length;
  const winnerIndex = randomInt(total);
  const slice = (Math.PI * 2) / total;
  const target = winnerIndex * slice + slice * (0.15 + randomUnit() * 0.7);
  const turn = Math.PI * 2;
  const current = state.rotation;
  const aligned = (((-target - current) % turn) + turn) % turn;
  const finalRotation = current + (CONFIG.minTurns + randomInt(3)) * turn + aligned;
  const duration = CONFIG.spinMs;

  if (state.mode === 'rifa') prepareWinnerVideo(entries[winnerIndex]);

  state.spinning = true;
  dom.body.classList.add('is-spinning');
  setHint('Girando…');
  updateControls();
  getAudioContext();

  const startTime = performance.now();
  let lastIndex = indexUnderPointer(current, total);

  const frame = (now) => {
    const progress = Math.min(1, Math.max(0, (now - startTime) / duration));
    state.rotation = current + (finalRotation - current) * easeOut(progress);
    applyRotation();

    const index = indexUnderPointer(state.rotation, total);
    if (index !== lastIndex) {
      lastIndex = index;
      playTick();
      flashPointer();
    }

    if (progress < 1) {
      requestAnimationFrame(frame);
    } else {
      state.rotation = finalRotation % turn;
      applyRotation();
      finishSpin(entries[winnerIndex]);
    }
  };

  requestAnimationFrame(frame);
}

function finishSpin(result) {
  state.spinning = false;
  dom.body.classList.remove('is-spinning');

  if (state.mode === 'rifa') {
    state.winners[state.raffleGroup] = [...raffleWinners(), result];
    saveState();
    openReveal({ kicker: '¡Felicidades!', title: result });
    attachWinnerVideo();
  } else {
    const giver = state.selectedGiver;
    state.pairs = [...state.pairs, { giver, receiver: result }];
    highlightGiver = giver;
    state.selectedGiver = null;
    saveState();
    openReveal({ kicker: 'Intercambio de regalos', title: giver, second: result });
  }
}

function openReveal({ kicker, title, second }) {
  state.revealOpen = true;
  dom.revealKicker.textContent = kicker;
  dom.revealTitle.textContent = title;
  const isPair = Boolean(second);
  dom.revealJoiner.hidden = !isPair;
  dom.revealSecond.hidden = !isPair;
  dom.revealSecond.textContent = second ?? '';
  dom.revealCard.classList.toggle('is-pair', isPair);
  dom.revealCard.classList.remove('has-video');
  dom.revealMedia.hidden = true;
  dom.revealMedia.replaceChildren();

  dom.reveal.classList.remove('closing');
  dom.reveal.hidden = false;
  const clone = dom.revealCard.cloneNode(true);
  dom.revealCard.replaceWith(clone);
  dom.revealCard = clone;
  dom.revealKicker = clone.querySelector('#reveal-kicker');
  dom.revealTitle = clone.querySelector('#reveal-title');
  dom.revealJoiner = clone.querySelector('#reveal-joiner');
  dom.revealSecond = clone.querySelector('#reveal-second');
  dom.revealMedia = clone.querySelector('#reveal-media');
  dom.closeReveal = clone.querySelector('#btn-close-reveal');
  dom.closeReveal.addEventListener('click', closeReveal);

  snowFront.start();
  playChime();
  updateControls();
  window.setTimeout(() => dom.closeReveal.focus({ preventScroll: true }), 50);
}

function closeReveal() {
  if (!state.revealOpen) return;
  discardWinnerVideo();
  dom.reveal.classList.add('closing');
  window.setTimeout(
    () => {
      dom.reveal.hidden = true;
      dom.reveal.classList.remove('closing');
      snowFront.stop();
      dom.revealMedia.hidden = true;
      dom.revealMedia.replaceChildren();
      dom.revealCard.classList.remove('has-video');
      state.revealOpen = false;
      swapWheel();
      dom.hub.focus({ preventScroll: true });
    },
    prefersReducedMotion ? 0 : 350,
  );
}

function startShow() {
  if (state.started) return;
  state.started = true;
  getAudioContext();
  startMusic();
  dom.intro.classList.add('closing');
  window.setTimeout(
    () => {
      dom.intro.hidden = true;
      dom.intro.classList.remove('closing');
      updateHint();
      updateControls();
      dom.hub.focus({ preventScroll: true });
    },
    prefersReducedMotion ? 0 : 500,
  );
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen?.();
  } else {
    document.documentElement.requestFullscreen?.().catch(() => {});
  }
}

function createSnow(canvas, { density, speed, size, opacity }) {
  const ctx = canvas.getContext('2d');
  let flakes = [];
  let running = false;
  let rafId = null;
  let width = 0;
  let height = 0;

  const makeFlake = (anywhere) => ({
    x: randomUnit() * width,
    y: anywhere ? randomUnit() * height : -10 - randomUnit() * height * 0.3,
    r: size[0] + randomUnit() * (size[1] - size[0]),
    vy: speed[0] + randomUnit() * (speed[1] - speed[0]),
    sway: randomUnit() * Math.PI * 2,
    swaySpeed: 0.004 + randomUnit() * 0.01,
    alpha: opacity[0] + randomUnit() * (opacity[1] - opacity[0]),
  });

  const resize = () => {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * ratio;
    canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.round(((width * height) / 1_000_000) * density);
    flakes = Array.from({ length: count }, () => makeFlake(true));
  };

  const draw = () => {
    ctx.clearRect(0, 0, width, height);
    flakes.forEach((flake, index) => {
      flake.y += flake.vy;
      flake.sway += flake.swaySpeed;
      flake.x += Math.sin(flake.sway) * 0.6;
      if (flake.y > height + 10) {
        flakes[index] = makeFlake(false);
      }
      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${flake.alpha})`;
      ctx.fill();
    });
    if (running) rafId = requestAnimationFrame(draw);
  };

  return {
    start() {
      if (running) return;
      resize();
      running = true;
      canvas.style.display = 'block';
      rafId = requestAnimationFrame(draw);
    },
    stop() {
      running = false;
      cancelAnimationFrame(rafId);
      ctx.clearRect(0, 0, width, height);
      canvas.style.display = 'none';
    },
    resize() {
      if (running) resize();
    },
  };
}

const snowBack = createSnow(dom.snowBg, {
  density: prefersReducedMotion ? 0 : 55,
  speed: [0.25, 0.8],
  size: [0.8, 2.4],
  opacity: [0.25, 0.6],
});

const snowFront = createSnow(dom.snowFg, {
  density: prefersReducedMotion ? 40 : 260,
  speed: prefersReducedMotion ? [0, 0] : [1.2, 3.4],
  size: [1.5, 5],
  opacity: [0.55, 0.95],
});

function buildLights() {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < CONFIG.lights; index += 1) {
    const angle = (index / CONFIG.lights) * Math.PI * 2 - Math.PI / 2;
    const light = document.createElement('span');
    light.className = 'light';
    light.style.left = `${50 + Math.cos(angle) * 48.6}%`;
    light.style.top = `${50 + Math.sin(angle) * 48.6}%`;
    light.style.animationDelay = `${(index % 4) * -0.6}s`;
    fragment.append(light);
  }
  dom.lights.append(fragment);
}

function bindEvents() {
  dom.hub.addEventListener('click', spin);
  dom.start.addEventListener('click', startShow);
  dom.closeReveal.addEventListener('click', closeReveal);
  dom.tabs.forEach((tab) => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
  dom.rifaGroups.addEventListener('keydown', handleRaffleGroupKeys);
  dom.randomGiver.addEventListener('click', pickRandomGiver);
  dom.pickGiver.addEventListener('click', openPicker);
  dom.pickerRandom.addEventListener('click', pickRandomGiver);
  dom.pickerSpin.addEventListener('click', spinFromPicker);
  dom.pickerClose.addEventListener('click', closePicker);
  dom.picker.addEventListener('click', (event) => {
    if (event.target === dom.picker) closePicker();
  });
  dom.resets.forEach((button) =>
    button.addEventListener('click', () => resetMode(button.dataset.reset)),
  );
  dom.mute.addEventListener('click', () => setMuted(!state.muted));
  dom.fullscreen.addEventListener('click', toggleFullscreen);
  dom.music.addEventListener('error', () => {
    musicAvailable = false;
    markMusicMissing();
  });

  document.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (!state.started) {
      if (event.code === 'Space' || event.key === 'Enter') {
        event.preventDefault();
        startShow();
      }
      return;
    }
    if (event.code === 'Space') {
      event.preventDefault();
      if (state.revealOpen) closeReveal();
      else if (state.pickerOpen) spinFromPicker();
      else spin();
    } else if (event.key === 'Escape' || (event.key === 'Enter' && state.revealOpen)) {
      if (state.revealOpen) {
        event.preventDefault();
        closeReveal();
      } else if (state.pickerOpen) {
        event.preventDefault();
        closePicker();
      }
    } else if (event.key.toLowerCase() === 'm') {
      setMuted(!state.muted);
    } else if (event.key.toLowerCase() === 'f') {
      toggleFullscreen();
    }
  });

  document.addEventListener('keyup', (event) => {
    if (event.code === 'Space') event.preventDefault();
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      drawWheel();
      snowBack.resize();
      snowFront.resize();
    }, 120);
  });
}

function init() {
  loadState();
  buildLights();
  buildRaffleGroups();
  buildPickerOptions();
  bindEvents();
  setMuted(state.muted);
  render();
  snowBack.start();
  dom.snowFg.style.display = 'none';
  dom.start.focus({ preventScroll: true });
  document.fonts?.ready.then(drawWheel);
}

init();