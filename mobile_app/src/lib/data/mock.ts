// @ts-nocheck
// ===================================================
// Rush Zone — Mock Data Store
// Complete UI prototype data layer — all pages covered
// ===================================================

import { Platform } from 'react-native';

function storageGet(key, fallback = '') {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    return localStorage.getItem(key) || fallback;
  }
  return fallback;
}

function storageSet(key, value) {
  if (Platform.OS === 'web' && typeof localStorage !== 'undefined') {
    localStorage.setItem(key, value);
  }
}

// -------- Utility Exports --------

export function formatNumber(num) {
  if (num === undefined || num === null) return '0';
  if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
  if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
  return num.toString();
}

export function formatFC(num) {
  if (num === undefined || num === null) return '0';
  const abs = Math.abs(num);
  if (abs >= 1000) return (num < 0 ? '-' : '') + (abs / 1000).toFixed(1) + 'k';
  return num.toString();
}

export function getTimeAgo(timestamp) {
  if (!timestamp) return 'just now';
  const diff = Date.now() - timestamp;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function formatTimeLeft(isoDateStr) {
  if (!isoDateStr) return 'Soon';
  const diff = new Date(isoDateStr) - Date.now();
  if (diff <= 0) return 'Starting...';
  const hrs = Math.floor(diff / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (hrs > 24) return `${Math.floor(hrs / 24)}d left`;
  if (hrs > 0) return `${hrs}h ${mins}m left`;
  return `${mins}m left`;
}

export function getTypeIcon(type) {
  const icons = {
    deposit: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 13 12 18 17 13"/><line x1="12" y1="6" x2="12" y2="18"/></svg>`,
    withdraw: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="7 11 12 6 17 11"/><line x1="12" y1="18" x2="12" y2="6"/></svg>`,
    win: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 7 7 7 7"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 17 7 17 7"/><path d="M4 22h16"/><path d="M10 22V8h4v14"/></svg>`,
    loss: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
    entry: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><polyline points="10 17 15 12 10 7"/><line x1="15" y1="12" x2="3" y2="12"/></svg>`,
    reward: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
    send: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  };
  return icons[type] || icons.reward;
}

// -------- Rank Tiers (used by multiple exports) --------

const ranks = {
  ember: {
    name: 'Ember', tier: 'III',
    bg: 'linear-gradient(135deg, #f57c00, #b71c1c)',
    emblem: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="url(#ember-grad)"><defs><linearGradient id="ember-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#f57c00"/><stop offset="100%" stop-color="#b71c1c"/></linearGradient></defs><polygon points="12 2 17 12 12 22 7 12"/></svg>`,
  },
  flare: {
    name: 'Flare', tier: 'II',
    bg: 'linear-gradient(135deg, #ffb300, #ef6c00)',
    emblem: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="url(#flare-grad)"><defs><linearGradient id="flare-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ffb300"/><stop offset="100%" stop-color="#ef6c00"/></linearGradient></defs><path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5L12 2z"/></svg>`,
  },
  ignite: {
    name: 'Ignite', tier: 'I',
    bg: 'linear-gradient(135deg, #ff3d00, #d50000)',
    emblem: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="url(#ignite-grad)"><defs><linearGradient id="ignite-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff3d00"/><stop offset="100%" stop-color="#d50000"/></linearGradient></defs><path d="M12 2c0 0-8 7-8 13a8 8 0 0 0 16 0c0-6-8-13-8-13zm0 17a4 4 0 0 1-4-4c0-3 4-7 4-7s4 4 4 7a4 4 0 0 1-4 4z"/></svg>`,
  },
  blaze: {
    name: 'Blaze', tier: 'II',
    bg: 'linear-gradient(135deg, #e040fb, #aa00ff)',
    emblem: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="url(#blaze-grad)"><defs><linearGradient id="blaze-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#e040fb"/><stop offset="100%" stop-color="#aa00ff"/></linearGradient></defs><path d="M12 22c5.52 0 10-4.48 10-10 0-4.7-3.2-8-6.3-9.5C16.8 5 18 7.5 18 10c0-4-3-7.5-5.5-9-1.5 2.5.5 6 1.5 8-1-2.5-3.5-3-5.5-1.5C9 8 8 9.5 8 11.5c0-1.5-1.5-3-3.5-2.5C3.5 11 2 13.5 2 16c0 3.31 2.69 6 6 6h4z"/></svg>`,
  },
  inferno: {
    name: 'Inferno', tier: 'I',
    bg: 'linear-gradient(135deg, #ff0080, #7900ff)',
    emblem: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="url(#inferno-grad)"><defs><linearGradient id="inferno-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#ff0080"/><stop offset="100%" stop-color="#7900ff"/></linearGradient></defs><path d="M12 2l1.5 4.5L18 5l-2.5 4L20 12l-4.5 1.5L17 18l-4-2.5L12 22l-1-6.5L7 18l1.5-4L4 12l4.5-1L6 7l4 2.5L12 2z"/></svg>`,
  },
  supernova: {
    name: 'Supernova', tier: 'I',
    bg: 'linear-gradient(135deg, #00e5ff, #2979ff)',
    emblem: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="url(#nova-grad)"><defs><linearGradient id="nova-grad" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#00e5ff"/><stop offset="100%" stop-color="#2979ff"/></linearGradient></defs><path d="M12 2L13.5 9.5L21 11L14.5 13.5L15.5 21L12 16L8.5 21L9.5 13.5L3 11L10.5 9.5L12 2z"/><circle cx="12" cy="12" r="3" fill="#fff"/></svg>`,
  },
};

// -------- Admin Accounts --------

export const officialAdmin = {
  id:              'SPARK-ADMIN-001',
  gamertag:        'TASEER',
  uid:             '99999999',
  follower_count:  14782,
  following_count: 12,
  level:           99,
  is_verified:     true,
  is_official:     true,
  role:            'admin',
  title:           'Founder & CEO',
  bio:             'Creator of Rush Zone Esports. Building the #1 competitive Free Fire platform in Pakistan. Zero tolerance for cheating.',
  rank:            ranks.supernova,
  stats: {
    tournaments_managed: 347,
    disputes_resolved:   1289,
    matches_supervised:  4621,
    bans_issued:         86,
  },
};

export const legendAdmin = {
  id:              'SPARK-ADMIN-002',
  gamertag:        'LEGEND07',
  uid:             '99999998',
  follower_count:  10450,
  following_count: 8,
  level:           95,
  is_verified:     true,
  is_official:     true,
  role:            'admin',
  title:           'Co-Founder',
  bio:             'Co-Founder of Rush Zone Esports. Dedicated to fair play and scaling the competitive ecosystem across South Asia.',
  rank:            ranks.supernova,
  stats: {
    tournaments_managed: 120,
    disputes_resolved:   450,
    matches_supervised:  1800,
    bans_issued:         34,
  },
};

// -------- Logged-in Player --------

const savedId = storageGet('spark_player_id', 'usr_phantom');
const savedGamertag = storageGet('spark_player_gamertag', 'PHANTOM');
const savedAvatarUrl = storageGet('spark_player_avatar_url', '');
const savedUid = storageGet('spark_player_uid', '28471930');
const savedMmr = parseInt(storageGet('spark_player_mmr', '2150'), 10);
const savedLevel = parseInt(storageGet('spark_player_level', '42'), 10);
const savedFc = parseInt(storageGet('spark_player_fc', '14500'), 10);

function getRankFromMMR(mmr) {
  if (mmr >= 2500) return ranks.supernova;
  if (mmr >= 2000) return ranks.inferno;
  if (mmr >= 1500) return ranks.blaze;
  if (mmr >= 1000) return ranks.ignite;
  if (mmr >= 500) return ranks.flare;
  return ranks.ember;
}

let savedClan = null;
if (savedId === 'usr_phantom') {
  savedClan = {
    id:    'c1',
    name:  'Shadow Syndicate',
    tag:   'SHDW',
    bg:    'linear-gradient(135deg, #1A1A1D, #FF6B2C)',
    image: 'https://api.dicebear.com/7.x/bottts/svg?seed=SHDW&backgroundColor=transparent',
  };
} else {
  const localClanStr = storageGet('spark_player_clan');
  if (localClanStr) {
    try {
      savedClan = JSON.parse(localClanStr);
    } catch(e) {
      console.error(e);
    }
  }
}

export const player = {
  id:          savedId,
  gamertag:    savedGamertag,
  avatar_url:  savedAvatarUrl,
  uid:         savedUid,
  fc:          savedFc,         // used by challenge.js
  fc_balance:  savedFc,         // used by wallet.js
  mmr:         savedMmr,
  reputation:  98,
  level:       savedLevel,
  is_verified: true,
  role:        'player',
  rank:        getRankFromMMR(savedMmr),
  clan:        savedClan,
  stats: {
    kills:    savedId === 'usr_phantom' ? 4892 : 0,
    kd:       savedId === 'usr_phantom' ? 3.42 : 0.0,
    winRate:  savedId === 'usr_phantom' ? 68 : 0,
    matches:  savedId === 'usr_phantom' ? 1250 : 0,
    earnings: savedId === 'usr_phantom' ? 45000 : 0,
  },
  // profile.js checks a.earned for achievements count display
  achievements: [
    { id: 1, name: 'First Blood',    icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`, earned: true  },
    { id: 2, name: 'Sharpshooter',   icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>`, earned: true  },
    { id: 3, name: 'Squad Leader',   icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`, earned: true  },
    { id: 4, name: 'Booyah Master',  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5C7 4 7 7 7 7"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5C17 4 17 7 17 7"/><path d="M4 22h16"/><path d="M10 22V8h4v14"/></svg>`, earned: true  },
    { id: 5, name: 'Diamond Grind',  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"/></svg>`, earned: true  },
    { id: 6, name: 'Untouchable',    icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`, earned: false },
    { id: 7, name: 'Clan Champion',  icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`, earned: false },
    { id: 8, name: 'Legend',         icon: `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20h20L12 3 2 20z"/><line x1="12" y1="9" x2="12" y2="14"/><circle cx="12" cy="17" r="1"/></svg>`, earned: false },
  ],
  // profile.js uses: placement, mode, map, kills, time, ago
  matchHistory: [
    { id: 'mh1', placement: 1,  mode: 'Battle Royale', map: 'Bermuda',   kills: 14, time: '18:34', ago: '2h ago'    },
    { id: 'mh2', placement: 3,  mode: 'Clash Squad',   map: 'Purgatory', kills: 8,  time: '9:12',  ago: '5h ago'    },
    { id: 'mh3', placement: 1,  mode: '1v1 Arena',     map: 'Kalahari',  kills: 22, time: '12:45', ago: 'Yesterday' },
    { id: 'mh4', placement: 2,  mode: 'Battle Royale', map: 'Bermuda',   kills: 10, time: '20:02', ago: '2 days ago'},
    { id: 'mh5', placement: 8,  mode: 'Clash Squad',   map: 'Alpyne',    kills: 5,  time: '7:33',  ago: '3 days ago'},
  ],
};

// -------- Tournaments --------
// IDs are strings like 't1', 't2' — tournament-detail.js was finding with parseInt but we
// use the string id directly. The find fallback to tournaments[0] still covers mismatch.

const defaultTournaments = [
  {
    id:        't1',
    name:      'Rush Zone Summer Championship',
    map:       'Bermuda',
    mode:      'Battle Royale',
    type:      'squad',
    entryFee:  500,
    prizePool: 250000,
    slots:     { filled: 64, total: 64 },
    startTime: new Date().toISOString(),
    status:    'live',
    banner:    'linear-gradient(135deg, #FF6B2C 0%, #FFD700 100%)',
  },
  {
    id:        't2',
    name:      'Weekend Brawl — Purgatory',
    map:       'Purgatory',
    mode:      'Clash Squad',
    type:      'duo',
    entryFee:  100,
    prizePool: 25000,
    slots:     { filled: 12, total: 32 },
    startTime: new Date(Date.now() + 7200000).toISOString(),
    status:    'upcoming',
    banner:    'linear-gradient(135deg, #00C6FF 0%, #0072FF 100%)',
  },
  {
    id:        't3',
    name:      'Sniper Showdown — Solo',
    map:       'Kalahari',
    mode:      'Deathmatch',
    type:      'solo',
    entryFee:  50,
    prizePool: 10000,
    slots:     { filled: 48, total: 100 },
    startTime: new Date(Date.now() + 86400000).toISOString(),
    status:    'upcoming',
    banner:    'linear-gradient(135deg, #8A2BE2 0%, #4B0082 100%)',
  },
  {
    id:        't4',
    name:      'Pro League S3 Qualifiers',
    map:       'Bermuda',
    mode:      'Battle Royale',
    type:      'ranked',
    entryFee:  1000,
    prizePool: 500000,
    slots:     { filled: 16, total: 24 },
    startTime: new Date(Date.now() + 172800000).toISOString(),
    status:    'upcoming',
    banner:    'linear-gradient(135deg, #C0C0C0 0%, #888 100%)',
  },
  {
    id:        't5',
    name:      'Alpyne Chaos Cup',
    map:       'Alpyne',
    mode:      'Clash Squad',
    type:      'squad',
    entryFee:  200,
    prizePool: 50000,
    slots:     { filled: 8, total: 16 },
    startTime: new Date(Date.now() + 259200000).toISOString(),
    status:    'upcoming',
    banner:    'linear-gradient(135deg, #43cea2 0%, #185a9d 100%)',
  },
  {
    id:        't6',
    name:      'Open Ranked — Gold Division',
    map:       'Purgatory',
    mode:      'Battle Royale',
    type:      'open',
    entryFee:  0,
    prizePool: 5000,
    slots:     { filled: 30, total: 50 },
    startTime: new Date(Date.now() + 432000000).toISOString(),
    status:    'upcoming',
    banner:    'linear-gradient(135deg, #FFD700 0%, #DAA520 100%)',
  },
];

let loadedTournaments = [...defaultTournaments];
try {
  const stored = storageGet('spark_tournaments');
  if (stored) {
    loadedTournaments = JSON.parse(stored);
  } else {
    storageSet('spark_tournaments', JSON.stringify(defaultTournaments));
  }
} catch (e) {
  console.error('Storage load failed for tournaments', e);
}

export const tournaments = loadedTournaments;

export function saveTournamentsToStorage() {
  try {
    storageSet('spark_tournaments', JSON.stringify(tournaments));
  } catch (e) {
    console.error('Storage save failed for tournaments', e);
  }
}


// -------- Clans --------
// clan-detail.js uses: clan.roster[] with { name, role, rank: {bg, emblem, name}, kills }

export const clans = [
  {
    id:          'c1',
    name:        'Shadow Syndicate',
    tag:         'SHDW',
    leader:      'PHANTOM',
    members:     45,
    maxMembers:  50,
    trophies:    12500,
    requirement: 'Diamond+',
    description: 'Elite competitive clan. Founded 2023. We grind hard and play harder. Tryouts open — Diamond rank minimum.',
    image:       'https://api.dicebear.com/7.x/bottts/svg?seed=SHDW&backgroundColor=transparent',
    bg:          'linear-gradient(135deg, #1A1A1D, #FF6B2C)',
    winRate:     68,
    wars:        { won: 45, total: 60 },
    rank:        1,
    roster: [
      { name: 'PHANTOM', role: 'Leader',  rank: ranks.inferno,  kills: 4892 },
      { name: 'SPECTER',  role: 'Officer', rank: ranks.inferno,  kills: 3120 },
      { name: 'RAZE',     role: 'Member',  rank: ranks.blaze, kills: 2450 },
      { name: 'CLUTCH',   role: 'Member',  rank: ranks.blaze, kills: 1980 },
      { name: 'VIPER',    role: 'Member',  rank: ranks.ignite,     kills: 1340 },
    ],
  },
  {
    id:          'c2',
    name:        'Neon Ninjas',
    tag:         'NEON',
    leader:      'RYUJIN',
    members:     32,
    maxMembers:  50,
    trophies:    9500,
    requirement: 'Platinum+',
    description: 'Fast-paced aggression. Join us and move like lightning.',
    image:       'https://api.dicebear.com/7.x/bottts/svg?seed=NEON&backgroundColor=transparent',
    bg:          'linear-gradient(135deg, #00C6FF, #0072FF)',
    winRate:     62,
    wars:        { won: 30, total: 50 },
    rank:        4,
    roster: [
      { name: 'RYUJIN',  role: 'Leader',  rank: ranks.inferno,  kills: 3800 },
      { name: 'BLAZE',   role: 'Officer', rank: ranks.blaze, kills: 2200 },
      { name: 'FLUX',    role: 'Member',  rank: ranks.blaze, kills: 1700 },
      { name: 'STROBE',  role: 'Member',  rank: ranks.ignite,     kills: 1100 },
    ],
  },
  {
    id:          'c3',
    name:        'Cyber Wolves',
    tag:         'WOLF',
    leader:      'ALPHA',
    members:     50,
    maxMembers:  50,
    trophies:    11200,
    requirement: 'Diamond+',
    description: 'Unstoppable pack mentality. We move as one.',
    image:       'https://api.dicebear.com/7.x/bottts/svg?seed=WOLF&backgroundColor=transparent',
    bg:          'linear-gradient(135deg, #8A2BE2, #4B0082)',
    winRate:     65,
    wars:        { won: 40, total: 55 },
    rank:        2,
    roster: [
      { name: 'ALPHA',   role: 'Leader',  rank: ranks.supernova,     kills: 6200 },
      { name: 'GHOST',   role: 'Officer', rank: ranks.inferno,  kills: 4100 },
      { name: 'NOVA',    role: 'Member',  rank: ranks.inferno,  kills: 3300 },
      { name: 'WRAITH',  role: 'Member',  rank: ranks.blaze, kills: 2100 },
    ],
  },
  {
    id:          'c4',
    name:        'Death Bringers',
    tag:         'DTH',
    leader:      'REAPER',
    members:     48,
    maxMembers:  50,
    trophies:    10800,
    requirement: 'Gold+',
    description: 'Fear the reaper. Every match is a funeral.',
    image:       'https://api.dicebear.com/7.x/bottts/svg?seed=DTH&backgroundColor=transparent',
    bg:          'linear-gradient(135deg, #DC143C, #8B0000)',
    winRate:     59,
    wars:        { won: 35, total: 60 },
    rank:        3,
    roster: [
      { name: 'REAPER',  role: 'Leader',  rank: ranks.inferno,  kills: 5100 },
      { name: 'VORTEX',  role: 'Officer', rank: ranks.inferno,  kills: 3700 },
      { name: 'GRIM',    role: 'Member',  rank: ranks.blaze, kills: 2400 },
      { name: 'SLAYZ',   role: 'Member',  rank: ranks.ignite,     kills: 1900 },
    ],
  },
  {
    id:          'c5',
    name:        'Blaze Squad',
    tag:         'BLZ',
    leader:      'IGNITE',
    members:     20,
    maxMembers:  50,
    trophies:    7200,
    requirement: 'Gold+',
    description: 'Rising squad looking for dedicated grinders. All roles open.',
    image:       'https://api.dicebear.com/7.x/bottts/svg?seed=BLZ&backgroundColor=transparent',
    bg:          'linear-gradient(135deg, #FF8C00, #FF4500)',
    winRate:     54,
    wars:        { won: 18, total: 35 },
    rank:        5,
    roster: [
      { name: 'IGNITE',  role: 'Leader',  rank: ranks.blaze, kills: 2600 },
      { name: 'FLARE',   role: 'Member',  rank: ranks.ignite,     kills: 1500 },
    ],
  },
];

// -------- Live Match --------
// live-match.js uses: teams[].name, teams[].image, teams[].bg, teams[].score
// stats: { totalAlive, totalPlayers, circlePhase }
// aliveTeams[]: { tag, alive, total, color }
// killFeed[]: { killer, action, victim, weapon }

export const liveMatch = {
  id:      'm_live_1',
  map:     'Purgatory',
  mode:    'Squad Clash',
  timer:   '14:23',
  viewers: 1450,
  teams: [
    {
      tag:   'SHDW',
      name:  'Shadow Syndicate',
      score: 2,
      bg:    clans[0].bg,
      image: clans[0].image,
    },
    {
      tag:   'NEON',
      name:  'Neon Ninjas',
      score: 1,
      bg:    clans[1].bg,
      image: clans[1].image,
    },
  ],
  stats: {
    totalAlive:   18,
    totalPlayers: 48,
    circlePhase:  'Phase 4',
  },
  aliveTeams: [
    { tag: 'SHDW', alive: 3, total: 4, color: '#FF6B2C' },
    { tag: 'NEON', alive: 2, total: 4, color: '#00C6FF' },
    { tag: 'WOLF', alive: 4, total: 4, color: '#8A2BE2' },
    { tag: 'DTH',  alive: 1, total: 4, color: '#DC143C' },
    { tag: 'BLZ',  alive: 3, total: 4, color: '#FF8C00' },
    { tag: 'SOLO', alive: 2, total: 4, color: '#43cea2' },
  ],
  killFeed: [
    { killer: 'PHANTOM', action: 'eliminated', victim: 'STROBE', weapon: 'M14' },
    { killer: 'ALPHA',   action: 'eliminated', victim: 'CLUTCH', weapon: 'AWM' },
    { killer: 'RYUJIN',  action: 'knocked',    victim: 'RAZE',   weapon: 'AK' },
    { killer: 'REAPER',  action: 'eliminated', victim: 'NOVA',   weapon: 'Shotgun' },
    { killer: 'GHOST',   action: 'eliminated', victim: 'FLARE',  weapon: 'MP5' },
  ],
};

// -------- Community Posts --------

export const posts = [
  {
    id:        'p1',
    type:      'announcement',
    pinned:    true,
    timestamp: Date.now() - 300000,
    content:   'Rush Zone Season 3 is OFFICIALLY LIVE!\n\nNew this season:\n• 1v1 Arena with live FC escrow\n• Clan Wars Leaderboard\n• Reputation System overhaul\n• Anti-cheat upgrades\n\nPrize pool increased to 500K FC across all tournaments. Play fair, grind hard.',
    likes:     3820,
    comments:  512,
    shares:    289,
    author: {
      name:        'TASEER',
      emoji:       '',
      is_official: true,
      clan:        'ADMIN',
      rank:        ranks.supernova,
    },
  },
  {
    id:        'p2',
    type:      'match',
    pinned:    false,
    timestamp: Date.now() - 3600000,
    content:   'Insane clutch in the final circle — carried the whole squad on my back. 14 kills and a BOOYAH.',
    likes:     450,
    comments:  82,
    shares:    15,
    author: {
      name:        'PHANTOM',
      emoji:       '',
      is_official: false,
      clan:        'SHDW',
      rank:        ranks.inferno,
    },
    matchResult: {
      mode:      'Battle Royale',
      placement: 1,
      kills:     14,
      damage:    4520,
    },
  },
  {
    id:        'p3',
    type:      'announcement',
    pinned:    false,
    timestamp: Date.now() - 7200000,
    content:   'Reminder: zero tolerance for teaming, ghosting, or hacking. 45 accounts permanently banned this week. Evidence-based reports ONLY to Rush Zone Support.',
    likes:     2500,
    comments:  420,
    shares:    150,
    author: {
      name:        'LEGEND07',
      emoji:       '',
      is_official: true,
      clan:        'ADMIN',
      rank:        ranks.supernova,
    },
  },
  {
    id:        'p4',
    type:      'recruitment',
    pinned:    false,
    timestamp: Date.now() - 14400000,
    content:   'Neon Ninjas [NEON] are recruiting! Looking for 2 Platinum+ players for Pro League Qualifiers. DM RYUJIN. Must be active daily.',
    likes:     120,
    comments:  45,
    shares:    8,
    author: {
      name:        'RYUJIN',
      emoji:       '',
      is_official: false,
      clan:        'NEON',
      rank:        ranks.blaze,
    },
  },
  {
    id:        'p5',
    type:      'achievement',
    pinned:    false,
    timestamp: Date.now() - 86400000,
    content:   'Just hit Diamond I after 3 months of grinding. The rank progress system in Rush Zone is actually motivating me more than the game itself.',
    likes:     320,
    comments:  24,
    shares:    2,
    author: {
      name:        'GHOST',
      emoji:       '',
      is_official: false,
      clan:        'WOLF',
      rank:        ranks.inferno,
    },
  },
  {
    id:           'p6',
    type:         'clip',
    pinned:       false,
    timestamp:    Date.now() - 172800000,
    content:      'My best moment this season — 1v4 clutch with a shotgun. Posting the full clip later.',
    likes:        890,
    comments:     67,
    shares:       44,
    hasMedia:     true,
    mediaGradient:'linear-gradient(135deg, #1A1A1D 0%, #FF6B2C 100%)',
    author: {
      name:        'VORTEX',
      emoji:       '',
      is_official: false,
      clan:        'DTH',
      rank:        ranks.ignite,
    },
  },
  {
    id:        'p7',
    type:      'challenge',
    pinned:    false,
    timestamp: Date.now() - 259200000,
    content:   'GGs to NOVA — that was an actual war. Rematching next week.',
    likes:     230,
    comments:  18,
    shares:    5,
    challengeResult: {
      winner: 'PHANTOM',
      loser:  'NOVA',
      stake:  500,
    },
    author: {
      name:        'PHANTOM',
      emoji:       '',
      is_official: false,
      clan:        'SHDW',
      rank:        ranks.inferno,
    },
  },
];

// -------- Wallet --------
// wallet-card.js reads wallet.balance
// wallet.js maps wallet.transactions[] with: title, desc, amount, time, type

export const wallet = {
  balance: 14500,
  transactions: [
    { id: 'tx1', type: 'win',      title: 'Tournament Win',    desc: 'Rush Zone Summer Championship',    amount:  12500, time: 'Today, 2:30 PM'     },
    { id: 'tx2', type: 'entry',    title: 'Tournament Entry',  desc: 'Weekend Brawl — Duo',          amount:  -100,  time: 'Today, 11:00 AM'    },
    { id: 'tx3', type: 'reward',   title: 'Daily Reward',      desc: '7-day login streak bonus',     amount:   50,   time: 'Yesterday'          },
    { id: 'tx4', type: 'win',      title: '1v1 Arena Win',     desc: 'vs. VORTEX — 500 FC stake',    amount:  500,   time: 'Yesterday'          },
    { id: 'tx5', type: 'entry',    title: 'Arena Entry',       desc: '1v1 Challenge vs. NOVA',       amount: -500,   time: '2 days ago'         },
    { id: 'tx6', type: 'deposit',  title: 'FC Deposit',        desc: 'EasyPaisa • TID: 8812930',     amount:  5000,  time: '3 days ago'         },
    { id: 'tx7', type: 'send',     title: 'Sent to GHOST',     desc: 'Clan fund transfer',           amount: -200,   time: '4 days ago'         },
    { id: 'tx8', type: 'withdraw', title: 'Withdrawal',        desc: 'JazzCash • 0331XXXXXXX',       amount: -2000,  time: 'Last week'          },
  ],
};

// -------- Mutation Helpers --------

export function updatePlayer(updates) {
  Object.assign(player, updates);
  if (updates.gamertag) {
    storageSet('spark_player_gamertag', updates.gamertag);
  }
  if (updates.avatar_url !== undefined) {
    storageSet('spark_player_avatar_url', updates.avatar_url);
  }
  if (updates.mmr !== undefined) {
    storageSet('spark_player_mmr', updates.mmr.toString());
    player.rank = getRankFromMMR(updates.mmr);
  }
  if (updates.level !== undefined) {
    storageSet('spark_player_level', updates.level.toString());
  }
  if (updates.fc !== undefined) {
    storageSet('spark_player_fc', updates.fc.toString());
    player.fc_balance = updates.fc;
  }
  if (updates.clan !== undefined) {
    storageSet('spark_player_clan', updates.clan ? JSON.stringify(updates.clan) : '');
  }

  const currentId = storageGet('spark_player_id', 'usr_phantom');
  try {
    const usersStr = storageGet('spark_users');
    if (usersStr) {
      const users = JSON.parse(usersStr);
      const userIndex = users.findIndex(u => u.id === currentId);
      if (userIndex !== -1) {
        users[userIndex] = {
          ...users[userIndex],
          gamertag: player.gamertag,
          avatar_url: player.avatar_url,
          mmr: player.mmr,
          level: player.level,
          fc: player.fc,
          clan: player.clan
        };
        storageSet('spark_users', JSON.stringify(users));
      }
    }
  } catch (e) {
    console.error("Error updating user in spark_users database", e);
  }
}

export function joinClan(clanId) {
  // Accept both string 'c1' and legacy numeric id
  const clan = clans.find(c => c.id === clanId || c.id === String(clanId));
  if (clan && clan.members < clan.maxMembers) {
    clan.members += 1;
    player.clan = { id: clan.id, name: clan.name, tag: clan.tag, bg: clan.bg, image: clan.image };
  }
}

export function createClan(clanData) {
  clans.push(clanData);
}

export function updateClan(id, updates) {
  const c = clans.find(x => x.id === id);
  if (c) Object.assign(c, updates);
}
