/* PocketGram v1.0.0 — a phone-style shell for desktop Instagram.
   Everything is additive: the extension adds classes + a few host nodes and
   never rewrites Instagram's own React tree. */
(() => {
  'use strict';

  if (window.top !== window) return;
  const TEST = !!window.__POCKETGRAM_TEST__;
  try { document.documentElement.dataset.pocketgram = '1.1.0'; } catch (e) {}

  const DEFAULTS = {
    enabled: true,
    frame: true,
    appbar: true,
    chatThemes: true,
    likes: true,
    reelsFriends: true,
    customThemes: {}
  };

  /* Mobile-first palettes modelled on the Instagram app's chat theme picker:
     wallpapers ("Themes") plus bubble-only "Colors & gradients". */
  const THEMES = [
    { id: 'auto', name: 'Auto', kind: 'wallpaper', bg: 'linear-gradient(135deg,#241b3a,#0f2a3d)', out: '#3797f0' },
    { id: 'love', name: 'Love', kind: 'wallpaper', bg: 'radial-gradient(120% 90% at 15% 10%,#ff9ab5 0%,transparent 60%),radial-gradient(110% 100% at 90% 90%,#ff3b6b 0%,transparent 65%),linear-gradient(160deg,#5a1230,#2a0716)', out: '#ffb3c8', outText: '#2b0d1a' },
    { id: 'lollipop', name: 'Lollipop', kind: 'wallpaper', bg: 'radial-gradient(120% 90% at 20% 0%,#ffd1e8 0%,transparent 55%),radial-gradient(100% 100% at 85% 100%,#8a5cff 0%,transparent 60%),linear-gradient(150deg,#ff6fb5,#6d3cff)', out: '#ffb3dd', outText: '#2b0d1a' },
    { id: 'sunset', name: 'Sunset', kind: 'wallpaper', bg: 'linear-gradient(165deg,#ff9a3d 0%,#ff5e62 45%,#7a1f5c 100%)', out: '#ff7a2f' },
    { id: 'ocean', name: 'Ocean', kind: 'wallpaper', bg: 'radial-gradient(110% 80% at 10% 10%,#5ee7ff 0%,transparent 55%),linear-gradient(160deg,#0b4a6f,#041c33 90%)', out: '#1fa8e0' },
    { id: 'aurora', name: 'Aurora', kind: 'wallpaper', bg: 'radial-gradient(90% 80% at 15% 20%,#00ffc8 0%,transparent 55%),radial-gradient(90% 80% at 85% 30%,#7a5cff 0%,transparent 55%),linear-gradient(180deg,#031f2b,#0b0a26)', out: '#2de2b6' },
    { id: 'lavender', name: 'Lavender', kind: 'wallpaper', bg: 'radial-gradient(120% 90% at 80% 10%,#e0c3ff 0%,transparent 55%),linear-gradient(160deg,#8a6bff,#3b2464)', out: '#8a6bff' },
    { id: 'midnight', name: 'Midnight', kind: 'wallpaper', bg: 'radial-gradient(100% 80% at 20% 0%,#274b8f 0%,transparent 55%),linear-gradient(180deg,#0b1220,#04060b)', out: '#3d7bfd' },
    { id: 'peach', name: 'Peach', kind: 'wallpaper', bg: 'radial-gradient(120% 90% at 20% 0%,#ffd6c2 0%,transparent 55%),linear-gradient(160deg,#ff9f7a,#b3543c)', out: '#ff7a4d', inBg: 'rgba(255,255,255,.88)', inText: '#3a1c12' },
    { id: 'mint', name: 'Mint', kind: 'wallpaper', bg: 'radial-gradient(120% 90% at 80% 0%,#c9ffe3 0%,transparent 55%),linear-gradient(160deg,#79e3b6,#155a49)', out: '#0fae7a', inBg: 'rgba(255,255,255,.9)', inText: '#123a2d' },
    { id: 'cherry', name: 'Cherry', kind: 'wallpaper', bg: 'radial-gradient(120% 100% at 20% 10%,#ff8a8a 0%,transparent 60%),linear-gradient(160deg,#7a0b1e,#2b040c)', out: '#ff4d5e' },
    { id: 'disco', name: 'Disco', kind: 'wallpaper', bg: 'conic-gradient(from 210deg at 50% 50%,#ff3b6b,#ffb13b,#3bff9e,#3bb6ff,#a63bff,#ff3b6b)', out: '#ff3b9e', inBg: 'rgba(20,20,26,.72)', inText: '#fff' },
    { id: 'coffee', name: 'Coffee', kind: 'wallpaper', bg: 'radial-gradient(110% 90% at 20% 0%,#d8b08c 0%,transparent 55%),linear-gradient(160deg,#4a3022,#150c08)', out: '#b07a52' },
    { id: 'forest', name: 'Forest', kind: 'wallpaper', bg: 'radial-gradient(120% 90% at 80% 10%,#5c9e4a 0%,transparent 55%),linear-gradient(170deg,#12351f,#040f08)', out: '#2f8f52' },
    { id: 'bloom', name: 'Bloom', kind: 'wallpaper', bg: 'radial-gradient(90% 80% at 20% 10%,#ffb3d1 0%,transparent 55%),radial-gradient(80% 80% at 90% 80%,#9be7c4 0%,transparent 55%),linear-gradient(150deg,#5b2a52,#1d3b35)', out: '#e0578c' },
    { id: 'blue', name: 'Blue', kind: 'color', plain: true, out: '#3797f0' },
    { id: 'violet', name: 'Violet', kind: 'color', plain: true, out: '#8a5cff' },
    { id: 'pink', name: 'Pink', kind: 'color', plain: true, out: '#ff3b7b' },
    { id: 'green', name: 'Green', kind: 'color', plain: true, out: '#25a86b' },
    { id: 'amber', name: 'Amber', kind: 'color', plain: true, out: '#e08a12' },
    { id: 'graphite', name: 'Graphite', kind: 'color', plain: true, out: '#5c5c68' },
    { id: 'gradient', name: 'Gradient', kind: 'color', plain: true, out: 'linear-gradient(135deg,#ff8a00,#e52e71)' }
  ];
  const THEME_MAP = new Map(THEMES.map(t => [t.id, t]));

  const RESERVED = new Set([
    'explore', 'reels', 'direct', 'accounts', 'p', 'reel', 'stories', 'create',
    'legal', 'about', 'developer', 'api', 'web', 'emoji', 'challenges', 'session',
    'privacy', 'terms', 'your_activity', 'downloads', 'lite', 'popular', 'topics',
    'directory', 'invites', 'emailsignup', 'select', 'reelsaudio', 's'
  ]);

  const ICON = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.1 10.6 12 3l8.9 7.6V21h-6.2v-6.2H9.3V21H3.1V10.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="7.1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m16.2 16.2 4.4 4.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    reels: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.2" y="4.4" width="17.6" height="15.2" rx="4.2" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="m3.6 9.2 16.8-3M9 5.4l2.6 3.4M14.6 4.6l2.6 3.4" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="m10.4 11.6 4.4 2.6-4.4 2.6v-5.2Z" fill="currentColor"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M12 8v8M8 12h8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    profile: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.8" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="12" cy="9.7" r="3.1" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M5.8 18.2c1.1-2.4 3.4-3.7 6.2-3.7s5.1 1.3 6.2 3.7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2S3.8 15.3 3.8 9.6A4.6 4.6 0 0 1 12 6.5a4.6 4.6 0 0 1 8.2 3.1c0 5.7-8.2 10.6-8.2 10.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    message: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 11.6c0 4.2-3.8 7.6-8.5 7.6-1.1 0-2.2-.2-3.2-.6L4 20l1.5-4.1a7 7 0 0 1-1.5-4.3C4 7.4 7.8 4 12.5 4s8 3.4 8 7.6Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    palette: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.2a8.8 8.8 0 0 0 0 17.6c1.4 0 2.3-1 2.3-2.2 0-.6-.2-1.1-.6-1.6-.3-.4-.5-.8-.5-1.3 0-1 .8-1.8 1.9-1.8h1.5c2 0 3.6-1.6 3.6-3.6C20.2 6.3 16.6 3.2 12 3.2Z" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="8.2" cy="9" r="1.15" fill="currentColor"/><circle cx="12" cy="7.2" r="1.15" fill="currentColor"/><circle cx="15.8" cy="9" r="1.15" fill="currentColor"/><circle cx="8.2" cy="13.2" r="1.15" fill="currentColor"/></svg>',
    friends: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="3.1" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16.4" cy="9.8" r="2.5" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.6 19c.6-3.1 2.7-5 5.4-5s4.8 1.9 5.4 5M13.6 18.6c.4-2.2 1.8-3.6 3.7-3.6s3.2 1.3 3.7 3.6" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>'
  };

  const state = {
    settings: { ...DEFAULTS },
    observer: null,
    scanTimer: 0,
    clockTimer: 0,
    route: '',
    profileHref: '/',
    profileMem: new Map(),
    queue: [],
    active: 0,
    peek: null,
    peekTimer: 0,
    built: false,
    booted: false,
    artThemes: [],
    reelFriends: [],
    reelCode: '',
    reelLoading: false,
    reelAttempted: false,
    friendsMode: false
  };

  const q = (sel, root = document) => root.querySelector(sel);
  const qa = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const currentPath = () => (TEST && window.__PG_TEST_ROUTE__) || location.pathname;
  const isThread = () => /^\/direct\/t\//.test(currentPath());
  const isInbox = () => /^\/direct\//.test(currentPath()) && !isThread();
  const isReels = () => /^\/reels?(\/|$)/.test(currentPath());

  function visible(el) {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const s = getComputedStyle(el);
    return s.display !== 'none' && s.visibility !== 'hidden';
  }

  function isLoginPage() {
    return !!q('input[name="username"]') && !q('main');
  }

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function gradientFor(name) {
    const palettes = [
      ['#ff9a3d', '#ff3b6b'], ['#7a5cff', '#3bb6ff'], ['#00c2a8', '#0b6e99'],
      ['#ff6fb5', '#8a5cff'], ['#f7b733', '#fc4a1a'], ['#43cea2', '#185a9d'],
      ['#ee9ca7', '#ff5f6d'], ['#8e2de2', '#4a00e0'], ['#f7971e', '#ffd200'],
      ['#56ccf2', '#2f80ed'], ['#f953c6', '#b91d73'], ['#11998e', '#38ef7d']
    ];
    const p = palettes[hash(name) % palettes.length];
    return `linear-gradient(135deg,${p[0]},${p[1]})`;
  }

  /* ---------------- storage ---------------- */

  function store() {
    try {
      if (window.chrome && chrome.storage && chrome.storage.sync) return chrome.storage.sync;
    } catch (e) {}
    return null;
  }

  function loadSettings() {
    return new Promise(resolve => {
      const s = store();
      if (!s) return resolve({ ...DEFAULTS });
      try {
        s.get(DEFAULTS, got => {
          const merged = { ...DEFAULTS, ...(got || {}) };
          merged.customThemes = { ...((got && got.customThemes) || {}) };
          resolve(merged);
        });
      } catch (e) {
        resolve({ ...DEFAULTS });
      }
    });
  }

  function saveSettings(patch) {
    const s = store();
    if (!s) return;
    try { s.set(patch); } catch (e) {}
  }

  function localStore() {
    try {
      if (window.chrome && chrome.storage && chrome.storage.local) return chrome.storage.local;
    } catch (e) {}
    return null;
  }

  function loadArtThemes() {
    return new Promise(resolve => {
      const s = localStore();
      if (!s) return resolve(Array.isArray(window.__PG_ART_THEMES__) ? window.__PG_ART_THEMES__ : []);
      try {
        s.get({ pgArtThemes: [] }, got => resolve(Array.isArray(got && got.pgArtThemes) ? got.pgArtThemes : []));
      } catch (e) { resolve([]); }
    });
  }

  function saveArtThemes(list) {
    state.artThemes = list;
    const s = localStore();
    if (!s) return;
    try { s.set({ pgArtThemes: list }); } catch (e) {}
  }

  /* ---------------- boot + route ---------------- */

  function applySettings() {
    const s = state.settings;
    const on = !!s.enabled && !isLoginPage();
    const root = document.documentElement;
    root.classList.toggle('pg-on', on);
    root.classList.toggle('pg-frame', on && s.frame);
    root.classList.toggle('pg-appbar-on', on && s.appbar);
    root.classList.toggle('pg-chat-on', on && s.chatThemes);
    root.classList.toggle('pg-likes-on', on && s.likes);
    root.classList.toggle('pg-light', detectLight());
    if (on) buildChrome();
    updateTabs();
    applyRouteClasses();
  }

  function detectLight() {
    try {
      const bg = getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g);
      if (!bg || bg.length < 3) return false;
      const [r, g, b] = bg.map(Number);
      return (0.2126 * r + 0.7152 * g + 0.0722 * b) > 140;
    } catch (e) { return false; }
  }

  function applyRouteClasses() {
    const p = currentPath();
    const root = document.documentElement;
    const thread = /^\/direct\/t\//.test(p);
    const reels = /^\/reels?(\/|$)/.test(p);
    const on = root.classList.contains('pg-on');
    const reelsUI = on && reels && state.settings.reelsFriends !== false;
    if (!reelsUI) state.friendsMode = false;
    root.classList.toggle('pg-thread', thread);
    root.classList.toggle('pg-inbox', /^\/direct\//.test(p) && !thread);
    root.classList.toggle('pg-profile', /^\/[A-Za-z0-9._]+\/?$/.test(p) && !RESERVED.has(p.split('/')[1] || ''));
    root.classList.toggle('pg-reels', reelsUI);
    root.classList.toggle('pg-friends-mode', reelsUI && state.friendsMode);
    if (!thread) closeThemeSheet();
  }

  function buildChrome() {
    if (!document.body || isLoginPage()) return;
    if (state.settings.appbar) buildAppbar();
    buildTabbar();
    buildReelsBar();
    buildReplyBar();
    buildFriendsEmpty();
  }

  function buildFrameEdge() {
    if (q('.pg-frame-edge')) return;
    const el = document.createElement('div');
    el.className = 'pg-frame-edge';
    el.setAttribute('aria-hidden', 'true');
    document.body.append(el);
  }

  function buildStatusBar() {
    if (q('.pg-statusbar')) return;
    const el = document.createElement('div');
    el.className = 'pg-statusbar';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `
      <span class="pg-status-time">9:41</span>
      <span class="pg-island"><i></i></span>
      <span class="pg-status-icons">
        <svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="7" width="2.6" height="4.4" rx=".7" fill="currentColor"/><rect x="4" y="5" width="2.6" height="6.4" rx=".7" fill="currentColor"/><rect x="8" y="2.6" width="2.6" height="8.8" rx=".7" fill="currentColor"/><rect x="12" y="0" width="2.6" height="11.4" rx=".7" fill="currentColor"/></svg>
        <svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 10.8 5.4 8.1a3.7 3.7 0 0 1 5.2 0L8 10.8Zm0-5.2a6.4 6.4 0 0 0-4.5 1.9L1.7 5.7a9 9 0 0 1 12.6 0l-1.8 1.8A6.4 6.4 0 0 0 8 5.6Z" fill="currentColor"/></svg>
        <span class="pg-battery"><i></i></span>
      </span>`;
    document.body.append(el);
    updateClock();
    if (!state.clockTimer) state.clockTimer = setInterval(updateClock, 20000);
  }

  function updateClock() {
    const el = q('.pg-status-time');
    if (!el) return;
    if (TEST) { el.textContent = '9:41'; return; }
    const d = new Date();
    const h = d.getHours() % 12 || 12;
    el.textContent = `${h}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function buildAppbar() {
    if (q('.pg-appbar')) return;
    const el = document.createElement('div');
    el.className = 'pg-appbar';
    el.innerHTML = `
      <a class="pg-wordmark" href="/" data-pg-nav="/" aria-label="Instagram home">Instagram</a>
      <div class="pg-appbar-actions">
        <button class="pg-iconbtn" type="button" data-pg-nav="/accounts/activity/" aria-label="Notifications">${ICON.heart}</button>
        <button class="pg-iconbtn" type="button" data-pg-nav="/direct/inbox/" aria-label="Messages">${ICON.message}</button>
      </div>`;
    document.body.append(el);
    el.addEventListener('click', e => {
      const nav = e.target.closest('[data-pg-nav]');
      if (!nav) return;
      e.preventDefault();
      go(nav.dataset.pgNav);
    });
  }

  function myProfileHref() {
    const candidates = qa('a[href]').filter(a => {
      if (a.closest('.pg-tabbar,.pg-appbar,.pg-theme-sheet,.pg-peek')) return false;
      const href = a.getAttribute('href') || '';
      if (!/^\/[A-Za-z0-9._]+\/?$/.test(href)) return false;
      const img = a.querySelector('img[alt]');
      return !!img && /profile picture/i.test(img.getAttribute('alt') || '');
    });
    const found = candidates.map(a => a.getAttribute('href'))[0];
    if (found) state.profileHref = found.endsWith('/') ? found : found + '/';
    return state.profileHref || '/';
  }

  function buildTabbar() {
    if (q('.pg-tabbar')) return;
    const tabs = [
      { id: 'home', href: '/', icon: ICON.home },
      { id: 'search', href: '/explore/', icon: ICON.search },
      { id: 'reels', href: '/reels/', icon: ICON.reels },
      { id: 'create', href: '/create/select/', icon: ICON.plus },
      { id: 'profile', href: '/', icon: ICON.profile }
    ];
    const el = document.createElement('nav');
    el.className = 'pg-tabbar';
    el.setAttribute('aria-label', 'Mobile navigation');
    tabs.forEach(t => {
      const a = document.createElement('a');
      a.className = 'pg-tab';
      a.dataset.tab = t.id;
      a.href = t.href;
      a.setAttribute('aria-label', t.id.charAt(0).toUpperCase() + t.id.slice(1));
      a.innerHTML = `<span class="pg-tab-icon">${t.icon}</span><span class="pg-tab-dot"></span>`;
      el.append(a);
    });
    document.body.append(el);
    el.addEventListener('click', e => {
      const tab = e.target.closest('.pg-tab');
      if (!tab) return;
      e.preventDefault();
      const id = tab.dataset.tab;
      if (id === 'profile') return go(myProfileHref());
      const href = tabs.find(t => t.id === id)?.href || '/';
      go(href);
    });
    updateTabs();
  }

  function updateTabs() {
    const href = myProfileHref();
    const profile = q('.pg-tabbar .pg-tab[data-tab="profile"]');
    if (profile) profile.href = href;
    const p = currentPath();
    qa('.pg-tabbar .pg-tab').forEach(tab => {
      const id = tab.dataset.tab;
      let active = false;
      if (id === 'home') active = p === '/';
      else if (id === 'search') active = /^\/explore/.test(p);
      else if (id === 'reels') active = /^\/reels/.test(p);
      else if (id === 'create') active = /^\/create/.test(p);
      else if (id === 'profile') active = href !== '/' && (p === href || p === href.replace(/\/$/, ''));
      tab.classList.toggle('pg-active', active);
      if (active) tab.setAttribute('aria-current', 'page');
      else tab.removeAttribute('aria-current');
    });
  }

  /* ---------------- Reels / Friends ---------------- */

  function buildReelsBar() {
    if (q('.pg-reels-bar')) return;
    const el = document.createElement('div');
    el.className = 'pg-reels-bar';
    el.innerHTML = `
      <div class="pg-reels-tabs">
        <button type="button" class="pg-reels-tab" data-pg-reels="reels">Reels</button>
        <button type="button" class="pg-reels-tab" data-pg-reels="friends">Friends<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      </div>
      <button type="button" class="pg-reels-cluster" aria-label="Friends who liked this reel"></button>
      <div class="pg-reels-friends-head">
        <button type="button" class="pg-reels-back" aria-label="Back to Reels"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
        <span>With friends</span>
        <button type="button" class="pg-reels-cluster pg-reels-cluster-head" aria-label="Friends who liked this reel"></button>
      </div>`;
    document.body.append(el);
    el.addEventListener('click', e => {
      const tab = e.target.closest('[data-pg-reels]');
      if (tab) {
        if (tab.dataset.pgReels === 'friends') enterFriendsMode();
        else exitFriendsMode();
        return;
      }
      if (e.target.closest('.pg-reels-back')) { exitFriendsMode(); return; }
      if (e.target.closest('.pg-reels-cluster')) enterFriendsMode();
    });
  }

  function buildReplyBar() {
    if (q('.pg-reply-bar')) return;
    const el = document.createElement('div');
    el.className = 'pg-reply-bar';
    el.innerHTML = `
      <button type="button" class="pg-reply-text"></button>
      <div class="pg-reply-emojis">
        <button type="button" data-pg-emoji="😂" aria-label="React with crying laughing">😂</button>
        <button type="button" data-pg-emoji="😍" aria-label="React with heart eyes">😍</button>
        <button type="button" data-pg-emoji="😢" aria-label="React with sad face">😢</button>
        <button type="button" class="pg-reply-send" aria-label="Reply in Direct"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m21 3-8.5 18-2.3-7.2L3 11.5 21 3Z" fill="currentColor"/></svg></button>
      </div>`;
    document.body.append(el);
    el.addEventListener('click', e => {
      const emoji = e.target.closest('[data-pg-emoji]');
      if (emoji) { replyToFirst(emoji.dataset.pgEmoji); return; }
      if (e.target.closest('.pg-reply-text,.pg-reply-send')) replyToFirst('');
    });
  }

  function buildFriendsEmpty() {
    if (q('.pg-friends-empty')) return;
    const el = document.createElement('div');
    el.className = 'pg-friends-empty';
    el.innerHTML = `
      <span class="pg-friends-empty-icon">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="9" r="3.2" fill="none" stroke="currentColor" stroke-width="1.7"/><circle cx="16.5" cy="10" r="2.6" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 19c.6-3.1 2.8-5 5.5-5s4.9 1.9 5.5 5M13.6 19c.4-2.4 1.9-3.8 3.9-3.8 1.9 0 3.3 1.3 3.8 3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>
      </span>
      <b class="pg-friends-empty-title">No friend likes yet</b>
      <span class="pg-friends-empty-copy">Friends who liked this reel will show up here. Keep browsing Reels — the Friends tab fills as you go.</span>
      <div class="pg-friends-empty-actions">
        <button type="button" class="pg-friends-back">Back to Reels</button>
        <button type="button" class="pg-friends-next">Find a friend-liked reel</button>
      </div>`;
    document.body.append(el);
    el.addEventListener('click', e => {
      if (e.target.closest('.pg-friends-back')) exitFriendsMode();
      if (e.target.closest('.pg-friends-next')) openNextFriendReel();
    });
  }

  function enterFriendsMode() {
    if (!isReels()) return;
    state.friendsMode = true;
    document.documentElement.classList.add('pg-friends-mode');
    renderFriendsUI();
    analyzeReel();
  }

  function exitFriendsMode() {
    state.friendsMode = false;
    document.documentElement.classList.remove('pg-friends-mode');
    renderFriendsUI();
  }

  function renderReelClusters() {
    const friends = state.reelFriends.slice(0, 3);
    qa('.pg-reels-cluster').forEach(cluster => {
      cluster.textContent = '';
      if (!friends.length) {
        cluster.classList.add('pg-cluster-empty');
        cluster.innerHTML = ICON.friends;
        cluster.setAttribute('aria-label', state.reelLoading ? 'Looking for friends' : 'Friends who liked this reel');
        return;
      }
      cluster.classList.remove('pg-cluster-empty');
      friends.forEach(f => {
        const span = document.createElement('span');
        span.className = 'pg-cluster-avatar';
        if (f.avatar) {
          const img = document.createElement('img');
          img.src = f.avatar;
          img.alt = '';
          img.referrerPolicy = 'no-referrer';
          img.onerror = () => {
            img.remove();
            span.textContent = (f.username || '?')[0].toUpperCase();
            span.style.background = gradientFor(f.username || '?');
          };
          span.append(img);
        } else {
          span.textContent = (f.username || '?')[0].toUpperCase();
          span.style.background = gradientFor(f.username || '?');
        }
        cluster.append(span);
      });
      if (state.reelFriends.length > 3) {
        const more = document.createElement('span');
        more.className = 'pg-cluster-avatar pg-cluster-more';
        more.textContent = '+' + (state.reelFriends.length - 3);
        cluster.append(more);
      }
      cluster.title = state.reelFriends.map(f => '@' + f.username).join(', ');
    });
  }

  function updateReplyBar() {
    const bar = q('.pg-reply-bar');
    if (!bar) return;
    const friend = state.reelFriends[0];
    const label = bar.querySelector('.pg-reply-text');
    if (!label) return;
    label.textContent = '';
    if (!friend) {
      label.textContent = 'No friend likes on this reel';
      bar.classList.add('pg-reply-empty');
      return;
    }
    bar.classList.remove('pg-reply-empty');
    label.append(document.createTextNode('Reply to '));
    const b = document.createElement('b');
    b.textContent = displayName(friend);
    label.append(b, document.createTextNode("'s Like…"));
  }

  function displayName(friend) {
    if (!friend) return '';
    const full = (friend.name || '').trim();
    return full ? full.split(/\s+/)[0] : friend.username;
  }

  function renderFriendsUI() {
    const root = document.documentElement;
    const active = isReels() && state.friendsMode;
    root.classList.toggle('pg-friends-mode', active);

    const bar = q('.pg-reels-bar');
    if (bar) {
      bar.classList.toggle('pg-friends', active);
      qa('.pg-reels-tab', bar).forEach(tab => {
        const isFriends = tab.dataset.pgReels === 'friends';
        tab.classList.toggle('pg-active', isFriends === active);
      });
    }

    renderReelClusters();
    updateReplyBar();

    const empty = q('.pg-friends-empty');
    if (empty) {
      const show = active && !state.reelLoading && !state.reelFriends.length;
      empty.classList.toggle('pg-show', show);
      const title = empty.querySelector('.pg-friends-empty-title');
      if (title) title.textContent = state.reelLoading ? 'Looking for friends…' : 'No friend likes yet';
    }
  }

  function replyToFirst(emoji) {
    const friend = state.reelFriends[0];
    if (!friend) { toast('No friend likes on this reel yet'); return; }
    const url = state.reelCode ? `https://www.instagram.com/reel/${state.reelCode}/` : '';
    const text = [emoji, url].filter(Boolean).join(' ');
    openDMWith(friend, text);
  }

  async function openDMWith(friend, text) {
    if (TEST) { toast(`Would open DM with @${friend.username}`); return; }
    let threadId = '';
    try { threadId = await findThreadId(friend.username); } catch (e) {}
    try {
      if (threadId) {
        sessionStorage.setItem('pgDmPrefill', JSON.stringify({ text, ts: Date.now() }));
        location.assign(`/direct/t/${threadId}/`);
        return;
      }
    } catch (e) {}
    try { await navigator.clipboard.writeText(text); } catch (e) {}
    toast(`Opening DMs — send to @${friend.username}`);
    location.assign('/direct/inbox/');
  }

  async function findThreadId(username) {
    const res = await fetch('/api/v1/direct_v2/inbox/?limit=20', {
      credentials: 'include',
      headers: { 'x-ig-app-id': '936619743392459' }
    });
    if (!res.ok) throw new Error('inbox');
    const json = await res.json();
    const threads = (json && json.inbox && json.inbox.threads) || [];
    const hit = threads.find(t => (t.users || []).some(u => u.username === username));
    return hit ? hit.thread_id : '';
  }

  async function openNextFriendReel() {
    const list = await loadFriendsFeed();
    const next = list.find(x => x.code && x.code !== state.reelCode);
    if (!next) { toast('No friend-liked reels cached yet'); return; }
    try { sessionStorage.setItem('pgFriendsMode', '1'); } catch (e) {}
    location.assign(`/reels/${next.code}/`);
  }

  function currentReelCode() {
    if (TEST && window.__PG_TEST_REEL_CODE__) return window.__PG_TEST_REEL_CODE__;
    const m = currentPath().match(/^\/reels?\/([^/]+)/);
    if (m && m[1] !== 'audio') return decodeURIComponent(m[1]);
    const link = qa('a[href*="/reel/"]').find(a => visible(a));
    if (link) {
      const mm = (link.getAttribute('href') || '').match(/\/reel\/([^/]+)/);
      if (mm) return mm[1];
    }
    return '';
  }

  async function analyzeReel() {
    if (!isReels()) return;
    const code = currentReelCode();
    if (!code) {
      state.reelCode = '';
      state.reelFriends = [];
      state.reelLoading = false;
      renderFriendsUI();
      return;
    }
    if (code === state.reelCode && (state.reelLoading || state.reelFriends.length || state.reelAttempted)) {
      renderFriendsUI();
      return;
    }
    state.reelCode = code;
    state.reelFriends = [];
    state.reelLoading = true;
    state.reelAttempted = false;
    renderFriendsUI();

    if (TEST) {
      state.reelFriends = Array.isArray(window.__PG_REEL_FRIENDS__) ? window.__PG_REEL_FRIENDS__.slice(0, 8) : [];
      state.reelLoading = false;
      state.reelAttempted = true;
      renderFriendsUI();
      return;
    }

    resolveFriendsForReel(code)
      .then(friends => {
        if (state.reelCode !== code) return;
        state.reelFriends = friends;
        state.reelLoading = false;
        state.reelAttempted = true;
        if (friends.length) cacheFriendsFeed(code, friends);
        renderFriendsUI();
      })
      .catch(() => {
        if (state.reelCode !== code) return;
        state.reelFriends = [];
        state.reelLoading = false;
        state.reelAttempted = true;
        renderFriendsUI();
      });
  }

  async function resolveFriendsForReel(code) {
    const cache = readJson('pgReelFriendsCache', {});
    const hit = cache[code];
    if (hit && Date.now() - hit.t < 864e5) return hit.friends || [];

    const following = await getFollowing();
    if (!following.size) return [];
    const likers = await getReelLikers(code);
    const friends = [];
    const seen = new Set();
    likers.forEach(u => {
      const key = (u.username || '').toLowerCase();
      if (!key || seen.has(key)) return;
      const f = following.get(key);
      if (!f) return;
      seen.add(key);
      friends.push({ username: f.username, name: f.name || u.full_name || f.username, avatar: f.avatar || u.avatar || '' });
    });
    cache[code] = { t: Date.now(), friends };
    const keys = Object.keys(cache);
    if (keys.length > 120) keys.slice(0, keys.length - 120).forEach(k => delete cache[k]);
    writeJson('pgReelFriendsCache', cache);
    return friends;
  }

  let followingPromise = null;
  async function getFollowing() {
    const cached = readJson('pgFollowing', null);
    if (cached && Date.now() - cached.t < 432e5 && cached.users) {
      return new Map(cached.users.map(u => [u.username.toLowerCase(), u]));
    }
    if (followingPromise) return followingPromise;
    followingPromise = (async () => {
      const id = myUserId();
      if (!id) return new Map();
      const users = [];
      let url = `/api/v1/friendships/${id}/following/?count=200`;
      for (let page = 0; page < 3 && url; page++) {
        const res = await fetch(url, { credentials: 'include', headers: { 'x-ig-app-id': '936619743392459' } });
        if (!res.ok) break;
        const json = await res.json();
        (json.users || []).forEach(u => users.push({
          username: u.username,
          name: u.full_name || u.username,
          avatar: u.profile_pic_url || ''
        }));
        const next = json.next_max_id;
        url = next ? `/api/v1/friendships/${id}/following/?count=200&max_id=${encodeURIComponent(next)}` : '';
      }
      if (users.length) writeJson('pgFollowing', { t: Date.now(), users });
      return new Map(users.map(u => [u.username.toLowerCase(), u]));
    })().catch(() => new Map()).finally(() => { followingPromise = null; });
    return followingPromise;
  }

  function myUserId() {
    try {
      const m = document.cookie.match(/(?:^|;\s*)ds_user_id=(\d+)/);
      return m ? m[1] : '';
    } catch (e) { return ''; }
  }

  async function getReelLikers(code) {
    const pk = findMediaPk(code);
    if (!pk) throw new Error('No media id');
    const res = await fetch(`/api/v1/media/${pk}/likers/?count=50`, {
      credentials: 'include',
      headers: { 'x-ig-app-id': '936619743392459' }
    });
    if (!res.ok) throw new Error('likers ' + res.status);
    const json = await res.json();
    return (json.users || []).map(u => ({
      username: u.username,
      full_name: u.full_name || '',
      avatar: u.profile_pic_url || ''
    }));
  }

  function findMediaPk(code) {
    const scripts = qa('script[type="application/json"]');
    for (const s of scripts) {
      const text = s.textContent || '';
      if (!text || text.length > 4e6 || !text.includes(code)) continue;
      try {
        const json = JSON.parse(text);
        const pk = walkForPk(json, code, 0);
        if (pk) return pk;
      } catch (e) {}
      const i = text.indexOf(`"code":"${code}"`);
      if (i >= 0) {
        const around = text.slice(Math.max(0, i - 4000), i + 4000);
        const m = around.match(/"pk":"(\d{5,})"/);
        if (m) return m[1];
      }
    }
    const html = document.documentElement.innerHTML;
    const i = html.indexOf(`"code":"${code}"`);
    if (i >= 0) {
      const m = html.slice(Math.max(0, i - 4000), i + 4000).match(/"pk":"(\d{5,})"/);
      if (m) return m[1];
    }
    return '';
  }

  function walkForPk(obj, code, depth) {
    if (!obj || depth > 28 || typeof obj !== 'object') return '';
    if (obj.code === code && (obj.pk || obj.id)) return String(obj.pk || obj.id);
    for (const v of Object.values(obj)) {
      const hit = walkForPk(v, code, depth + 1);
      if (hit) return hit;
    }
    return '';
  }

  function readJson(key, fallback) {
    try {
      const raw = sessionStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  function writeJson(key, value) {
    try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }

  async function loadFriendsFeed() {
    const s = localStore();
    if (!s) return [];
    return new Promise(resolve => {
      try {
        s.get({ pgFriendsFeed: [] }, got => resolve(Array.isArray(got && got.pgFriendsFeed) ? got.pgFriendsFeed : []));
      } catch (e) { resolve([]); }
    });
  }

  function cacheFriendsFeed(code, friends) {
    const s = localStore();
    if (!s) return;
    try {
      s.get({ pgFriendsFeed: [] }, got => {
        const list = Array.isArray(got && got.pgFriendsFeed) ? got.pgFriendsFeed.slice() : [];
        const entry = {
          code,
          ts: Date.now(),
          friends: friends.slice(0, 3).map(f => ({ username: f.username, name: f.name, avatar: f.avatar }))
        };
        const idx = list.findIndex(x => x.code === code);
        if (idx >= 0) list[idx] = entry;
        else list.unshift(entry);
        s.set({ pgFriendsFeed: list.slice(0, 50) });
      });
    } catch (e) {}
  }

  function prefillPendingDM(composer) {
    if (TEST) return;
    let data = null;
    try {
      const raw = sessionStorage.getItem('pgDmPrefill');
      if (!raw) return;
      data = JSON.parse(raw);
      sessionStorage.removeItem('pgDmPrefill');
    } catch (e) { return; }
    if (!data || !data.text || Date.now() - (data.ts || 0) > 90000) return;
    setTimeout(() => {
      try {
        composer.focus();
        if (!composer.textContent.trim()) {
          document.execCommand('insertText', false, data.text);
        }
        if (!composer.textContent.trim()) {
          composer.textContent = data.text;
          composer.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: data.text }));
        }
        toast('Reply ready — press Send');
      } catch (e) {}
    }, 700);
  }

  function go(href) {
    if (!href) return;
    if (TEST) { window.__PG_LAST_NAV__ = href; return; }
    const link = qa('a[href]').find(a =>
      a.getAttribute('href') === href && visible(a) &&
      !a.closest('.pg-tabbar,.pg-appbar,.pg-theme-sheet,.pg-peek')
    );
    if (link) { link.click(); return; }
    location.assign(href);
  }

  /* ---------------- hide desktop-only furniture ---------------- */

  function hideDesktopChrome() {
    // Left navigation rail (role=navigation where present, geometry fallback otherwise)
    const marked = new Set();
    qa('[role="navigation"]').forEach(n => {
      if (n.closest('.pg-tabbar,.pg-appbar,.pg-theme-sheet')) return;
      if (!n.querySelector('a[href="/"], a[href="/reels/"]')) return;
      const r = n.getBoundingClientRect();
      if (r.width >= 50 && r.width <= 420 && r.height >= 180) { n.classList.add('pg-hide'); marked.add(n); }
    });
    if (!marked.size) {
      const anchor = qa('a[href="/reels/"], a[href="/direct/inbox/"]').find(a => !a.closest('.pg-tabbar,.pg-appbar'));
      if (anchor) {
        let el = anchor;
        for (let i = 0; i < 10 && el && el !== document.body; i++, el = el.parentElement) {
          const r = el.getBoundingClientRect();
          if (r.width >= 50 && r.width <= 400 && r.height >= 240 &&
              el.querySelectorAll('a[href]').length >= 4 &&
              !el.querySelector('article') && !el.contains(q('main'))) {
            el.classList.add('pg-hide');
            break;
          }
        }
      }
    }

    // "Suggested for you" right rail
    qa('h1,h2,h3,span,div').forEach(el => {
      if (el.children.length || !/^Suggested for you$/i.test((el.textContent || '').trim())) return;
      let p = el;
      for (let i = 0; i < 7 && p && p !== document.body; i++, p = p.parentElement) {
        const r = p.getBoundingClientRect();
        if (r.width >= 180 && r.width <= 440 && r.height >= 100 &&
            p.querySelectorAll('button').length >= 1 &&
            !p.querySelector('article') && !p.contains(q('main'))) {
          p.classList.add('pg-hide');
          break;
        }
      }
    });

    // Footer link farm, only outside posts
    qa('footer').forEach(f => {
      if (!f.closest('article') && f.getBoundingClientRect().width > 520) f.classList.add('pg-hide');
    });

    // Reels comment sidebar → mobile keeps comments in a sheet
    if (isReels()) {
      qa('h1,h2,h3,div,span').forEach(el => {
        if (el.children.length || !/^Comments$/i.test((el.textContent || '').trim())) return;
        let p = el;
        for (let i = 0; i < 6 && p && p !== document.body; i++, p = p.parentElement) {
          if (p.tagName === 'MAIN' || p.contains(q('main'))) break;
          const r = p.getBoundingClientRect();
          if (r.width >= 240 && r.width <= 520 && r.height >= 240 &&
              !p.querySelector('video')) {
            p.classList.add('pg-hide');
            break;
          }
        }
      });
    }

    // Story trays get the mobile ring treatment
    const storyAnchors = qa('a[href^="/stories/"]');
    const holders = new Set();
    storyAnchors.forEach(a => {
      let p = a.parentElement;
      for (let i = 0; i < 3 && p; i++, p = p.parentElement) {
        if (p.querySelectorAll('a[href^="/stories/"]').length >= 3) { holders.add(p); break; }
      }
    });
    holders.forEach(h => {
      const r = h.getBoundingClientRect();
      if (r.height > 60 && r.height < 220) {
        h.classList.add('pg-stories');
        qa('a[href^="/stories/"] img', h).forEach(img => img.classList.add('pg-story-img'));
      }
    });
  }

  /* ---------------- liked-by avatars + profile peeks ---------------- */

  function usernameFromHref(href) {
    if (!href) return '';
    const m = href.match(/^\/([A-Za-z0-9._]+)\/?$/);
    if (!m) return '';
    const u = m[1];
    if (RESERVED.has(u.toLowerCase())) return '';
    return u;
  }

  function enhanceFeed() {
    const posts = new Set([...qa('article'), ...qa('div[role="article"]')]);
    posts.forEach(post => {
      if (post.closest('.pg-peek,.pg-theme-sheet')) return;
      try { enhanceLikes(post); } catch (e) {}
    });
  }

  function enhanceLikes(post) {
    if (post.dataset.pgLikesDone === '1') { hydrateChips(post); return; }
    const likeLink = qa('a[href*="/liked_by/"]', post).find(visible);
    if (!likeLink) return;

    // Small container that holds the "Liked by …" sentence.
    let box = likeLink.parentElement;
    for (let i = 0; i < 4 && box && box.parentElement; i++) {
      if (box.tagName === 'DIV' && box.getBoundingClientRect().height < 130) break;
      box = box.parentElement;
    }
    if (!box || box === post) box = likeLink.parentElement;
    if (!box) return;
    if (box.querySelector('.pg-likes-stack')) { post.dataset.pgLikesDone = '1'; return; }

    const people = [];
    const seen = new Set();
    qa('a[href]', box).forEach(a => {
      const u = usernameFromHref(a.getAttribute('href'));
      const key = u.toLowerCase();
      if (!u || seen.has(key)) return;
      seen.add(key);
      people.push({ u, href: a.getAttribute('href') });
    });
    if (!people.length) return;
    post.dataset.pgLikesDone = '1';

    const stack = document.createElement('div');
    stack.className = 'pg-likes-stack';
    stack.setAttribute('role', 'group');
    stack.setAttribute('aria-label', 'People who liked this post');
    people.slice(0, 3).forEach(p => stack.append(makeLiker(p)));

    const txt = (box.textContent || '');
    const otherMatch = txt.match(/([\d][\d.,]*)\s*others?/i);
    if (/others?/i.test(txt)) {
      const more = document.createElement('a');
      more.className = 'pg-liker pg-liker-more';
      more.href = likeLink.getAttribute('href') || '#';
      more.title = 'See everyone who liked this';
      more.setAttribute('aria-label', 'See everyone who liked this');
      const av = document.createElement('span');
      av.className = 'pg-av pg-av-more';
      av.textContent = otherMatch ? `+${otherMatch[1]}` : '···';
      more.append(av);
      stack.append(more);
    }

    box.dataset.pgLikes = '1';
    box.classList.add('pg-likes-row');
    box.insertBefore(stack, box.firstChild);
    hydrateChips(box);
  }

  function makeLiker(person) {
    const a = document.createElement('a');
    a.className = 'pg-liker';
    a.href = person.href;
    a.title = '@' + person.u;
    a.dataset.pgUser = person.u;
    a.setAttribute('aria-label', `View ${person.u}'s profile`);
    const av = document.createElement('span');
    av.className = 'pg-av';
    av.textContent = (person.u[0] || '?').toUpperCase();
    av.style.background = gradientFor(person.u);
    a.append(av);
    a.addEventListener('mouseenter', () => showPeek(a, person.u));
    a.addEventListener('focus', () => showPeek(a, person.u));
    a.addEventListener('mouseleave', scheduleHidePeek);
    a.addEventListener('blur', scheduleHidePeek);
    return a;
  }

  function hydrateChips(box) {
    if (TEST) return;
    qa('.pg-liker[data-pg-user]', box).forEach(a => {
      const av = a.querySelector('.pg-av');
      if (av && !av.dataset.pgLoaded) {
        av.dataset.pgLoaded = '1';
        loadAvatarInto(av, a.dataset.pgUser);
      }
    });
  }

  function loadAvatarInto(av, username) {
    getProfile(username).then(p => {
      if (!p || !p.avatar || !av.isConnected) return;
      const img = document.createElement('img');
      img.src = p.avatar;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.referrerPolicy = 'no-referrer';
      av.replaceWith(img);
    }).catch(() => {});
  }

  /* ---------------- profile fetch queue ---------------- */

  function getProfile(username) {
    const key = username.toLowerCase();
    if (state.profileMem.has(key)) return Promise.resolve(state.profileMem.get(key));

    try {
      const raw = sessionStorage.getItem('pgp:' + key);
      if (raw) {
        const hit = JSON.parse(raw);
        if (hit && hit.t && Date.now() - hit.t < 864e5 && hit.d) {
          state.profileMem.set(key, hit.d);
          return Promise.resolve(hit.d);
        }
      }
    } catch (e) {}

    return new Promise((resolve, reject) => {
      state.queue.push({ username, resolve, reject });
      pumpQueue();
    });
  }

  function pumpQueue() {
    while (state.active < 3 && state.queue.length) {
      const job = state.queue.shift();
      state.active++;
      fetchProfile(job.username)
        .then(data => {
          state.profileMem.set(job.username.toLowerCase(), data);
          try {
            sessionStorage.setItem('pgp:' + job.username.toLowerCase(), JSON.stringify({ t: Date.now(), d: data }));
          } catch (e) {}
          job.resolve(data);
        })
        .catch(job.reject)
        .finally(() => { state.active--; pumpQueue(); });
    }
  }

  async function fetchProfile(username) {
    const url = `/api/v1/users/web_profile_info/?username=${encodeURIComponent(username)}`;
    const res = await fetch(url, {
      credentials: 'include',
      headers: { 'x-ig-app-id': '936619743392459' }
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    const u = json && json.data && json.data.user;
    if (!u) throw new Error('No user');
    return {
      username: u.username || username,
      name: u.full_name || '',
      avatar: u.profile_pic_url_hd || u.profile_pic_url || '',
      followers: u.edge_followed_by ? u.edge_followed_by.count : null,
      bio: u.biography || '',
      verified: !!u.is_verified
    };
  }

  /* ---------------- hover profile card ---------------- */

  function peekEl() {
    let el = q('.pg-peek');
    if (!el) {
      el = document.createElement('div');
      el.className = 'pg-peek';
      el.setAttribute('role', 'dialog');
      el.setAttribute('aria-label', 'Profile preview');
      document.body.append(el);
      el.addEventListener('mouseenter', () => clearTimeout(state.peekTimer));
      el.addEventListener('mouseleave', scheduleHidePeek);
      el.addEventListener('click', e => {
        const link = e.target.closest('a');
        if (link) hidePeek();
      });
    }
    return el;
  }

  function showPeek(anchor, username) {
    clearTimeout(state.peekTimer);
    const el = peekEl();
    renderPeek(el, username, null);
    el.classList.add('pg-show');
    positionPeek(el, anchor);
    state.peek = { el, anchor, username };
    if (TEST) return;
    getProfile(username).then(data => {
      if (!state.peek || state.peek.el !== el) return;
      renderPeek(el, username, data);
      positionPeek(el, anchor);
    }).catch(() => {});
  }

  function renderPeek(el, username, data) {
    el.textContent = '';
    const head = document.createElement('div');
    head.className = 'pg-peek-head';
    if (data && data.avatar) {
      const img = document.createElement('img');
      img.className = 'pg-peek-avatar';
      img.src = data.avatar;
      img.alt = '';
      img.referrerPolicy = 'no-referrer';
      head.append(img);
    } else {
      const av = document.createElement('span');
      av.className = 'pg-peek-avatar pg-peek-fallback';
      av.textContent = (username[0] || '?').toUpperCase();
      av.style.background = gradientFor(username);
      head.append(av);
    }
    const meta = document.createElement('div');
    meta.className = 'pg-peek-meta';
    const name = document.createElement('div');
    name.className = 'pg-peek-name';
    name.textContent = data ? (data.name || username) : username;
    const handle = document.createElement('div');
    handle.className = 'pg-peek-handle';
    handle.textContent = '@' + (data ? data.username : username);
    meta.append(name, handle);
    if (data && data.followers != null) {
      const stats = document.createElement('div');
      stats.className = 'pg-peek-stats';
      stats.textContent = `${formatCount(data.followers)} followers`;
      meta.append(stats);
    }
    head.append(meta);

    const bio = document.createElement('p');
    bio.className = 'pg-peek-bio';
    bio.textContent = data ? (data.bio || '') : 'Loading profile…';

    const actions = document.createElement('div');
    actions.className = 'pg-peek-actions';
    const view = document.createElement('a');
    view.className = 'pg-peek-btn';
    view.href = `/${data ? data.username : username}/`;
    view.textContent = 'View profile';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'pg-peek-close';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '×';
    close.addEventListener('click', hidePeek);
    actions.append(view, close);

    el.append(head, bio, actions);
  }

  function formatCount(n) {
    try { return new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 }).format(n); }
    catch (e) { return String(n); }
  }

  function positionPeek(el, anchor) {
    const r = anchor.getBoundingClientRect();
    const frame = Math.min(430, window.innerWidth);
    const frameLeft = (window.innerWidth - frame) / 2;
    const w = el.offsetWidth || 264;
    const left = clamp(r.left + r.width / 2 - w / 2, frameLeft + 8, frameLeft + frame - w - 8);
    let top = r.top - (el.offsetHeight || 180) - 10;
    if (top < 8) top = r.bottom + 10;
    el.style.left = Math.round(left) + 'px';
    el.style.top = Math.round(top) + 'px';
  }

  function scheduleHidePeek() {
    clearTimeout(state.peekTimer);
    state.peekTimer = setTimeout(hidePeek, 220);
  }

  function hidePeek() {
    clearTimeout(state.peekTimer);
    const el = q('.pg-peek');
    if (el) el.classList.remove('pg-show');
    state.peek = null;
  }

  /* ---------------- likes dialog → bottom sheet ---------------- */

  function enhanceSheets() {
    qa('div[role="dialog"]').forEach(dlg => {
      if (dlg.classList.contains('pg-sheet')) return;
      const label = dlg.getAttribute('aria-label') || '';
      const heading = qa('h1,h2,span,div', dlg).some(el =>
        el.children.length === 0 && /^likes$/i.test((el.textContent || '').trim())
      );
      if (!/likes/i.test(label) && !heading) return;
      if (!qa('a[href^="/"]', dlg).length) return;
      dlg.classList.add('pg-sheet', 'pg-likes-sheet');
      let p = dlg.parentElement;
      for (let i = 0; i < 5 && p; i++, p = p.parentElement) {
        if (getComputedStyle(p).position === 'fixed') { p.classList.add('pg-sheet-backdrop'); break; }
      }
    });
  }

  /* ---------------- DM wallpapers + bubble colors ---------------- */

  function threadId() {
    const m = currentPath().match(/^\/direct\/t\/([^/]+)/);
    return m ? m[1] : '';
  }

  function themeById(id) {
    if (THEME_MAP.has(id)) return THEME_MAP.get(id);
    return state.artThemes.find(t => t.id === id) || null;
  }

  function themeFor(id) {
    const custom = state.settings.customThemes && state.settings.customThemes[id];
    const selected = custom ? themeById(custom) : null;
    if (selected) {
      return { ...selected, auto: false };
    }
    const pool = THEMES.filter(t => t.kind === 'wallpaper' && t.id !== 'auto');
    return { ...pool[hash(id || 'thread') % pool.length], auto: true };
  }

  function themeBackground(theme) {
    if (theme.image) return `url("${theme.image}") center/cover no-repeat`;
    return theme.bg || 'transparent';
  }

  function applyThemeVars(panel, theme) {
    if (!panel) return;
    panel.style.setProperty('--pg-chat-bg', themeBackground(theme));
    panel.style.setProperty('--pg-chat-out', theme.out);
    panel.style.setProperty('--pg-chat-out-text', theme.outText || '#fff');
    panel.style.setProperty('--pg-chat-in', theme.inBg || 'rgba(38,38,38,.92)');
    panel.style.setProperty('--pg-chat-in-text', theme.inText || '#fff');
    panel.style.setProperty('--pg-chat-accent', theme.out);
    panel.dataset.pgTheme = theme.id;
    panel.dataset.pgThemeKind = theme.plain ? 'color' : 'wallpaper';
  }

  function findThreadPanel(composer) {
    let el = composer;
    while (el && el !== document.body) {
      const r = el.getBoundingClientRect();
      if (r.width >= 300 && r.width <= 500 && r.height >= 360) return el;
      el = el.parentElement;
    }
    return q('main');
  }

  function findMessageList(panel) {
    const candidates = qa('div', panel).filter(d => {
      const r = d.getBoundingClientRect();
      if (r.height < 180 || r.width < 240) return false;
      if (d.scrollHeight <= d.clientHeight + 24) return false;
      const oy = getComputedStyle(d).overflowY;
      return oy === 'auto' || oy === 'scroll';
    });
    if (candidates.length) {
      candidates.sort((a, b) => b.clientHeight - a.clientHeight);
      return candidates[0];
    }
    return q('[role="grid"],[role="log"]', panel) || null;
  }

  function enhanceDM() {
    if (!isThread()) return;
    const composer = qa('div[contenteditable="true"][role="textbox"], textarea[placeholder], div[role="textbox"]').find(visible);
    if (!composer) return;
    prefillPendingDM(composer);

    // Hide the desktop inbox column so the thread fills the phone.
    qa('a[href^="/direct/t/"]').forEach(a => {
      let el = a;
      for (let i = 0; i < 7 && el && el !== document.body; i++, el = el.parentElement) {
        const r = el.getBoundingClientRect();
        if (r.width >= 230 && r.width <= 430 && r.height >= 280 &&
            el.querySelectorAll('a[href^="/direct/t/"]').length >= 2 &&
            !el.contains(composer)) {
          el.classList.add('pg-hide');
          return;
        }
      }
    });

    const panel = findThreadPanel(composer);
    if (!panel) return;
    panel.classList.add('pg-thread-panel');

    const parent = panel.parentElement;
    if (parent) {
      Array.from(parent.children).forEach(sib => {
        if (sib === panel) return;
        if (sib.querySelectorAll('a[href^="/direct/t/"]').length >= 2 && !sib.contains(panel)) {
          sib.classList.add('pg-hide');
        }
      });
    }

    const id = threadId();
    const theme = themeFor(id);
    applyThemeVars(panel, theme);

    const list = findMessageList(panel);
    if (list) {
      list.classList.add('pg-msg-list');
      tagBubbles(list);
    }
    ensureThemeButton(id);
    updateThemeButton(theme);
  }

  function tagBubbles(list) {
    if (!list) return;
    const lr = list.getBoundingClientRect();
    if (!lr.width) return;
    qa('div', list).forEach(d => {
      if (d.classList.contains('pg-bubble')) return;
      const s = getComputedStyle(d);
      const bg = s.backgroundColor;
      const m = bg.match(/rgba?\(([^)]+)\)/);
      if (!m) return;
      const parts = m[1].split(',').map(Number);
      const alpha = parts.length > 3 ? parts[3] : 1;
      const radius = parseFloat(s.borderTopLeftRadius) || 0;
      const r = d.getBoundingClientRect();
      if (alpha < 0.15 || radius < 10) return;
      if (r.height < 20 || r.height > 320 || r.width < 30 || r.width > lr.width * 0.82) return;
      if (!(d.innerText || '').trim() && !d.querySelector('img,video')) return;
      d.classList.add('pg-bubble');
      const center = r.left + r.width / 2;
      const outgoing = center > lr.left + lr.width * 0.52;
      d.classList.toggle('pg-out', outgoing);
      d.classList.toggle('pg-in', !outgoing);
    });
  }

  let themeBtn = null;

  function ensureThemeButton(id) {
    if (!themeBtn) {
      themeBtn = document.createElement('button');
      themeBtn.type = 'button';
      themeBtn.className = 'pg-theme-btn';
      themeBtn.setAttribute('aria-label', 'Change chat theme');
      themeBtn.innerHTML = ICON.palette;
      themeBtn.addEventListener('click', () => {
        if (themeBtn.classList.contains('pg-open')) closeThemeSheet();
        else openThemeSheet(threadId());
      });
      document.body.append(themeBtn);
    }
    themeBtn.dataset.pgThread = id;
  }

  function updateThemeButton(theme) {
    if (!themeBtn) return;
    themeBtn.style.setProperty('--pg-btn-grad', theme.image ? `url("${theme.image}") center/cover` : (theme.bg || theme.out));
    themeBtn.title = `${theme.name} chat theme`;
  }

  let scrim = null;

  function ensureScrim() {
    if (scrim) return scrim;
    scrim = document.createElement('div');
    scrim.className = 'pg-scrim';
    scrim.addEventListener('click', closeThemeSheet);
    document.body.append(scrim);
    return scrim;
  }

  function openThemeSheet(id) {
    let sheet = q('.pg-theme-sheet');
    if (!sheet) {
      sheet = document.createElement('div');
      sheet.className = 'pg-theme-sheet';
      sheet.setAttribute('role', 'dialog');
      sheet.setAttribute('aria-label', 'Chat theme');
      document.body.append(sheet);
      sheet.addEventListener('click', e => {
        const remove = e.target.closest('[data-pg-art-remove]');
        if (remove) {
          e.preventDefault();
          e.stopPropagation();
          removeArtTheme(remove.dataset.pgArtRemove);
          return;
        }
        if (e.target.closest('[data-pg-import]')) { e.preventDefault(); openArtPicker(); return; }
        const card = e.target.closest('[data-pg-theme]');
        if (card) openThemePreview(card.dataset.pgTheme);
      });
      sheet.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const card = e.target.closest('.pg-art-card[data-pg-theme]');
        if (card) { e.preventDefault(); openThemePreview(card.dataset.pgTheme); }
      });
    }
    renderThemeSheet(sheet, id);
    sheet.dataset.pgThread = id;
    ensureScrim().classList.add('pg-show');
    sheet.classList.add('pg-open');
    themeBtn?.classList.add('pg-open');
  }

  function renderThemeSheet(sheet, id) {
    const current = (state.settings.customThemes && state.settings.customThemes[id]) || 'auto';
    sheet.textContent = '';
    const grip = document.createElement('div');
    grip.className = 'pg-sheet-grip';
    const head = document.createElement('div');
    head.className = 'pg-sheet-head';
    const title = document.createElement('h2');
    title.textContent = 'Chat theme';
    const sub = document.createElement('p');
    sub.textContent = 'Wallpaper and bubble colors for this conversation.';
    head.append(title, sub);
    sheet.append(grip, head);

    renderThemeSection(sheet, 'Themes', THEMES.filter(t => t.id === 'auto' || t.kind === 'wallpaper'), current);
    renderYourThemes(sheet, current);
    renderThemeSection(sheet, 'Colors & gradients', THEMES.filter(t => t.kind === 'color'), current);
  }

  function renderYourThemes(sheet, current) {
    const section = document.createElement('section');
    section.className = 'pg-theme-section';
    const h = document.createElement('h3');
    h.className = 'pg-theme-section-title';
    h.textContent = 'Your themes';
    section.append(h);
    const grid = document.createElement('div');
    grid.className = 'pg-theme-grid';
    state.artThemes.forEach(t => {
      const card = document.createElement('div');
      card.className = 'pg-theme-card pg-art-card' + (t.id === current ? ' pg-selected' : '');
      card.dataset.pgTheme = t.id;
      card.setAttribute('role', 'button');
      card.setAttribute('tabindex', '0');
      const preview = document.createElement('span');
      preview.className = 'pg-theme-preview pg-art-preview';
      preview.style.backgroundImage = `url("${t.image}")`;
      preview.innerHTML = '<i class="pg-prev-in"></i><i class="pg-prev-out"></i>';
      const name = document.createElement('span');
      name.className = 'pg-theme-name';
      name.textContent = t.name;
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'pg-art-remove';
      remove.dataset.pgArtRemove = t.id;
      remove.setAttribute('aria-label', `Remove ${t.name}`);
      remove.textContent = '×';
      card.append(preview, name, remove);
      grid.append(card);
    });

    const imp = document.createElement('button');
    imp.type = 'button';
    imp.className = 'pg-theme-card pg-import-card';
    imp.dataset.pgImport = '1';
    const preview = document.createElement('span');
    preview.className = 'pg-theme-preview pg-import-preview';
    preview.textContent = '+';
    const name = document.createElement('span');
    name.className = 'pg-theme-name';
    name.textContent = 'Import art';
    imp.append(preview, name);
    grid.append(imp);
    section.append(grid);
    sheet.append(section);
  }

  function renderThemeSection(sheet, label, list, current) {
    if (!list.length) return;
    const section = document.createElement('section');
    section.className = 'pg-theme-section';
    const h = document.createElement('h3');
    h.className = 'pg-theme-section-title';
    h.textContent = label;
    section.append(h);
    const grid = document.createElement('div');
    grid.className = 'pg-theme-grid';
    list.forEach(t => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'pg-theme-card' + (t.id === current ? ' pg-selected' : '');
      card.dataset.pgTheme = t.id;
      const preview = document.createElement('span');
      preview.className = 'pg-theme-preview' + (t.plain ? ' pg-color-preview' : '');
      preview.style.background = t.bg || t.out;
      preview.innerHTML = '<i class="pg-prev-in"></i><i class="pg-prev-out"></i>';
      const name = document.createElement('span');
      name.className = 'pg-theme-name';
      name.textContent = t.name;
      card.append(preview, name);
      grid.append(card);
    });
    section.append(grid);
    sheet.append(section);
  }

  function selectTheme(id, themeId) {
    const theme = themeById(themeId) || THEME_MAP.get('auto');
    const customThemes = { ...(state.settings.customThemes || {}) };
    if (themeId === 'auto') delete customThemes[id];
    else customThemes[id] = themeId;
    state.settings = { ...state.settings, customThemes };
    saveSettings({ customThemes });
    const panel = q('.pg-thread-panel');
    if (panel) applyThemeVars(panel, themeFor(id));
    updateThemeButton(themeFor(id));
    closeThemeSheet();
    toast(`${theme.name} theme applied`);
  }

  let previewEl = null;

  function closeThemePreview() {
    if (previewEl) previewEl.classList.remove('pg-show');
  }

  function openThemePreview(themeId) {
    const theme = themeById(themeId) || THEME_MAP.get('auto');
    const id = (q('.pg-theme-sheet') && q('.pg-theme-sheet').dataset.pgThread) || threadId();

    if (!previewEl) {
      previewEl = document.createElement('div');
      previewEl.className = 'pg-preview-screen';
      previewEl.setAttribute('role', 'dialog');
      previewEl.setAttribute('aria-label', 'Chat theme preview');
      document.body.append(previewEl);
      previewEl.addEventListener('click', e => {
        if (e.target.closest('.pg-preview-cancel')) { closeThemePreview(); return; }
        if (e.target.closest('.pg-preview-apply')) {
          selectTheme(previewEl.dataset.pgThread || threadId(), previewEl.dataset.pgTheme);
          closeThemePreview();
        }
      });
    }

    previewEl.dataset.pgThread = id;
    previewEl.dataset.pgTheme = themeId;
    previewEl.textContent = '';

    if (theme.image) {
      previewEl.style.background = `linear-gradient(rgba(0,0,0,.10),rgba(0,0,0,.10)), url("${theme.image}") center/cover no-repeat`;
    } else if (theme.plain) {
      previewEl.style.background = 'var(--pg-bg)';
    } else {
      previewEl.style.background = theme.bg || 'var(--pg-bg)';
    }

    const grip = document.createElement('div');
    grip.className = 'pg-sheet-grip pg-preview-grip';
    const title = document.createElement('h2');
    title.className = 'pg-preview-title';
    title.textContent = 'Previewing ' + theme.name;

    const chat = document.createElement('div');
    chat.className = 'pg-preview-chat';
    const outStyle = `background:${theme.out};color:${theme.outText || '#fff'}`;
    const inStyle = `background:${theme.inBg || 'rgba(16,16,18,.92)'};color:${theme.inText || '#fff'}`;
    const lines = [
      ['out', 'Every theme creates a unique experience.'],
      ['out', "You'll see the messages you send in this color."],
      ['time', '2:00 PM'],
      ['in', 'And the messages you receive from other people in this color.'],
      ['out', 'Tap Apply to choose this theme or Cancel to preview others.']
    ];
    lines.forEach(([kind, text]) => {
      if (kind === 'time') {
        const t = document.createElement('div');
        t.className = 'pg-preview-time';
        t.textContent = text;
        chat.append(t);
        return;
      }
      const b = document.createElement('div');
      b.className = `pg-preview-bubble pg-preview-${kind}`;
      b.style.cssText = kind === 'out' ? outStyle : inStyle;
      b.textContent = text;
      chat.append(b);
    });

    const actions = document.createElement('div');
    actions.className = 'pg-preview-actions';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'pg-preview-cancel';
    cancel.textContent = 'Cancel';
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.className = 'pg-preview-apply';
    apply.textContent = 'Apply';
    apply.style.background = theme.out;
    apply.style.color = theme.outText || '#fff';
    actions.append(cancel, apply);

    previewEl.append(grip, title, chat, actions);
    previewEl.classList.add('pg-show');
  }

  let artInput = null;

  function openArtPicker() {
    if (!artInput) {
      artInput = document.createElement('input');
      artInput.type = 'file';
      artInput.accept = 'image/*';
      artInput.className = 'pg-hidden-file';
      document.body.append(artInput);
      artInput.addEventListener('change', async () => {
        const file = artInput.files && artInput.files[0];
        artInput.value = '';
        if (file) await handleArtFile(file);
      });
    }
    artInput.click();
  }

  function readFileAsDataURL(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function compressArt(dataUrl) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const max = 1400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No canvas'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.onerror = reject;
      img.src = dataUrl;
    });
  }

  async function handleArtFile(file) {
    if (!file.type || !file.type.startsWith('image/')) { toast('Pick an image file'); return; }
    try {
      const raw = await readFileAsDataURL(file);
      const image = await compressArt(raw);
      const base = file.name.replace(/\.[^.]+$/, '').trim() || 'My theme';
      const theme = {
        id: `art:${Date.now()}`,
        name: base.slice(0, 26),
        kind: 'wallpaper',
        image,
        out: '#f6b6d2',
        outText: '#241018',
        inBg: 'rgba(16,16,18,.94)',
        inText: '#fff'
      };
      saveArtThemes([...state.artThemes, theme]);
      const sheet = q('.pg-theme-sheet');
      if (sheet) {
        renderThemeSheet(sheet, sheet.dataset.pgThread || threadId());
        sheet.classList.add('pg-open');
        ensureScrim().classList.add('pg-show');
      }
      openThemePreview(theme.id);
      toast('Artwork added');
    } catch (e) {
      toast("Couldn't read that image");
    }
  }

  function removeArtTheme(id) {
    const theme = state.artThemes.find(t => t.id === id);
    if (!theme) return;
    saveArtThemes(state.artThemes.filter(t => t.id !== id));
    const custom = { ...(state.settings.customThemes || {}) };
    let changed = false;
    Object.keys(custom).forEach(k => {
      if (custom[k] === id) { delete custom[k]; changed = true; }
    });
    if (changed) {
      state.settings = { ...state.settings, customThemes: custom };
      saveSettings({ customThemes: custom });
      const panel = q('.pg-thread-panel');
      if (panel) applyThemeVars(panel, themeFor(threadId()));
    }
    const sheet = q('.pg-theme-sheet');
    if (sheet) renderThemeSheet(sheet, sheet.dataset.pgThread || threadId());
    toast('Theme removed');
  }

  function closeThemeSheet() {
    const sheet = q('.pg-theme-sheet');
    if (sheet) sheet.classList.remove('pg-open');
    if (scrim) scrim.classList.remove('pg-show');
    themeBtn?.classList.remove('pg-open');
  }

  let toastTimer = 0;
  function toast(msg) {
    let el = q('.pg-toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'pg-toast';
      document.body.append(el);
    }
    el.textContent = msg;
    el.classList.add('pg-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('pg-show'), 2200);
  }

  /* Inbox: tint each conversation's avatar ring with its chat theme so the
     per-chat wallpaper is visible before opening the thread. */
  function enhanceInbox() {
    if (!isInbox()) return;
    qa('a[href^="/direct/t/"]').forEach(a => {
      if (a.dataset.pgRing) return;
      const m = (a.getAttribute('href') || '').match(/^\/direct\/t\/([^/]+)/);
      if (!m) return;
      if (!a.querySelector('img')) return;
      a.dataset.pgRing = '1';
      a.classList.add('pg-thread-link');
      a.style.setProperty('--pg-ring', themeFor(m[1]).out);
    });
  }

  /* ---------------- scan loop ---------------- */

  function scan() {
    if (!state.settings.enabled || isLoginPage()) return;
    applyRouteClasses();
    updateTabs();
    hideDesktopChrome();
    if (isReels() && state.settings.reelsFriends !== false) {
      renderFriendsUI();
      analyzeReel();
    }
    if (state.settings.likes) enhanceFeed();
    if (state.settings.chatThemes) { enhanceDM(); enhanceInbox(); }
    enhanceSheets();
    markLight();
  }

  function markLight() {
    const light = detectLight();
    if (document.documentElement.classList.contains('pg-light') !== light) {
      document.documentElement.classList.toggle('pg-light', light);
    }
  }

  function scheduleScan() {
    if (state.scanTimer) return;
    state.scanTimer = setTimeout(() => {
      state.scanTimer = 0;
      try { scan(); } catch (e) { if (TEST) console.warn('[PocketGram]', e); }
    }, 180);
  }

  function observe() {
    if (state.observer) return;
    state.observer = new MutationObserver(() => scheduleScan());
    state.observer.observe(document.body, { childList: true, subtree: true });
  }

  function patchHistory() {
    try {
      if (window.__PG_HISTORY_PATCHED__) return;
      window.__PG_HISTORY_PATCHED__ = true;
      ['pushState', 'replaceState'].forEach(k => {
        const orig = history[k];
        history[k] = function (...args) {
          const out = orig.apply(this, args);
          scheduleScan();
          return out;
        };
      });
      window.addEventListener('popstate', scheduleScan);
    } catch (e) {}
  }

  async function init() {
    if (state.booted) return;
    state.booted = true;
    if (isLoginPage()) return;

    document.documentElement.classList.add('pg-on');
    state.settings = await loadSettings();
    state.artThemes = await loadArtThemes();
    if (TEST && window.__PG_TEST_THEME__ && isThread()) {
      const id = threadId();
      const wanted = window.__PG_TEST_THEME__;
      if (wanted === 'auto') delete state.settings.customThemes[id];
      else state.settings.customThemes[id] = wanted;
    }
    try {
      if (sessionStorage.getItem('pgFriendsMode') === '1') {
        state.friendsMode = true;
        sessionStorage.removeItem('pgFriendsMode');
      }
    } catch (e) {}
    if (TEST && window.__PG_FRIENDS_START__ && isReels()) state.friendsMode = true;
    applySettings();
    observe();
    patchHistory();
    scheduleScan();

    if (TEST && window.__PG_PREVIEW_THEME__ && isThread()) {
      setTimeout(() => openThemePreview(window.__PG_PREVIEW_THEME__), 900);
    }

    if (TEST && window.__PG_OPEN_THEME__) {
      setTimeout(() => { if (isThread()) openThemeSheet(threadId()); }, 700);
    }

    setInterval(() => {
      if (currentPath() !== state.route) {
        state.route = currentPath();
        scheduleScan();
      }
    }, 800);

    try {
      chrome.storage.onChanged.addListener((changes, area) => {
        if (area !== 'sync') return;
        loadSettings().then(s => {
          state.settings = s;
          applySettings();
          scheduleScan();
        });
      });
    } catch (e) {}
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
