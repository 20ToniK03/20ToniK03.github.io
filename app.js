/* ============================================================
   CyberGym RPG - app logic (vanilla JS, no build step)
   ============================================================ */
'use strict';

/* ---------- config ---------- */
const CONFIG = {
  GIST_ID: '7af7de39ba64d220bded788acf037252', // секретный gist 20ToniK03
  GITHUB_TOKEN: '',   // fine-grained PAT с правом "Gists: read & write" (нужен для secret gist)
  FILE_NAME: 'data.json',
  CACHE_KEY: 'cybergym_rpg_state_v24',
  API: 'https://api.github.com/gists/',
  BODYWEIGHT_KG: 75    // предполагаемый собственный вес для подтягиваний/брусьев/отжиманий
};

/* ---------- game constants ---------- */
const MUSCLE_ORDER = ['Chest', 'Back', 'Legs', 'Shoulders', 'Arms', 'Core'];
const MUSCLES = {
  Chest:     { ru: 'Грудные', short: 'CHEST',     color: '#00F0FF', lift: 'Жим лёжа',       prep: 'груди' },
  Back:      { ru: 'Спина',   short: 'BACK',      color: '#8A2BE2', lift: 'Становая тяга',  prep: 'спине' },
  Legs:      { ru: 'Ноги',    short: 'LEGS',      color: '#10B981', lift: 'Приседания',     prep: 'ногам' },
  Shoulders: { ru: 'Плечи',   short: 'SHOULDERS', color: '#F59E0B', lift: 'Жим стоя',       prep: 'плечам' },
  Arms:      { ru: 'Руки',    short: 'ARMS',      color: '#EF4444', lift: 'Подъём на бицепс', prep: 'рукам' },
  Core:      { ru: 'Пресс',   short: 'CORE',      color: '#22D3EE', lift: 'Подъём ног',     prep: 'прессу' }
};

// base - вес по умолчанию в логгере; bw - упражнение с собственным весом
const EXERCISES = {
  Chest: [
    { name: 'Жим штанги лёжа', base: 90 },
    { name: 'Жим штанги на наклонной скамье', base: 70 },
    { name: 'Жим гантелей', base: 34 },
    { name: 'Жим гантелей на наклонной', base: 30 },
    { name: 'Жим в хаммере', base: 60 },
    { name: 'Жим в Смите на грудь', base: 60 },
    { name: 'Жим сидя в тренажёре', base: 70 },
    { name: 'Разводка гантелей лёжа', base: 13 },
    { name: 'Сведение рук в кроссовере', base: 12 },
    { name: 'Сведения рук в бабочке', base: 30 },
    { name: 'Отжимания на брусьях', base: 75, bw: true },
    { name: 'Отжимания от пола', base: 75, bw: true },
    { name: 'Отжимания узким хватом', base: 75, bw: true }
  ],
  Back: [
    { name: 'Становая тяга', base: 140 },
    { name: 'Подтягивания', base: 75, bw: true },
    { name: 'Подтягивания с весом', base: 15 },
    { name: 'Подтягивания средним хватом', base: 75, bw: true },
    { name: 'Подтягивания обратным хватом', base: 75, bw: true },
    { name: 'Подтягивания параллельным хватом', base: 75, bw: true },
    { name: 'Австралийские подтягивания', base: 75, bw: true },
    { name: 'Тяга штанги в наклоне', base: 62.5 },
    { name: 'Тяга Т-грифа', base: 40 },
    { name: 'Тяга гантели в наклоне', base: 30 },
    { name: 'Тяга верхнего блока', base: 57 },
    { name: 'Тяга верхнего блока широким хватом', base: 57 },
    { name: 'Тяга верхнего блока узким хватом', base: 60 },
    { name: 'Тяга верхнего блока обратным хватом', base: 57 },
    { name: 'Тяга горизонтального блока', base: 60 },
    { name: 'Шраги с гантелями', base: 24 }
  ],
  Legs: [
    { name: 'Приседания со штангой', base: 110 },
    { name: 'Присед в гакке', base: 55 },
    { name: 'Жим ногами', base: 160 },
    { name: 'Болгарские выпады', base: 20 },
    { name: 'Разгибания ног', base: 8 },
    { name: 'Сгибания ног лёжа', base: 25 },
    { name: 'Румынская тяга со штангой', base: 90 },
    { name: 'Румынская тяга с гантелями', base: 40 },
    { name: 'Подъём на носки стоя', base: 60 },
    { name: 'Подъём на носки сидя', base: 40 },
    { name: 'Подъём на носки в тренажёре', base: 60 }
  ],
  Shoulders: [
    { name: 'Жим штанги стоя', base: 50 },
    { name: 'Жим гантелей сидя', base: 26 },
    { name: 'Жим Арнольда', base: 22 },
    { name: 'Толчковый жим', base: 50 },
    { name: 'Махи гантелями в стороны', base: 12 },
    { name: 'Подъём гантели на бок дельту', base: 12 },
    { name: 'Натяжка обратным хватом', base: 30 }
  ],
  Arms: [
    { name: 'Подъём штанги на бицепс', base: 40 },
    { name: 'Подъём гантелей на бицепс сидя', base: 14 },
    { name: 'Молотки с гантелями', base: 14 },
    { name: 'Бицепс на скамье Скотта', base: 25 },
    { name: 'Подъём в кроссовере на бицепс', base: 7 },
    { name: 'Супинация у блока', base: 7 },
    { name: 'Пронация у блока', base: 7 },
    { name: 'Французский жим', base: 25 },
    { name: 'Французский жим стоя', base: 22 },
    { name: 'Французский жим лёжа', base: 25 },
    { name: 'Разгибания на трицепс в блоке', base: 20 },
    { name: 'Разгибания из-за головы в блоке', base: 20 },
    { name: 'Разгибания в кроссовере', base: 7 },
    { name: 'Сгибания запястий с гантелью', base: 12 },
    { name: 'Сгибания запястий со штангой', base: 20 },
    { name: 'Сгибания на кисти в кроссовере', base: 3 },
    { name: 'Сжатие эспандера', base: 10 }
  ],
  Core: [
    { name: 'Подъёмы ног в висе', base: 75, bw: true },
    { name: 'Подъём коленей в висе', base: 75, bw: true },
    { name: 'Скручивания на пресс', base: 0, bw: true },
    { name: 'Планка', base: 0, bw: true }
  ]
};

const BW_EXERCISES = new Set([
  'Подтягивания', 'Подтягивания средним хватом', 'Подтягивания обратным хватом',
  'Подтягивания параллельным хватом', 'Австралийские подтягивания',
  'Отжимания на брусьях', 'Отжимания от пола', 'Отжимания узким хватом',
  'Подъёмы ног в висе', 'Подъём коленей в висе', 'Скручивания на пресс', 'Планка'
]);

const TIER_INFO = {
  1: { label: 'V1.0 Script Kiddie', next: 6 },
  2: { label: 'V2.0 Cyber-Enhanced', next: 16 },
  3: { label: 'V3.0 Overclocked Titan', next: null }
};

// метрики целей: по чему считаем прогресс
const GOAL_METRICS = {
  '1rm': { label: '1RM', unit: 'кг' },
  weight: { label: 'Вес', unit: 'кг' },
  reps: { label: 'Повторения', unit: 'повт' }
};

const MONTHS = ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'];
const DAYS = ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'];
const SESSION_BONUS = 50;
const SUGGEST = {
  Chest: 'жим', Back: 'тягу', Legs: 'присед', Shoulders: 'жим стоя',
  Arms: 'подъём на бицепс', Core: 'упражнения на пресс'
};

/* ---------- tiny helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/\u00A0/g, ' ');
const round25 = (n) => Math.round(n / 2.5) * 2.5;
const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function iso(d) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function addDays(d, n) {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
}
function parseISO(s) {
  const [y, m, d] = String(s).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
}
function todayISO() {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  return iso(d);
}
function fmtDate(isoDate) {
  const d = parseISO(isoDate);
  return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
}
function plural(n, forms) {
  const a = Math.abs(n) % 100;
  const b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
}

/* ---------- formulas (AGENTS.md) ---------- */
function epley(weight, reps) {
  if (!weight || !reps) return 0;
  return reps === 1 ? Math.round(weight) : Math.round(weight * (1 + reps / 30));
}
function xpFor(weight, reps, rpe, sets = 1) {
  const baseVolume = weight * reps * sets;
  const rpeMultiplier = 1 + (rpe - 5) * 0.1;
  return Math.max(0, Math.round(baseVolume * 0.15 * rpeMultiplier));
}
function nextLevelXp(level) {
  return Math.round(1000 * Math.pow(1.2, level - 1));
}
function tierFor(level) {
  return level <= 5 ? 1 : level <= 15 ? 2 : 3;
}
function statGains(weight, reps, rpe, sets = 1) {
  const volume = weight * reps * sets;
  return {
    STR: Math.max(1, Math.round(volume / 300)),
    VOL: Math.max(1, Math.round(volume / 260)),
    END: Math.max(1, Math.round((reps * rpe * sets) / 45)),
    REC: rpe <= 7.5 ? 1 : 0,
    TECH: reps >= 8 ? 1 : 0
  };
}
function rpeLabel(rpe) {
  if (rpe <= 3) return 'ЛЕГКО';
  if (rpe <= 6) return 'УМЕРЕННО';
  if (rpe <= 8) return 'ТЯЖЕЛО';
  if (rpe < 10) return 'ВЫСОКАЯ';
  return 'ОТКАЗ';
}
function isBodyweight(name) {
  return BW_EXERCISES.has(name);
}

/* ---------- реальный журнал тренировок ---------- */
// [упражнение, вес(кг), подходы, повторения, RPE]
// вес 0 для собственного веса автоматически заменяется на BODYWEIGHT_KG
const REAL_SESSIONS = [
  { d: '2025-07-14', items: [
    ['Сведения рук в бабочке', 0, 2, 10, 7.5],
    ['Тяга горизонтального блока', 0, 2, 10, 7.5],
    ['Жим штанги лёжа', 70, 5, 7, 8.5],
    ['Тяга верхнего блока', 0, 5, 7, 8.5],
    ['Разгибания в кроссовере', 0, 3, 10, 7.5],
    ['Подтягивания', 0, 5, 5, 8.5],
    ['Французский жим', 0, 3, 10, 7.5]
  ]},
  { d: '2025-07-20', items: [
    ['Подтягивания средним хватом', 0, 5, 5, 8.5],
    ['Подтягивания обратным хватом', 0, 2, 5, 8.5],
    ['Подтягивания параллельным хватом', 0, 2, 5, 8.5]
  ]},
  { d: '2025-07-21', items: [
    ['Присед в гакке', 55, 4, 7, 7.5],
    ['Разгибания ног', 8, 3, 15, 7.5],
    ['Сгибания ног лёжа', 25, 3, 15, 7.5]
  ]},
  { d: '2025-07-22', items: [
    ['Жим штанги лёжа', 75, 4, 5, 9],
    ['Разгибания в кроссовере', 6, 3, 15, 7.5],
    ['Подъём в кроссовере на бицепс', 7, 3, 15, 7.5],
    ['Французский жим', 10, 3, 7, 8],
    ['Тяга верхнего блока', 57, 2, 11, 7.5],
    ['Сгибания на кисти в кроссовере', 3, 3, 20, 7.5]
  ]},
  { d: '2025-07-30', items: [
    ['Жим штанги лёжа', 80, 3, 3, 8.5],
    ['Подтягивания', 0, 7, 2, 9],
    ['Отжимания на брусьях', 0, 3, 5, 8.5],
    ['Разгибания в кроссовере', 0, 3, 13, 7.5]
  ]},
  { d: '2025-08-08', items: [
    ['Жим штанги лёжа', 62.5, 5, 11, 7.5],
    ['Подтягивания', 0, 6, 4, 8.5],
    ['Отжимания на брусьях', 0, 5, 6, 7.5],
    ['Подъём на носки стоя', 0, 3, 13, 7.5],
    ['Бицепс на скамье Скотта', 0, 3, 11, 7.5],
    ['Тяга верхнего блока узким хватом', 60, 3, 13, 7.5],
    ['Махи гантелями в стороны', 12, 3, 10, 7.5],
    ['Подъём в кроссовере на бицепс', 0, 3, 11, 7.5]
  ]},
  { d: '2025-08-27', items: [
    ['Жим штанги лёжа', 72.5, 4, 9, 7.5],
    ['Тяга штанги в наклоне', 62.5, 4, 9, 7.5],
    ['Тяга верхнего блока', 82.5, 3, 11, 7.5],
    ['Разводка гантелей лёжа', 13, 3, 13, 7.5]
  ]},
  { d: '2026-10-17', items: [
    ['Жим сидя в тренажёре', 67.5, 4, 5, 7.5],
    ['Тяга верхнего блока', 0, 3, 10, 6],
    ['Жим штанги лёжа', 62.5, 3, 8, 7.5],
    ['Тяга горизонтального блока', 0, 2, 10, 6],
    ['Разгибания на трицепс в блоке', 0, 2, 10, 7.5]
  ]},
  { d: '2026-10-24', items: [
    ['Жим сидя в тренажёре', 70, 4, 5, 7.5],
    ['Тяга верхнего блока', 0, 3, 7, 8.5],
    ['Жим штанги лёжа', 67.5, 4, 5, 7.5],
    ['Тяга горизонтального блока', 0, 2, 10, 6],
    ['Разгибания на трицепс в блоке', 0, 2, 10, 6]
  ]},
  { d: '2026-11-21', items: [
    ['Жим штанги лёжа', 90, 3, 3, 8.5],
    ['Тяга горизонтального блока', 0, 3, 7, 6],
    ['Жим сидя в тренажёре', 55, 3, 5, 7.5],
    ['Тяга верхнего блока', 0, 2, 10, 6],
    ['Разгибания на трицепс в блоке', 0, 2, 10, 8.5]
  ]}
];

function muscleForExercise(name) {
  for (const m of MUSCLE_ORDER) {
    if (EXERCISES[m].some((e) => e.name === name)) return m;
  }
  return 'Chest';
}

function buildWorkoutLog() {
  const log = [];
  let wid = 1;
  for (const session of REAL_SESSIONS) {
    for (const [name, w, sets, reps, rpe] of session.items) {
      const muscle = muscleForExercise(name);
      const weight = w > 0 ? w : (isBodyweight(name) ? CONFIG.BODYWEIGHT_KG : 0);
      const est = weight > 0 ? epley(weight, reps) : 0;
      log.push({
        id: `w_${wid++}`,
        date: session.d,
        exercise: name,
        muscle,
        weight,
        reps,
        sets,
        rpe,
        bw: isBodyweight(name),
        estimated_1rm: est,
        earned_xp: xpFor(weight, reps, rpe, sets)
      });
    }
  }
  return log;
}

function computeMuscleStats(log) {
  const now = Date.now();
  const stats = {};
  for (const m of MUSCLE_ORDER) stats[m] = { volume_30d: 0, volume_total: 0, max_1rm: 0 };
  for (const w of log) {
    const ms = stats[w.muscle];
    if (!ms) continue;
    const volume = (w.weight || 0) * (w.reps || 0) * (w.sets || 1);
    ms.volume_total += volume;
    if (w.estimated_1rm > ms.max_1rm) ms.max_1rm = w.estimated_1rm;
    const daysAgo = (now - new Date(w.date + 'T12:00:00').getTime()) / 86400000;
    if (daysAgo <= 30 && daysAgo >= 0) ms.volume_30d += volume;
  }
  return stats;
}

/* ---------- state ---------- */
let state = null;
let staged = [];
let currentMuscle = 'Chest';
let radarChart = null;
let lineChart = null;
let userToken = '';
const TOKEN_KEY = 'cybergym_rpg_token';

function createState() {
  const log = buildWorkoutLog();
  const muscleStats = computeMuscleStats(log);
  const best = MUSCLE_ORDER.reduce((a, b) => (muscleStats[b].volume_total > muscleStats[a].volume_total ? b : a), MUSCLE_ORDER[0]);
  const best1rm = muscleStats[best].max_1rm;

  return {
    version: '2.5',
    updated_at: new Date().toISOString(),
    hero: {
      name: 'Root_Lifter',
      title: 'Cyber-Powerlifter // Fullstack',
      tier: 2,
      level: 14,
      current_xp: 1420,
      next_level_xp: 2000,
      streak_days: 0,
      overclocked_muscle: best,
      avatar_url: 'assets/hero-tier-2.png'
    },
    stats: { STR: 78, VOL: 82, END: 54, REC: 65, TECH: 71 },
    muscle_stats: muscleStats,
    workout_log: log,
    sessions: [],
    effects: [],
    quests: [
      { id: 'q1', category: 'daily', title: '10 000 шагов (Кардио-скрипт)', current: 8200, target: 10000, reward_xp: 50 },
      { id: 'q2', category: 'boss', title: 'BOSS: Жим лежа 100 кг (1RM)', current: best1rm, target: 100, reward_xp: 500 }
    ],
    goals: [
      { id: 'g1', exercise: 'Жим штанги лёжа', metric: '1rm', target: 100 },
      { id: 'g2', exercise: 'Подтягивания', metric: 'reps', target: 15 },
      { id: 'g3', exercise: 'Присед в гакке', metric: '1rm', target: 80 },
      { id: 'g4', exercise: 'Жим сидя в тренажёре', metric: '1rm', target: 90 }
    ],
    meta: {},
    gm_note: ''
  };
}

function normalizeState(raw) {
  const def = createState();
  const s = Object.assign({}, def, raw || {});
  s.hero = Object.assign({}, def.hero, (raw && raw.hero) || {});
  if (!s.hero.next_level_xp) s.hero.next_level_xp = nextLevelXp(s.hero.level);
  s.hero.tier = tierFor(s.hero.level);
  s.stats = Object.assign({}, def.stats, (raw && raw.stats) || {});
  s.muscle_stats = Object.assign({}, def.muscle_stats, (raw && raw.muscle_stats) || {});
  s.quests = Array.isArray(raw && raw.quests) ? raw.quests : def.quests;
  s.goals = Array.isArray(raw && raw.goals) ? raw.goals : def.goals;
  s.sessions = Array.isArray(raw && raw.sessions) ? raw.sessions : def.sessions;
  s.effects = Array.isArray(raw && raw.effects) ? raw.effects : [];
  s.workout_log = Array.isArray(raw && raw.workout_log) && raw.workout_log.length ? raw.workout_log : def.workout_log;
  s.meta = (raw && raw.meta) || {};
  return s;
}

function loadCache() {
  try {
    const raw = localStorage.getItem(CONFIG.CACHE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function hasGistId() {
  return Boolean(CONFIG.GIST_ID);
}
function hasToken() {
  return Boolean(userToken);
}

function setSync(status) {
  const el = $('#syncStatus');
  const label = $('#syncLabel');
  if (!el || !label) return;
  el.classList.remove('local', 'offline', 'syncing');
  const map = { synced: 'SYNCED', local: 'LOCAL CACHE', offline: 'OFFLINE CACHE', syncing: 'SYNCING...' };
  label.textContent = map[status] || status.toUpperCase();
  if (status === 'local') el.classList.add('local');
  if (status === 'offline') el.classList.add('offline');
  if (status === 'syncing') el.classList.add('syncing');
}

function writeCache() {
  try {
    localStorage.setItem(CONFIG.CACHE_KEY, JSON.stringify(state));
  } catch (err) {
    /* ignore */
  }
}

function authHeaders() {
  return hasToken() ? { Authorization: `Bearer ${userToken}` } : {};
}

async function pushToGist() {
  if (!hasToken()) return false;
  setSync('syncing');
  try {
    const res = await fetch(CONFIG.API + CONFIG.GIST_ID, {
      method: 'PATCH',
      headers: {
        Accept: 'application/vnd.github+json',
        'Content-Type': 'application/json',
        ...authHeaders()
      },
      body: JSON.stringify({ files: { [CONFIG.FILE_NAME]: { content: JSON.stringify(state, null, 2) } } })
    });
    if (!res.ok) throw new Error(`GitHub ${res.status}`);
    setSync('synced');
    return true;
  } catch (err) {
    setSync('offline');
    return false;
  }
}

async function pullFromGist() {
  const res = await fetch(CONFIG.API + CONFIG.GIST_ID, {
    headers: { Accept: 'application/vnd.github+json', ...authHeaders() }
  });
  if (!res.ok) throw new Error(`GitHub ${res.status}`);
  const gist = await res.json();
  const content = gist.files && gist.files[CONFIG.FILE_NAME] && gist.files[CONFIG.FILE_NAME].content;
  if (!content || content.trim() === '{}') return null;
  return JSON.parse(content);
}

function logSignature(w) {
  return `${w.date}|${w.exercise}|${w.weight}|${w.reps}|${w.sets || 1}|${w.rpe}`;
}
// объединяет локальный журнал с журналом из Gist - ничего не теряется
function mergeLogs(local, remote) {
  const seen = new Set(remote.map(logSignature));
  const merged = remote.slice();
  let added = 0;
  for (const w of local) {
    const sig = logSignature(w);
    if (!seen.has(sig)) {
      merged.push(w);
      seen.add(sig);
      added += 1;
    }
  }
  return { merged, added };
}

async function syncFromGist(silent) {
  if (!hasGistId()) {
    setSync('local');
    if (!silent) toast('GitHub Gist не настроен - данные хранятся локально', 'warn');
    return false;
  }
  if (!hasToken()) {
    setSync('local');
    if (!silent) openTokenModal('Вставь токен, чтобы синхронизировать с secret gist');
    return false;
  }
  setSync('syncing');
  try {
    const remote = await pullFromGist();
    if (remote == null) {
      // gist пуст - экспортируем локальный журнал в Gist
      const ok = await pushToGist();
      if (!silent) {
        toast(ok
          ? `Импортировано ${state.workout_log.length} записей в Gist`
          : 'Не удалось записать в Gist', ok ? 'ok' : 'warn');
      }
      return ok;
    }

    // объединяем: локальные записи добавляем в Gist, ничего не теряем
    const localLog = state.workout_log || [];
    const { merged, added } = mergeLogs(localLog, remote.workout_log || []);
    const mergedState = Object.assign({}, remote, {
      workout_log: merged,
      muscle_stats: computeMuscleStats(merged),
      goals: (remote.goals && remote.goals.length) ? remote.goals : (state.goals || [])
    });
    state = normalizeState(mergedState);
    writeCache();
    renderAll();
    setSync('synced');
    if (added > 0) {
      await pushToGist();
      if (!silent) toast(`Синхронизировано · +${added} ${plural(added, ['запись', 'записи', 'записей'])} добавлено в Gist`, 'ok');
    } else if (!silent) {
      toast('Загружено из Gist - данные совпадают', 'ok');
    }
    return true;
  } catch (err) {
    setSync(loadCache() ? 'offline' : 'local');
    if (!silent) toast(`Gist недоступен (${err.message})`, 'warn');
    return false;
  }
}

async function importToGist() {
  if (!hasGistId()) {
    toast('Нет GIST_ID в конфиге', 'warn');
    return;
  }
  if (!hasToken()) {
    openTokenModal('Вставь токен, чтобы импортировать журнал в Gist');
    return;
  }
  const ok = await pushToGist();
  if (ok) toast(`Импортировано ${state.workout_log.length} записей в Gist`, 'ok');
  else toast('Ошибка записи в Gist - проверь токен', 'warn');
}

function exportData() {
  state.updated_at = new Date().toISOString();
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = CONFIG.FILE_NAME || 'data.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  toast(`Экспортировано ${state.workout_log.length} записей в ${a.download}`, 'ok');
}

async function persist() {
  state.updated_at = new Date().toISOString();
  writeCache();
  if (!hasGistId() || !hasToken()) {
    setSync('local');
    return false;
  }
  return pushToGist();
}

/* ============================================================
   RENDER - hero screen
   ============================================================ */
function muscleVolume(m) {
  const ms = state.muscle_stats[m];
  return (ms && (ms.volume_total || ms.volume_30d || 0)) || 0;
}
function bestMuscle() {
  return MUSCLE_ORDER.reduce((a, b) => (muscleVolume(b) > muscleVolume(a) ? b : a), MUSCLE_ORDER[0]);
}
function worstMuscle() {
  return MUSCLE_ORDER.reduce((a, b) => (muscleVolume(b) < muscleVolume(a) ? b : a), MUSCLE_ORDER[0]);
}
function computeStreak(log = state.workout_log) {
  const set = new Set(log.map((w) => w.date));
  let d = new Date();
  d.setHours(12, 0, 0, 0);
  if (!set.has(iso(d))) {
    d = addDays(d, -1);
    if (!set.has(iso(d))) return 0;
  }
  let n = 0;
  while (set.has(iso(d))) {
    n += 1;
    d = addDays(d, -1);
  }
  return n;
}
function addXp(amount) {
  let levels = 0;
  state.hero.current_xp += amount;
  while (state.hero.current_xp >= state.hero.next_level_xp) {
    state.hero.current_xp -= state.hero.next_level_xp;
    state.hero.level += 1;
    state.hero.next_level_xp = Math.round(state.hero.next_level_xp * 1.2);
    levels += 1;
  }
  state.hero.tier = tierFor(state.hero.level);
  state.hero.avatar_url = `assets/hero-tier-${state.hero.tier}.png`;
  return levels;
}

function renderHero() {
  const h = state.hero;
  const tier = tierFor(h.level);
  h.tier = tier;
  const info = TIER_INFO[tier];

  $('#heroLevel').textContent = h.level;
  $('#heroTier').textContent = tier;
  $('#heroName').textContent = h.name;
  $('#heroTitle').textContent = h.title;
  $('#tierLabel').textContent = info.label;
  $('#tierNext').textContent = info.next ? `TIER 0${tier + 1} → LVL ${info.next}` : 'TIER 03 · MAX';

  const frame = $('#heroFrame');
  frame.dataset.tier = String(tier);

  const topStat = ['STR', 'VOL', 'END', 'REC', 'TECH']
    .reduce((a, b) => ((state.stats[b] || 0) > (state.stats[a] || 0) ? b : a), 'STR');
  const aura = {
    STR: '239,68,68',
    VOL: '138,43,226',
    END: '16,185,129',
    REC: '139,92,246',
    TECH: '0,240,255'
  }[topStat];
  frame.style.setProperty('--aura-glow', `rgba(${aura},.18)`);
  frame.style.setProperty('--aura-line', `rgba(${aura},.55)`);

  const img = $('#heroImage');
  // конвертируем бинарный base64 обратно в картинку (data-URL)
  const src = h.photo
    ? `data:${h.photo_type || 'image/jpeg'};base64,${h.photo}`
    : `assets/hero-tier-${tier}.png`;
  img.style.display = '';
  frame.classList.remove('no-img');
  if (img.getAttribute('src') !== src) img.setAttribute('src', src);
  img.onerror = () => { img.style.display = 'none'; frame.classList.add('no-img'); };
  img.onload = () => { img.style.display = ''; frame.classList.remove('no-img'); };

  const removeBtn = $('#photoRemoveBtn');
  if (removeBtn) removeBtn.style.display = h.photo ? 'flex' : 'none';

  const pct = clamp(Math.round((h.current_xp / h.next_level_xp) * 100), 0, 100);
  $('#xpNow').textContent = fmt(h.current_xp);
  $('#xpNext').textContent = fmt(h.next_level_xp);
  $('#xpPct').textContent = `${pct}%`;
  $('#xpFill').style.width = `${pct}%`;
  $('#xpNote').textContent = `Ещё ${fmt(Math.max(0, h.next_level_xp - h.current_xp))} XP до следующего уровня`;
  $('#footName').textContent = h.name;
  $('#footTitle').textContent = String(h.title).split('//')[0].trim();
}

function renderOverclock() {
  const best = bestMuscle();
  const ms = state.muscle_stats[best];
  const total = MUSCLE_ORDER.reduce((s, m) => s + muscleVolume(m), 0) || 1;
  const share = Math.round(((ms && ms.volume_total) || 0) / total * 100);
  state.hero.overclocked_muscle = best;

  $('#ocMuscle').textContent = MUSCLES[best].ru;
  $('#ocSub').textContent = `${MUSCLES[best].short} // ДОМИНИРУЮЩАЯ МОДУЛЬ`;
  $('#ocDelta').textContent = `${share}%`;
  $('#oc1rm').textContent = fmt((ms && ms.max_1rm) || 0);
  $('#ocLift').textContent = MUSCLES[best].lift;
}

function renderStats() {
  const keys = ['STR', 'VOL', 'END', 'REC', 'TECH'];
  $('#statList').innerHTML = keys
    .map((k) => `<li><span>${k}</span><b>${state.stats[k] || 0}</b></li>`)
    .join('');
}

function formatWeight(set) {
  if (set.bw) return 'свой вес';
  if (set.weight <= 0) return '-';
  if (/с весом/.test(set.exercise)) return `+${set.weight} кг`;
  return `${set.weight} кг`;
}

function renderCommits() {
  const log = state.workout_log;
  if (!log.length) {
    $('#commitList').innerHTML = '<div class="commit-empty">// журнал пуст - сделай первый commit</div>';
    $('#lastSession').textContent = 'Нет сессий';
    return;
  }
  const dates = Array.from(new Set(log.map((w) => w.date))).sort();
  const last = dates[dates.length - 1];
  const sets = log.filter((w) => w.date === last);
  const total = sets.reduce((s, w) => s + (w.earned_xp || 0), 0);
  $('#lastSession').textContent = `Последняя сессия · +${fmt(total)} XP`;
  $('#commitList').innerHTML = sets.slice(-6).map((w) => {
    const vol = w.sets && w.sets > 1 ? `· ${w.sets}×${w.reps}` : `× ${w.reps}`;
    const rm = w.estimated_1rm ? `1RM ${w.estimated_1rm} кг` : '1RM -';
    return `<div class="commit-row">
      <span class="commit-ex">${escapeHtml(w.exercise)}</span>
      <span class="commit-vol"><b>${formatWeight(w)}</b> ${vol}</span>
      <span class="commit-rpe">RPE ${w.rpe}</span>
      <span class="commit-1rm">${rm}</span>
      <span class="commit-xp">+${w.earned_xp} XP</span>
    </div>`;
  }).join('');
}

// яркость «коммита» зависит от максимальной тяжести (RPE) за день
function rpeLevel(rpe) {
  if (!rpe) return 0;
  if (rpe <= 6) return 1;
  if (rpe <= 8) return 2;
  if (rpe <= 9.5) return 3;
  return 4;
}

function renderHeatmaps() {
  const byDate = new Map();
  state.workout_log.forEach((w) => {
    const cur = byDate.get(w.date) || { maxRpe: 0, volume: 0, count: 0 };
    cur.maxRpe = Math.max(cur.maxRpe, w.rpe || 0);
    cur.volume += (w.weight || 0) * (w.reps || 0) * (w.sets || 1);
    cur.count += 1;
    byDate.set(w.date, cur);
  });

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const render = (sel, days) => {
    const el = $(sel);
    if (!el) return;
    let cells = '';
    for (let i = days - 1; i >= 0; i--) {
      const d = addDays(today, -i);
      const key = iso(d);
      const rec = byDate.get(key) || { maxRpe: 0, volume: 0, count: 0 };
      const lvl = rpeLevel(rec.maxRpe);
      const title = `${key} · ${rec.count} ${plural(rec.count, ['подход', 'подхода', 'подходов'])} · RPE ${rec.maxRpe || '-'} · ${fmt(rec.volume)} кг`;
      cells += `<span class="heat-cell" data-l="${lvl}" title="${title}"></span>`;
    }
    el.innerHTML = cells;
  };

  render('#heatmap', 84);        // 12 недель на главной
  render('#heatmapAnalytics', 364); // год в аналитике
}

/* ============================================================
   RENDER - workout logger
   ============================================================ */
function renderMuscleTabs() {
  $('#muscleTabs').innerHTML = MUSCLE_ORDER.map((m) =>
    `<button type="button" class="muscle-tab${m === currentMuscle ? ' active' : ''}" data-muscle="${m}">${MUSCLES[m].ru}</button>`
  ).join('');
}

function currentExercise() {
  const list = EXERCISES[currentMuscle];
  const name = $('#exerciseSelect').value;
  return list.find((e) => e.name === name) || list[0];
}

function renderExerciseSelect(reset) {
  const list = EXERCISES[currentMuscle];
  const select = $('#exerciseSelect');
  const prev = select.value;
  select.innerHTML = list.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join('');
  if (!reset && list.some((e) => e.name === prev)) select.value = prev;
  if (reset) applyExerciseDefaults();
}

function applyExerciseDefaults() {
  const ex = currentExercise();
  $('#weightInput').value = ex.base;
  $('#repsInput').value = 8;
  renderPreview();
}

function renderStaged() {
  const table = $('#stagedTable');
  const total = staged.reduce((s, x) => s + x.earned_xp, 0);
  const n = staged.length;

  if (!n) {
    table.innerHTML = '<div class="staged-empty">// staged changes пусты - добавь первый подход</div>';
    $('#stagedMeta').textContent = '0 ПОДХОДОВ';
    $('#stagedTitle').textContent = 'Ожидание данных';
    $('#stagedSub').textContent = 'Добавь подход, чтобы синхронизировать сессию';
    $('#finishBtn').textContent = '↑ Push to Gist · Завершить сессию';
    $('#finishBtn').disabled = true;
    return;
  }

  table.innerHTML = `
    <div class="staged-head">
      <span>Упражнение</span><span>Вес × повтор</span><span class="col-rpe">RPE</span><span>Награда</span><span></span>
    </div>
    ${staged.map((s) => `
      <div class="staged-row">
        <span class="ex">${escapeHtml(s.exercise)}</span>
        <span class="vol"><b>${s.weight}</b> кг × ${s.reps}</span>
        <span class="rpe">${s.rpe}</span>
        <span class="xp">+${s.earned_xp} XP</span>
        <button type="button" class="row-del" data-id="${s.id}" title="Удалить подход">×</button>
      </div>`).join('')}`;

  $('#stagedMeta').textContent = `${n} ${plural(n, ['ПОДХОД', 'ПОДХОДА', 'ПОДХОДОВ'])} / БАЗОВАЯ НАГРАДА +${fmt(total)} XP`;
  $('#stagedTitle').textContent = 'Готово к синхронизации';
  $('#stagedSub').textContent = `${n} ${plural(n, ['подход', 'подхода', 'подходов'])} · завершение сессии = +${fmt(total + SESSION_BONUS)} XP`;
  $('#finishBtn').textContent = `↑ Push to Gist · Завершить сессию · +${fmt(total + SESSION_BONUS)} XP`;
  $('#finishBtn').disabled = false;
}

function renderPreview() {
  const weight = Math.max(0, parseFloat($('#weightInput').value) || 0);
  const reps = Math.max(0, parseInt($('#repsInput').value, 10) || 0);
  const rpe = parseFloat($('#rpeInput').value) || 1;
  const ex = currentExercise();
  const oneRM = epley(weight, reps);
  const xp = weight && reps ? xpFor(weight, reps, rpe, 1) : 0;

  $('#pv1rm').textContent = oneRM;
  $('#pvLift').textContent = `РАСЧЁТНЫЙ 1RM // ${ex.name.toUpperCase()}`;
  $('#pvFormula').textContent = `${weight} × (1 + ${reps} / 30) = ${oneRM} кг`;
  $('#pvXp').textContent = xp;
  $('#pvBonus').textContent = rpe >= 8 ? 'Бонус за высокий RPE!' : rpe <= 4 ? 'Лёгкий подход - меньше XP' : 'Стабильный прогресс';

  const gains = statGains(weight, reps, rpe, 1);
  const labels = { STR: 'STR', VOL: 'VOL', END: 'END', REC: 'REC', TECH: 'TECH' };
  $('#pvStats').innerHTML = Object.keys(gains)
    .filter((k) => gains[k] > 0)
    .map((k) => `<span><b>+${gains[k]}</b> ${labels[k]}</span>`)
    .join('');

  $('#rpeValue').textContent = `${rpe.toFixed(1)} / 10 · ${rpeLabel(rpe)}`;
  const pct = ((rpe - 1) / 9) * 100;
  $('#rpeInput').style.background = `linear-gradient(90deg, var(--amber) 0%, var(--amber) ${pct}%, #1a2230 ${pct}%)`;
}

/* ============================================================
   RENDER - analytics
   ============================================================ */
function lastMonths(n) {
  const out = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    out.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
      label: MONTHS[d.getMonth()]
    });
  }
  return out;
}

function monthlySeries(exercise, n = 6) {
  return lastMonths(n).map((m) => {
    const vals = state.workout_log
      .filter((w) => w.exercise === exercise && String(w.date).startsWith(m.key))
      .map((w) => w.estimated_1rm || 0);
    return vals.length ? Math.max(...vals) : null;
  });
}

function filledSeries(series, fallback) {
  const known = series.filter((v) => v != null);
  if (known.length < 2) return fallback;
  let last = known[0];
  return series.map((v) => {
    if (v == null) return last;
    last = v;
    return v;
  });
}

function goalUnit(metric) {
  return GOAL_METRICS[metric] ? GOAL_METRICS[metric].unit : 'кг';
}
function goalCurrent(goal) {
  const entries = state.workout_log.filter((w) => w.exercise === goal.exercise);
  if (!entries.length) return null;
  if (goal.metric === 'reps') return Math.max(...entries.map((w) => w.reps || 0));
  if (goal.metric === 'weight') return Math.max(...entries.map((w) => w.weight || 0));
  return Math.max(...entries.map((w) => w.estimated_1rm || 0));
}
function goalProgress(goal) {
  const cur = goalCurrent(goal);
  if (cur == null || !goal.target) return 0;
  return clamp(Math.round((cur / goal.target) * 100), 0, 100);
}

function sparkline(values, color) {
  const w = 200;
  const h = 40;
  const pad = 3;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values.map((v, i) => [
    pad + (i * (w - 2 * pad)) / Math.max(1, values.length - 1),
    h - pad - ((v - min) / span) * (h - 2 * pad)
  ]);
  const line = pts.map((p) => p.map((n) => n.toFixed(1)).join(',')).join(' ');
  const area = `${pad},${h - pad} ${line} ${w - pad},${h - pad}`;
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
    <polygon points="${area}" fill="${color}" opacity=".09"></polygon>
    <polyline points="${line}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"></polyline>
  </svg>`;
}

function renderGoals() {
  const grid = $('#recordsGrid');
  if (!grid) return;
  const goals = state.goals || [];
  const countEl = $('#goalsCount');
  if (countEl) countEl.textContent = `${goals.length} ${plural(goals.length, ['ЦЕЛЬ', 'ЦЕЛИ', 'ЦЕЛЕЙ'])}`;

  if (!goals.length) {
    grid.innerHTML = '<div class="goals-empty">Добавь цель - карточки в аналитике строятся по целям</div>';
    return;
  }

  grid.innerHTML = goals.map((g) => {
    const muscle = muscleForExercise(g.exercise);
    const color = MUSCLES[muscle].color;
    const current = goalCurrent(g);
    const unit = goalUnit(g.metric);
    const metricLabel = GOAL_METRICS[g.metric] ? GOAL_METRICS[g.metric].label : '';
    const pct = goalProgress(g);
    const currentStr = current == null ? '-' : Math.round(current * 10) / 10;
    return `<article class="card goal-card">
      <div class="rec-top"><span>${escapeHtml(g.exercise)}</span><button class="goal-del" data-id="${g.id}" title="Удалить цель">×</button></div>
      <div class="goal-value"><b>${currentStr}</b><span>${unit}</span></div>
      <div class="goal-metric">${metricLabel} · цель ${g.target} ${unit}</div>
      <div class="goal-bar"><i style="width:${pct}%;background:${color};color:${color}"></i></div>
      <div class="goal-pct">${pct}%</div>
    </article>`;
  }).join('');
}

function renderDistribution() {
  const box = $('#distribution');
  if (!box) return;
  const vols = MUSCLE_ORDER.map((m) => ({ m, v: muscleVolume(m) }));
  const total = vols.reduce((s, x) => s + x.v, 0) || 1;
  const max = Math.max(...vols.map((x) => x.v), 1);

  box.innerHTML = vols.map(({ m, v }) => {
    const share = Math.round((v / total) * 100);
    const width = Math.max(2, Math.round((v / max) * 100));
    return `<div class="dist-row">
      <div class="dist-top"><span>${MUSCLES[m].ru} // ${MUSCLES[m].short}</span><b>${share}%</b></div>
      <div class="dist-bar"><i style="width:${width}%;background:${MUSCLES[m].color};color:${MUSCLES[m].color}"></i></div>
    </div>`;
  }).join('');

  const worst = worstMuscle();
  $('#distHint').textContent = `! ${MUSCLES[worst].ru}: добавить нагрузку в следующей сессии`;
}

function renderNextGoal() {
  const goals = state.goals || [];
  const lift = $('#nextLift');
  const valueEl = $('#nextValue');
  const unitEl = $('#nextUnit');
  const copyEl = $('#nextCopy');
  if (!copyEl) return;

  if (!goals.length) {
    if (valueEl) valueEl.textContent = '-';
    if (unitEl) unitEl.textContent = '';
    if (lift) lift.textContent = '';
    copyEl.textContent = 'Добавь цель, чтобы отслеживать прогресс';
    return;
  }

  // цель, ближайшая к завершению (максимальный прогресс < 100%)
  let next = null;
  let nextPct = -1;
  goals.forEach((g) => {
    const cur = goalCurrent(g);
    if (cur == null) return;
    const pct = cur / g.target;
    if (pct < 1 && pct > nextPct) {
      nextPct = pct;
      next = g;
    }
  });
  if (!next) next = goals[0];

  const cur = goalCurrent(next);
  const unit = goalUnit(next.metric);
  if (lift) lift.textContent = next.exercise;
  if (valueEl) valueEl.textContent = cur == null ? '-' : Math.round(cur * 10) / 10;
  if (unitEl) unitEl.textContent = cur == null ? '' : unit;
  const left = cur == null ? next.target : Math.max(0, Math.round((next.target - cur) * 10) / 10);
  copyEl.textContent = `Ближайшая цель - ещё ${left} ${unit} до ${next.target} ${unit}`;
}

/* ============================================================
   GOALS - управление целями
   ============================================================ */
function renderGoalSelect() {
  const sel = $('#goalExercise');
  if (!sel) return;
  sel.innerHTML = MUSCLE_ORDER.map((m) =>
    `<optgroup label="${MUSCLES[m].ru}">` +
    EXERCISES[m].map((e) => `<option value="${escapeHtml(e.name)}"${e.bw ? ' data-bw="1"' : ''}>${escapeHtml(e.name)}</option>`).join('') +
    `</optgroup>`
  ).join('');
  syncGoalMetric();
}
function syncGoalMetric() {
  const sel = $('#goalExercise');
  const metric = $('#goalMetric');
  if (!sel || !metric) return;
  const bw = sel.selectedOptions[0] && sel.selectedOptions[0].dataset.bw === '1';
  if (bw) {
    if (metric.value !== 'reps') metric.value = 'reps';
  } else if (metric.value === 'reps') {
    metric.value = '1rm';
  }
}
function addGoal() {
  const exercise = $('#goalExercise').value;
  const metric = $('#goalMetric').value;
  const target = parseFloat($('#goalTarget').value) || 0;
  if (!exercise) { toast('Выбери упражнение', 'warn'); return; }
  if (target <= 0) { toast('Укажи цель больше нуля', 'warn'); return; }
  state.goals = state.goals || [];
  if (state.goals.some((g) => g.exercise === exercise)) {
    toast('Цель по этому упражнению уже есть - удали её, чтобы поставить новую', 'warn');
    return;
  }
  state.goals.push({ id: `g_${Date.now()}`, exercise, metric, target });
  persist();
  renderGoals();
  renderNextGoal();
  toast(`Цель добавлена: ${exercise} → ${target} ${goalUnit(metric)}`, 'ok');
}
function deleteGoal(id) {
  state.goals = (state.goals || []).filter((g) => g.id !== id);
  persist();
  renderGoals();
  renderNextGoal();
  toast('Цель удалена', 'ok');
}

/* ============================================================
   RENDER - effects / quests / game master
   ============================================================ */
function renderSystem() {
  const best = bestMuscle();
  const worst = worstMuscle();
  const streak = computeStreak();
  state.hero.streak_days = streak;

  const totalVol = MUSCLE_ORDER.reduce((s, m) => s + muscleVolume(m), 0);
  const avg = totalVol / MUSCLE_ORDER.length || 1;
  const worstVol = muscleVolume(worst);
  const bottleneck = Math.max(1, Math.round(((avg - worstVol) / avg) * 100));

  const effects = [
    {
      type: 'buff', ico: '⚡', name: `Git Commit Streak x${streak}`,
      desc: streak > 0 ? '+10% XP за регулярные тренировки' : 'Вернись к тренировкам, чтобы активировать +10% XP'
    },
    {
      type: 'debuff', ico: '⚠', name: `${MUSCLES[worst].ru} Bottleneck`,
      desc: worstVol === 0 ? 'Объём нагрузки = 0 - добавь подходов' : `Объём нагрузки ниже среднего на ${bottleneck}% - добавь подходов`
    }
  ];
  state.effects = effects;

  const effectsEl = $('#effectsList');
  if (effectsEl) {
    effectsEl.innerHTML = effects.map((e) => `
      <div class="effect ${e.type}">
        <span class="ico">${e.ico}</span>
        <div><b>${escapeHtml(e.name)}</b><span>${escapeHtml(e.desc)}</span></div>
      </div>`).join('');
  }

  const questEl = $('#questList');
  if (questEl) {
    questEl.innerHTML = state.quests.map((q) => {
      const pct = clamp(Math.round((q.current / q.target) * 100), 0, 100);
      const done = q.current >= q.target;
      return `<div class="quest${q.category === 'boss' ? ' boss' : ''}">
        <div class="quest-top"><b>${escapeHtml(q.title)}</b><span>${fmt(q.current)} / ${fmt(q.target)}</span></div>
        <div class="quest-bar"><i style="width:${pct}%"></i></div>
        <div class="quest-reward">${done ? '✓ ВЫПОЛНЕНО' : 'REWARD'} · +${q.reward_xp} XP</div>
      </div>`;
    }).join('');
  }

  const note = `Модуль «${MUSCLES[best].ru}» на оверклоке (1RM ${(state.muscle_stats[best] && state.muscle_stats[best].max_1rm) || 0} кг). Добавь ${SUGGEST[worst]} на следующей сессии, чтобы устранить Bottleneck по ${MUSCLES[worst].prep}.`;
  state.gm_note = note;
  const gm = $('#gmNote');
  if (gm) gm.innerHTML = `${escapeHtml(note)}<span class="cursor"></span>`;
}

/* ============================================================
   RENDER - history (журнал тренировок)
   ============================================================ */
function renderHistory() {
  const list = $('#historyList');
  if (!list) return;
  const log = state.workout_log;
  if (!log.length) {
    $('#historySummary').innerHTML = '';
    list.innerHTML = '<div class="history-empty">Журнал пуст - добавь первую тренировку</div>';
    return;
  }

  const byDate = new Map();
  log.forEach((w) => {
    const arr = byDate.get(w.date) || [];
    arr.push(w);
    byDate.set(w.date, arr);
  });
  const dates = Array.from(byDate.keys()).sort().reverse();
  const totalXp = log.reduce((s, w) => s + (w.earned_xp || 0), 0);
  const totalSets = log.reduce((s, w) => s + (w.sets || 1), 0);

  $('#historySummary').innerHTML =
    `<span><b>${dates.length}</b> ${plural(dates.length, ['сессия', 'сессии', 'сессий'])}</span>` +
    `<span><b>${log.length}</b> ${plural(log.length, ['упражнение', 'упражнения', 'упражнений'])}</span>` +
    `<span><b>${totalSets}</b> ${plural(totalSets, ['подход', 'подхода', 'подходов'])}</span>` +
    `<span><b>+${fmt(totalXp)}</b> XP</span>`;

  list.innerHTML = dates.map((date) => {
    const items = byDate.get(date);
    const xp = items.reduce((s, w) => s + (w.earned_xp || 0), 0);
    const d = parseISO(date);
    const rows = items.map((w) => {
      const vol = w.sets > 1 ? `· ${w.sets}×${w.reps}` : `× ${w.reps}`;
      const rm = w.estimated_1rm ? `${w.estimated_1rm} кг` : '-';
      return `<div class="hist-row">
        <span class="hist-ex">${escapeHtml(w.exercise)}</span>
        <span class="hist-muscle" style="color:${MUSCLES[w.muscle].color}">${MUSCLES[w.muscle].short}</span>
        <span class="hist-vol"><b>${formatWeight(w)}</b> ${vol}</span>
        <span class="hist-rpe">RPE ${w.rpe}</span>
        <span class="hist-1rm">${rm}</span>
        <span class="hist-xp">+${w.earned_xp} XP</span>
      </div>`;
    }).join('');
    return `<div class="hist-session">
      <div class="hist-head">
        <div class="hist-date"><b>${fmtDate(date)}</b><span>${DAYS[d.getDay()]}</span></div>
        <div class="hist-meta">${items.length} ${plural(items.length, ['упражнение', 'упражнения', 'упражнений'])} · +${fmt(xp)} XP</div>
      </div>
      ${rows}
    </div>`;
  }).join('');
}

/* ============================================================
   TOKEN MODAL
   ============================================================ */
function openTokenModal(message) {
  if (message) toast(message, 'warn');
  const m = $('#tokenModal');
  if (m) m.hidden = false;
  const input = $('#tokenInput');
  if (input) {
    input.value = userToken;
    setTimeout(() => input.focus(), 50);
  }
}
function closeTokenModal() {
  const m = $('#tokenModal');
  if (m) m.hidden = true;
}
function saveToken() {
  const input = $('#tokenInput');
  userToken = input ? input.value.trim() : '';
  try {
    if (userToken) localStorage.setItem(TOKEN_KEY, userToken);
    else localStorage.removeItem(TOKEN_KEY);
  } catch (err) { /* ignore */ }
  closeTokenModal();
  if (userToken) {
    syncFromGist(false);
  } else {
    setSync('local');
    toast('Токен удалён - LOCAL CACHE', 'ok');
  }
}
function clearToken() {
  userToken = '';
  try { localStorage.removeItem(TOKEN_KEY); } catch (err) { /* ignore */ }
  const input = $('#tokenInput');
  if (input) input.value = '';
  setSync('local');
  toast('Токен удалён', 'ok');
}

/* ============================================================
   PHOTO — загрузка фото (хранится в data.json / Gist)
   ============================================================ */
function compressPhoto(file, cb) {
  const reader = new FileReader();
  reader.onload = (e) => {
    const img = new Image();
    img.onload = () => {
      const maxDim = 512;
      let w = img.width;
      let h = img.height;
      if (w > maxDim || h > maxDim) {
        const scale = maxDim / Math.max(w, h);
        w = Math.max(1, Math.round(w * scale));
        h = Math.max(1, Math.round(h * scale));
      }
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
      const [head, base64] = dataUrl.split(',');
      const type = (head.match(/data:(.*?);base64/) || [])[1] || 'image/jpeg';
      // отдаём «бинарный вид»: чистый base64 + mime-тип (без data-URL префикса)
      cb({ type, base64 });
    };
    img.onerror = () => toast('Не удалось прочитать изображение', 'warn');
    img.src = e.target.result;
  };
  reader.onerror = () => toast('Не удалось прочитать файл', 'warn');
  reader.readAsDataURL(file);
}

async function handlePhotoUpload(file) {
  if (!file || !file.type.startsWith('image/')) {
    toast('Выбери изображение', 'warn');
    return;
  }
  compressPhoto(file, async (data) => {
    state.hero.photo = data.base64;      // бинарный вид (base64)
    state.hero.photo_type = data.type;   // mime-тип
    const ok = await persist();
    renderHero();
    toast(ok ? 'Фото сохранено в Gist' : 'Фото сохранено локально', 'ok');
  });
}

function removePhoto() {
  state.hero.photo = null;
  state.hero.photo_type = null;
  persist();
  renderHero();
  toast('Фото удалено', 'ok');
}

/* ============================================================
   CHARTS
   ============================================================ */
function renderCharts() {
  if (typeof Chart === 'undefined') return;
  const heroActive = $('#view-hero').classList.contains('active');
  const analyticsActive = $('#view-analytics').classList.contains('active');
  if (heroActive) renderRadarChart();
  if (analyticsActive) renderLineChart();
}

function renderRadarChart() {
  const canvas = $('#radarChart');
  if (!canvas) return;
  if (radarChart) {
    radarChart.destroy();
    radarChart = null;
  }
  const labels = ['STR', 'VOL', 'END', 'REC', 'TECH'];
  radarChart = new Chart(canvas.getContext('2d'), {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        data: labels.map((k) => state.stats[k] || 0),
        backgroundColor: 'rgba(0,240,255,.12)',
        borderColor: '#00F0FF',
        borderWidth: 2,
        pointBackgroundColor: '#00F0FF',
        pointBorderColor: '#041016',
        pointRadius: 3,
        pointHoverRadius: 5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      animation: { duration: 650 },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#101722',
          borderColor: '#262F40',
          borderWidth: 1,
          displayColors: false,
          callbacks: { label: (c) => `${c.label}: ${c.parsed.r}` }
        }
      },
      scales: {
        r: {
          min: 0,
          max: 100,
          ticks: { display: false, stepSize: 20 },
          grid: { color: 'rgba(38,47,64,.9)', circular: false },
          angleLines: { color: 'rgba(38,47,64,.9)' },
          pointLabels: { display: false }
        }
      }
    }
  });
}

function renderLineChart() {
  const canvas = $('#lineChart');
  if (!canvas) return;
  if (lineChart) {
    lineChart.destroy();
    lineChart = null;
  }
  const months = lastMonths(6);
  // график строится по первой «весовой» цели (1RM/вес), иначе - по жиму лёжа
  const weightedGoal = (state.goals || []).find((g) => g.metric !== 'reps');
  const chartExercise = weightedGoal ? weightedGoal.exercise : 'Жим штанги лёжа';
  const chartLabel = $('#chartExLabel');
  if (chartLabel) chartLabel.textContent = chartExercise;
  const series = monthlySeries(chartExercise, 6);

  const known = series.filter((v) => v != null);
  const minY = known.length ? Math.max(0, Math.floor((Math.min(...known) - 8) / 5) * 5) : 0;
  const maxY = known.length ? Math.ceil((Math.max(...known) + 8) / 5) * 5 : 100;

  lineChart = new Chart(canvas.getContext('2d'), {
    type: 'line',
    data: {
      labels: months.map((m) => m.label),
      datasets: [{
        label: `${chartExercise} (Эпли)`,
        data: series,
        borderColor: '#00F0FF',
        borderWidth: 2,
        pointRadius: 3,
        pointHoverRadius: 5,
        pointBackgroundColor: '#00F0FF',
        pointBorderColor: '#0B0E14',
        tension: 0.35,
        spanGaps: true,
        fill: true,
        backgroundColor: (c) => {
          const { ctx, chartArea } = c.chart;
          if (!chartArea) return 'rgba(0,240,255,.08)';
          const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
          g.addColorStop(0, 'rgba(0,240,255,.30)');
          g.addColorStop(1, 'rgba(0,240,255,0)');
          return g;
        }
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#101722',
          borderColor: '#262F40',
          borderWidth: 1,
          titleColor: '#7A869A',
          bodyColor: '#E7EDF7',
          callbacks: { label: (c) => `${c.parsed.y} кг` }
        }
      },
      scales: {
        x: {
          grid: { display: false },
          border: { color: '#262F40' },
          ticks: { color: '#5C6879', font: { size: 10 } }
        },
        y: {
          min: minY,
          max: maxY,
          grid: { color: 'rgba(38,47,64,.6)' },
          border: { display: false },
          ticks: { color: '#5C6879', font: { size: 10 }, callback: (v) => v }
        }
      }
    }
  });
}

/* ============================================================
   RENDER ALL
   ============================================================ */
function renderAll() {
  renderHero();
  renderOverclock();
  renderStats();
  renderCommits();
  renderHeatmaps();
  renderStaged();
  renderPreview();
  renderGoals();
  renderDistribution();
  renderNextGoal();
  renderSystem();
  renderHistory();
  renderCharts();
}

/* ============================================================
   INTERACTIONS
   ============================================================ */
function toast(message, type) {
  const wrap = $('#toastWrap');
  if (!wrap) return;
  const el = document.createElement('div');
  el.className = `toast ${type || ''}`;
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => {
    el.classList.add('out');
    setTimeout(() => el.remove(), 320);
  }, 3400);
}

function switchTab(tab, initial) {
  if (!['hero', 'log', 'analytics', 'history'].includes(tab)) tab = 'hero';
  $$('.tab').forEach((t) => {
    const on = t.dataset.tab === tab;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
  });
  $$('.view').forEach((v) => v.classList.toggle('active', v.id === `view-${tab}`));
  if (location.hash !== `#${tab}`) history.replaceState(null, '', `#${tab}`);
  requestAnimationFrame(renderCharts);
  if (!initial) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function addSet() {
  const weight = Math.max(0, parseFloat($('#weightInput').value) || 0);
  const reps = Math.max(0, parseInt($('#repsInput').value, 10) || 0);
  const rpe = parseFloat($('#rpeInput').value) || 1;
  if (weight <= 0 || reps <= 0) {
    toast('Укажи вес и повторения', 'warn');
    return;
  }
  const exercise = $('#exerciseSelect').value;
  const set = {
    id: `st_${Date.now()}`,
    exercise,
    muscle: currentMuscle,
    weight,
    reps,
    sets: 1,
    rpe,
    bw: isBodyweight(exercise),
    estimated_1rm: epley(weight, reps),
    earned_xp: xpFor(weight, reps, rpe, 1)
  };
  staged.push(set);
  renderStaged();
  renderPreview();
  toast(`Подход добавлен · +${set.earned_xp} XP`, 'ok');
}

async function finishSession() {
  if (!staged.length) {
    toast('Нет подходов для синхронизации', 'warn');
    return;
  }
  const btn = $('#finishBtn');
  if (btn) btn.disabled = true;

  const total = staged.reduce((s, x) => s + x.earned_xp, 0);
  const today = todayISO();
  const levelBefore = state.hero.level;

  staged.forEach((s, i) => {
    state.workout_log.push({
      id: `w_${Date.now()}_${i}`,
      date: today,
      exercise: s.exercise,
      muscle: s.muscle,
      weight: s.weight,
      reps: s.reps,
      sets: s.sets || 1,
      rpe: s.rpe,
      bw: s.bw,
      estimated_1rm: s.estimated_1rm,
      earned_xp: s.earned_xp
    });
    const gains = statGains(s.weight, s.reps, s.rpe, s.sets || 1);
    Object.keys(gains).forEach((k) => {
      state.stats[k] = Math.min(99, (state.stats[k] || 0) + gains[k]);
    });
    const ms = state.muscle_stats[s.muscle];
    if (ms) {
      const volume = s.weight * s.reps * (s.sets || 1);
      ms.volume_30d = (ms.volume_30d || 0) + volume;
      ms.volume_total = (ms.volume_total || 0) + volume;
      ms.max_1rm = Math.max(ms.max_1rm || 0, s.estimated_1rm);
    }
  });

  addXp(total + SESSION_BONUS);
  state.sessions.push({ id: `s_${Date.now()}`, date: today, total_xp: total + SESSION_BONUS, sets: staged.length });
  state.hero.streak_days = computeStreak();
  staged = [];

  await persist();
  renderAll();

  const levelMsg = state.hero.level > levelBefore ? ` · LEVEL UP → LVL ${state.hero.level}` : '';
  toast(`Сессия синхронизирована · +${total + SESSION_BONUS} XP${levelMsg}`, 'ok');
}

function bindEvents() {
  $$('.tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));

  document.addEventListener('click', (e) => {
    const goto = e.target.closest('[data-goto]');
    if (goto) switchTab(goto.dataset.goto);
  });

  $('#syncStatus').addEventListener('click', () => syncFromGist(false));
  $('#openTokenModal').addEventListener('click', () => openTokenModal());
  $('#tokenClose').addEventListener('click', closeTokenModal);
  $('#tokenSave').addEventListener('click', saveToken);
  $('#tokenClear').addEventListener('click', clearToken);
  $('#tokenModal').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeTokenModal();
  });
  $('#exportBtn').addEventListener('click', exportData);
  $('#importGistBtn').addEventListener('click', importToGist);
  $('#tokenInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') saveToken();
  });

  $('#photoUploadBtn').addEventListener('click', () => $('#photoInput').click());
  $('#photoInput').addEventListener('change', (e) => {
    if (e.target.files && e.target.files[0]) handlePhotoUpload(e.target.files[0]);
    e.target.value = '';
  });
  $('#photoRemoveBtn').addEventListener('click', removePhoto);

  $('#sessionBadge').addEventListener('click', () => {
    const n = staged.length;
    toast(`SESSION активна · ${n} ${plural(n, ['подход', 'подхода', 'подходов'])} в staged changes`, 'ok');
  });

  $('#muscleTabs').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-muscle]');
    if (!btn) return;
    currentMuscle = btn.dataset.muscle;
    renderMuscleTabs();
    renderExerciseSelect(true);
  });

  $('#exerciseSelect').addEventListener('change', applyExerciseDefaults);

  $('#goalExercise').addEventListener('change', syncGoalMetric);
  $('#goalAddBtn').addEventListener('click', addGoal);
  $('#recordsGrid').addEventListener('click', (e) => {
    const btn = e.target.closest('.goal-del');
    if (btn) deleteGoal(btn.dataset.id);
  });

  $$('.stepper button').forEach((btn) => {
    btn.addEventListener('click', () => {
      const input = $(`#${btn.dataset.target}`);
      const step = parseFloat(btn.dataset.step);
      const isReps = btn.dataset.target === 'repsInput';
      let value = (parseFloat(input.value) || 0) + step;
      value = isReps ? Math.max(1, Math.round(value)) : Math.max(0, round25(value));
      input.value = value;
      renderPreview();
    });
  });

  ['#weightInput', '#repsInput'].forEach((sel) => $(sel).addEventListener('input', renderPreview));
  $('#rpeInput').addEventListener('input', renderPreview);
  $('#addSetBtn').addEventListener('click', addSet);
  $('#finishBtn').addEventListener('click', finishSession);

  $('#stagedTable').addEventListener('click', (e) => {
    const btn = e.target.closest('.row-del');
    if (!btn) return;
    staged = staged.filter((s) => s.id !== btn.dataset.id);
    renderStaged();
    renderPreview();
  });

  window.addEventListener('hashchange', () => {
    const tab = location.hash.replace('#', '');
    if (['hero', 'log', 'analytics', 'history'].includes(tab)) switchTab(tab);
  });
}

/* ============================================================
   BOOT
   ============================================================ */
function init() {
  if (typeof Chart !== 'undefined') {
    Chart.defaults.font.family = "'JetBrains Mono', ui-monospace, monospace";
    Chart.defaults.font.size = 10;
    Chart.defaults.color = '#7A869A';
  }

  bindEvents();
  try {
    userToken = localStorage.getItem(TOKEN_KEY) || '';
  } catch (err) {
    userToken = '';
  }
  state = normalizeState(loadCache() || createState());
  currentMuscle = 'Chest';
  renderMuscleTabs();
  renderExerciseSelect(true);
  renderGoalSelect();
  renderAll();

  const hash = location.hash.replace('#', '');
  switchTab(['hero', 'log', 'analytics', 'history'].includes(hash) ? hash : 'hero', true);
  syncFromGist(true);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => renderCharts());
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
