/* MCX core: storage, shared layout, drawer, sheets, access codes.
   All data is stored on the phone (localStorage) for now. When Supabase is connected,
   the functions marked [SUPABASE] are the ones to swap for real calls. */
(function () {
  'use strict';
  var CFG = window.MCX_CONFIG || {};
  var KEY = 'mcx.v1';

  var COURSES = [
    { code: 'BCH201', title: 'General Biochemistry I', units: 3, exam: 5 },
    { code: 'BCH203', title: 'Biochemical Methods', units: 3, exam: 16 },
    { code: 'CHM201', title: 'Organic Chemistry I', units: 3, exam: 12 },
    { code: 'MCB201', title: 'General Microbiology', units: 3, exam: 9 },
    { code: 'CHM205', title: 'Physical Chemistry I', units: 3, exam: 20 },
    { code: 'GNS201', title: 'Nigerian Peoples & Culture', units: 3, exam: 7 }
  ];

  var TIMETABLE = [
    { d: 'Mon', c: 'BCH201', t: '08:00 AM – 10:00 AM', v: 'LT 2, Pure & Applied Sci.', l: 'Dr. Adebayo', col: 'bg-primary' },
    { d: 'Mon', c: 'CHM201', t: '12:00 PM – 02:00 PM', v: 'Chem Hall A', l: 'Prof. Lawal', col: 'bg-coral' },
    { d: 'Tue', c: 'MCB201', t: '10:00 AM – 12:00 PM', v: 'Micro Lab 1', l: 'Dr. Yusuf', col: 'bg-success' },
    { d: 'Wed', c: 'BCH201', t: '09:00 AM – 11:00 AM', v: 'LT 2, Pure & Applied Sci.', l: 'Dr. Adebayo', col: 'bg-primary' },
    { d: 'Thu', c: 'CHM201', t: '10:00 AM – 12:00 PM', v: 'Chem Hall A', l: 'Prof. Lawal', col: 'bg-coral' }
  ];

  var MATERIALS = [
    { id: 'm1', title: 'BCH201 Carbohydrates: summary notes + 30 CBT questions', course: 'BCH201', kind: 'Summary', fmt: 'pdf', date: 'Today', size: '57 KB', file: 'assets/BCH201_Carbohydrates_Sample_Pack.pdf' },
    { id: 'm2', title: 'Sample past question paper (demo)', course: 'CHM201', kind: 'Past question', fmt: 'pdf', date: 'Demo', size: '—', demo: true },
    { id: 'm3', title: 'Sample lecture note (demo)', course: 'MCB201', kind: 'Summary', fmt: 'doc', date: 'Demo', size: '—', demo: true }
  ];

  var NOTIFS = [
    { id: 'n1', ic: 'event', tone: 'coral', title: 'BCH201 exam in 5 days', body: 'Run a 20-question practice race to lock in your prep.', time: 'Today', unread: true },
    { id: 'n2', ic: 'description', tone: 'primary', title: 'New note added to BCH201', body: 'Carbohydrates summary notes and 30 CBT questions are now available.', time: 'Today', unread: true },
    { id: 'n3', ic: 'campaign', tone: 'gold', title: 'Welcome to MCX', body: 'Practise with the free sample, then unlock the full question bank with a code.', time: 'Earlier', unread: false }
  ];

  var POSTS = [
    { id: 'p1', who: 'MCX Study Team', tag: 'MX', time: 'Pinned', title: 'EXAM TIPS FOR BCH201', pin: true,
      body: '1. Master C-4 epimers (glucose vs galactose) and anomeric carbon shifts.\n2. Memorise glycosidic linkages in maltose, lactose and sucrose.\n3. Know which sugars are reducing and why sucrose is not.\n4. Practise the question bank on MCX CBT before the test.', likes: 128, views: 412 },
    { id: 'p2', who: 'KWASU Academic Desk', tag: 'KW', time: '4h ago', title: 'Exam timetable reminder',
      body: 'Check your Assessments tab for exam countdowns. Practise a little every day instead of cramming the night before.', likes: 94, views: 620 }
  ];

  var DEF = {
    user: null, passHash: '',
    registered: ['BCH201', 'BCH203', 'CHM201', 'MCB201', 'CHM205', 'GNS201'],
    unlocked: { all: false, courses: [] },
    attempts: {}, last: null, race: null, cfg: null,
    theme: 'dark', downloads: [], liked: {}, notifRead: false, alarm: '10m',
    helper: { day: '', count: 0 }, cgpa: { grades: {}, units: {}, past: [], extra: [], saved: null },
    codes: [{ code: 'MCX-DEMO-2026', type: 'personal', scope: 'all', plan: 'Semester pass', maxDevices: 3, seats: 1, status: 'active', devices: [], created: Date.now() }],
    customQ: {}, bm: {}, deviceId: ''
  };

  function load() {
    var s = {};
    try { s = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { s = {}; }
    var out = JSON.parse(JSON.stringify(DEF));
    for (var k in s) out[k] = s[k];
    if (!out.deviceId) out.deviceId = 'd' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    return out;
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ } }

  var MCX = window.MCX = { cfg: CFG, state: state, save: save, COURSES: COURSES, TIMETABLE: TIMETABLE, MATERIALS: MATERIALS, NOTIFS: NOTIFS, POSTS: POSTS };

  /* ---------- small helpers ---------- */
  MCX.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  MCX.ic = function (n, c, fill) { return '<span class="material-symbols-outlined ' + (c || 'text-[20px]') + '"' + (fill ? ' style="font-variation-settings:\'FILL\' 1"' : '') + '>' + n + '</span>'; };
  MCX.$ = function (s, r) { return (r || document).querySelector(s); };
  MCX.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  MCX.course = function (code) { for (var i = 0; i < COURSES.length; i++) if (COURSES[i].code === code) return COURSES[i]; return { code: code, title: code, units: 3, exam: 30 }; };
  MCX.initials = function () { var u = (state.user && state.user.username) || 'MCX'; var p = u.replace(/[^a-zA-Z]+/g, ' ').trim().split(' '); return ((p[0] || 'M')[0] + ((p[1] || p[0] || 'C')[1] || 'X')).toUpperCase().slice(0, 2); };
  MCX.rand = function (n) { return Math.floor(Math.random() * n); };
  MCX.shuffle = function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = MCX.rand(i + 1), t = a[i]; a[i] = a[j]; a[j] = t; } return a; };
  MCX.today = function () { return new Date().toISOString().slice(0, 10); };
  MCX.fmtTime = function (sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return (m < 10 ? '0' : '') + m + 'm ' + (s < 10 ? '0' : '') + s + 's'; };
  MCX.sha = async function (t) { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('mcx|' + t)); return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); };
  MCX.normUser = function (s) { return String(s || '').trim().replace(/\s+/g, '_'); };
  MCX.go = function (u) { location.href = u; };

  /* ---------- theme ---------- */
  MCX.applyTheme = function () { document.documentElement.classList.toggle('light', state.theme === 'light'); var m = document.querySelector('meta[name=theme-color]'); if (m) m.content = state.theme === 'light' ? '#F7F6FC' : '#0E0E18'; };
  MCX.applyTheme();

  /* ---------- toast, sheet, confirm ---------- */
  MCX.toast = function (msg, tone) {
    var t = document.createElement('div');
    t.className = 'fixed left-1/2 -translate-x-1/2 bottom-24 z-[70] max-w-[340px] w-[calc(100%-32px)] px-4 py-3 rounded-full text-center text-label-lg font-label shadow-lg ' + (tone === 'error' ? 'bg-error text-on-error' : 'bg-primary text-on-primary');
    t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.style.transition = 'opacity .3s'; t.style.opacity = '0'; setTimeout(function () { t.remove(); }, 300); }, 2400);
  };
  MCX.sheet = function (o) {
    var w = document.createElement('div');
    w.className = 'fixed inset-0 z-50 flex items-end justify-center';
    w.innerHTML = '<div data-x class="absolute inset-0 bg-background/80"></div>' +
      '<section class="relative z-50 w-full max-w-[390px] bg-surface-raised border-t border-border rounded-t-sheet p-5 flex flex-col gap-4 max-h-[88vh] overflow-y-auto">' +
      '<div class="flex items-center justify-between"><h2 class="font-headline text-headline-md text-on-surface">' + MCX.esc(o.title) + '</h2>' +
      '<button type="button" data-x aria-label="Close" class="w-9 h-9 rounded-full bg-surface text-muted flex items-center justify-center">' + MCX.ic('close', 'text-[18px]') + '</button></div>' +
      '<div data-body class="flex flex-col gap-3">' + (o.body || '') + '</div></section>';
    document.body.appendChild(w);
    var api = { el: w, close: function () { w.remove(); } };
    MCX.$$('[data-x]', w).forEach(function (b) { b.onclick = api.close; });
    if (o.onMount) o.onMount(w, api);
    return api;
  };
  MCX.confirm = function (title, msg, ok) {
    return new Promise(function (res) {
      var w = document.createElement('div');
      w.className = 'fixed inset-0 z-50 flex items-center justify-center p-page-margin';
      w.innerHTML = '<div class="absolute inset-0 bg-background/80"></div><section class="relative z-50 w-full max-w-[358px] bg-surface-raised border border-border rounded-card p-5 flex flex-col gap-4">' +
        '<h2 class="font-headline text-headline-md text-on-surface">' + MCX.esc(title) + '</h2><p class="text-body-md text-muted">' + MCX.esc(msg) + '</p>' +
        '<div class="grid grid-cols-2 gap-3"><button type="button" data-n class="min-h-[48px] rounded-full bg-surface border border-border text-on-surface font-label">Cancel</button>' +
        '<button type="button" data-y class="min-h-[48px] rounded-full bg-primary text-on-primary font-label">' + MCX.esc(ok || 'OK') + '</button></div></section>';
      document.body.appendChild(w);
      MCX.$('[data-n]', w).onclick = function () { w.remove(); res(false); };
      MCX.$('[data-y]', w).onclick = function () { w.remove(); res(true); };
    });
  };

  /* ---------- questions and access ---------- */
  function norm(a) { return { id: a[0], q: a[1], o: a[2], a: a[3], e: a[4], t: a[5], d: a[6], free: !!a[7] }; }
  MCX.bank = function (code) {
    var base = (window.MCX_BANK && window.MCX_BANK[code] || []).map(norm);
    var extra = (state.customQ[code] || []);
    return base.concat(extra);
  };
  MCX.access = function (code) { return (state.unlocked.all || state.unlocked.courses.indexOf(code) >= 0) ? 'full' : 'free'; };
  MCX.pool = function (code) { var b = MCX.bank(code); return MCX.access(code) === 'full' ? b : b.filter(function (q) { return q.free; }); };
  MCX.topics = function (code) { var m = {}; MCX.pool(code).forEach(function (q) { m[q.t] = (m[q.t] || 0) + 1; }); return m; };
  MCX.best = function (code) { var a = state.attempts[code] || []; return a.length ? Math.max.apply(null, a.map(function (x) { return x.pct; })) : null; };

  /* [SUPABASE] replace with a call to the check-code Edge Function */
  MCX.redeem = function (raw) {
    var code = String(raw || '').trim().toUpperCase();
    if (!code) return { ok: false, msg: 'Type your access code first.' };
    var c = null; state.codes.forEach(function (x) { if (x.code === code) c = x; });
    if (!c) return { ok: false, msg: 'That code is not valid. Check it and try again.' };
    if (c.status === 'revoked') return { ok: false, msg: 'This code is no longer active.' };
    var used = c.devices || [];
    if (used.indexOf(state.deviceId) < 0) {
      var max = c.type === 'class' ? c.seats : (c.maxDevices || 3);
      if (used.length >= max) return { ok: false, msg: c.type === 'class' ? 'This class code has no seats left.' : 'This code is already used on the maximum number of devices.' };
      used.push(state.deviceId);
    }
    c.devices = used;
    if (c.scope === 'all') state.unlocked.all = true;
    else if (state.unlocked.courses.indexOf(c.scope) < 0) state.unlocked.courses.push(c.scope);
    save();
    return { ok: true, msg: c.scope === 'all' ? 'Unlocked! Full question banks are open.' : 'Unlocked ' + c.scope + '!', code: c };
  };

  /* ---------- accounts [SUPABASE: replace with Supabase Auth using username@mcx.local, no email sent] ---------- */
  MCX.signup = async function (u, pw) { state.user = u; state.passHash = await MCX.sha(pw); state.registered = u.courses || state.registered; state.session = true; save(); };
  MCX.login = async function (name, pw) {
    if (!state.user) return { ok: false, msg: 'No account on this phone yet. Create one first.' };
    if (state.user.username.toLowerCase() !== MCX.normUser(name).toLowerCase()) return { ok: false, msg: 'Username not found on this phone.' };
    if ((await MCX.sha(pw)) !== state.passHash) return { ok: false, msg: 'Wrong password.' };
    state.session = true; save(); return { ok: true };
  };
  MCX.logout = function () { state.session = false; save(); location.href = 'login.html'; };

  /* ---------- layout (Stitch design: gradient header + floating pill nav) ---------- */
  var NAV = [
    { id: 'home', href: 'home.html', ic: 'home', label: 'Home' },
    { id: 'courses', href: 'courses.html', ic: 'school', label: 'Courses' },
    { id: 'ranks', href: 'ranks.html', ic: 'leaderboard', label: 'Ranks' },
    { id: 'record', href: 'record.html', ic: 'analytics', label: 'Record' },
    { id: 'profile', href: 'profile.html', ic: 'person', label: 'Profile' }
  ];
  var HEAD = 'px-5 pt-5 pb-4 bg-gradient-to-b from-primary/20 via-background to-background';
  var CIRCLE = 'relative inline-flex items-center justify-center w-[44px] h-[44px] shrink-0 rounded-full bg-surface-raised border border-border text-on-surface hover:border-primary';
  MCX.logoMark = function (size) { size = size || 44; return '<div style="width:' + size + 'px;height:' + size + 'px" class="shrink-0 rounded-md bg-gradient-to-br from-primary to-primary-deep flex items-center justify-center shadow-sm"><span class="font-headline text-title-md text-on-primary tracking-tight lowercase">mcx</span></div>'; };
  MCX.themeBtn = function () { return '<button type="button" id="theme-toggle" aria-label="Toggle light or dark theme" class="' + CIRCLE + '">' + MCX.ic(state.theme === 'light' ? 'dark_mode' : 'light_mode', 'text-[24px]') + '</button>'; };
  MCX.bellBtn = function () {
    var un = !state.notifRead;
    return '<a href="notifications.html" id="bell" aria-label="Notifications' + (un ? ', unread' : '') + '" class="' + CIRCLE + '">' + MCX.ic('notifications', 'text-[24px]') + (un ? '<span class="absolute top-2.5 right-2.5 w-2.5 h-2.5 rounded-full bg-error ring-2 ring-surface-raised"></span>' : '') + '</a>';
  };
  MCX.tabHeader = function (o) {
    return '<header class="' + HEAD + '"><div class="flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0">' + MCX.logoMark() +
      '<div class="min-w-0"><h1 class="font-headline text-headline-md text-on-background truncate">' + MCX.esc(o.title) + '</h1>' + (o.sub ? '<p class="text-label-sm text-muted truncate">' + MCX.esc(o.sub) + '</p>' : '') + '</div></div>' +
      '<div class="flex items-center gap-2 shrink-0">' + (o.right || '') + '</div></div></header>';
  };
  MCX.backHeader = function (o) {
    return '<header class="' + HEAD + '"><div class="flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0">' +
      '<a href="' + (o.back || 'courses.html') + '" aria-label="Back" class="' + CIRCLE + '">' + MCX.ic('arrow_back', 'text-[24px]') + '</a>' +
      '<div class="min-w-0">' + (o.eyebrow ? '<span class="text-label-sm text-muted">' + MCX.esc(o.eyebrow) + '</span>' : '') + '<h1 class="font-headline text-headline-md text-on-background truncate">' + MCX.esc(o.title) + '</h1></div></div>' +
      '<div class="flex items-center gap-2 shrink-0">' + (o.right || '') + '</div></div></header>';
  };
  MCX.bottomNav = function (active) {
    return '<nav aria-label="Primary navigation" class="fixed bottom-4 left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-30"><div class="p-1 rounded-full bg-surface-raised border border-border shadow-lg grid grid-cols-5 items-center">' +
      NAV.map(function (n) {
        var on = n.id === active;
        return '<a href="' + n.href + '"' + (on ? ' aria-current="page"' : '') + ' class="min-h-[44px] py-1 px-1 rounded-full flex flex-col items-center justify-center gap-0.5 ' + (on ? 'bg-primary text-on-primary' : 'text-muted hover:text-on-surface') + '">' + MCX.ic(n.ic, 'text-[22px]') + '<span class="text-label-sm">' + n.label + '</span></a>';
      }).join('') + '</div></nav>';
  };
  /* page(): builds the screen into #app. opts: {title, sub, eyebrow, active, back, right, main, mainClass, footer} */
  MCX.page = function (o) {
    var app = document.getElementById('app');
    var head = o.back !== undefined ? MCX.backHeader(o) : MCX.tabHeader(o);
    app.innerHTML = '<div class="max-w-[390px] mx-auto min-h-screen bg-background flex flex-col relative overflow-x-hidden">' + head +
      '<main id="main" class="flex-1 px-5 pb-6 ' + (o.active ? 'pb-28 ' : '') + (o.mainClass || 'flex flex-col gap-5') + '">' + (o.main || '') + '</main>' +
      (o.footer || '') + (o.active ? MCX.bottomNav(o.active) : '') + '</div>';
    var t = document.getElementById('theme-toggle');
    if (t) t.onclick = function () { state.theme = state.theme === 'light' ? 'dark' : 'light'; save(); MCX.applyTheme(); t.innerHTML = MCX.ic(state.theme === 'light' ? 'dark_mode' : 'light_mode', 'text-[24px]'); };
    return document.getElementById('main');
  };

  /* ---------- guard + service worker ---------- */
  var page = document.body.getAttribute('data-page') || '';
  var open = ['login', 'signup', 'index', 'admin'];
  if (open.indexOf(page) < 0 && !(state.user && state.session)) { location.replace(state.user ? 'login.html' : 'signup.html'); }
})();
