/* MCX core: storage, shared layout, drawer, sheets, access codes.
   All data is stored on the phone (localStorage) for now. When Supabase is connected,
   the functions marked [SUPABASE] are the ones to swap for real calls. */
(function () {
  'use strict';
  var CFG = window.MCX_CONFIG || {};
  var KEY = 'mcx.v1';

  var COURSES = [
    { code: 'ENT211', title: 'Entrepreneurship and Innovation', units: 2 },
    { code: 'BCH201', title: 'General Biochemistry I', units: 2 },
    { code: 'BCH203', title: 'General Biochemistry Practical', units: 1 },
    { code: 'STA201', title: 'Statistics for Agriculture & Biological Sciences', units: 3 },
    { code: 'CHM207', title: 'General Chemistry Practical III', units: 1 },
    { code: 'CHM211', title: 'Organic Chemistry I', units: 2 },
    { code: 'CHM213', title: 'Analytical Chemistry I', units: 2 },
    { code: 'MCB221', title: 'General Microbiology', units: 2 },
    { code: 'BIO201', title: 'Genetics I', units: 2 },
    { code: 'VTE203', title: 'Innovation and Product Development', units: 0 }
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
    { id: 'n1', ic: 'event', tone: 'coral', title: 'Practise like the real CBT', body: 'Try Exam mode: 50 questions in 20 minutes.', time: 'Today', unread: true },
    { id: 'n2', ic: 'description', tone: 'primary', title: 'New note added to BCH201', body: 'Carbohydrates summary notes and 30 CBT questions are now available.', time: 'Today', unread: true },
    { id: 'n3', ic: 'campaign', tone: 'gold', title: 'Welcome to MCX', body: 'Practise with the free sample, then unlock the full question bank with a code.', time: 'Earlier', unread: false }
  ];

  var POSTS = [
    { id: 'p1', who: 'MCX Study Team', tag: 'MX', time: 'Pinned', title: 'EXAM TIPS FOR BCH201', pin: true,
      body: '1. Master C-4 epimers (glucose vs galactose) and anomeric carbon shifts.\n2. Memorise glycosidic linkages in maltose, lactose and sucrose.\n3. Know which sugars are reducing and why sucrose is not.\n4. Practise the question bank on MCX CBT before the test.', likes: 128, views: 412 },
    { id: 'p2', who: 'KWASU Academic Desk', tag: 'KW', time: '4h ago', title: 'Exam timetable reminder',
      body: 'Practise a little every day instead of cramming the night before.', likes: 94, views: 620 }
  ];

  var DEF = {
    user: null, passHash: '',
    registered: ['BCH201', 'BCH203', 'CHM201', 'MCB201', 'CHM205', 'GNS201'],
    unlocked: { all: false, courses: [] },
    attempts: {}, last: null, race: null, cfg: null,
    theme: 'dark', downloads: [], liked: {}, notifRead: false, alarm: '10m',
    helper: { day: '', count: 0 }, cgpa: { grades: {}, units: {}, past: [], extra: [], saved: null },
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
  MCX.course = function (code) { for (var i = 0; i < COURSES.length; i++) if (COURSES[i].code === code) return COURSES[i]; return { code: code, title: code, units: 0 }; };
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
  MCX.total = function (code) { return Math.max((MCX.counts || {})[code] || 0, MCX.bank(code).length); };
  MCX.access = function (code) { return (state.unlocked.all || state.unlocked.courses.indexOf(code) >= 0) ? 'full' : 'free'; };
  MCX.pool = function (code) { var b = MCX.bank(code); return MCX.access(code) === 'full' ? b : b.filter(function (q) { return q.free; }); };
  MCX.topics = function (code) { var m = {}; MCX.pool(code).forEach(function (q) { m[q.t] = (m[q.t] || 0) + 1; }); return m; };
  MCX.best = function (code) { var a = state.attempts[code] || []; return a.length ? Math.max.apply(null, a.map(function (x) { return x.pct; })) : null; };

  /* ---------- Supabase: accounts, data, access codes ---------- */
  var sb = MCX.sb = window.supabase.createClient(CFG.SUPABASE_URL, CFG.SUPABASE_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'mcx.auth' } });
  window.MCX_BANK = window.MCX_BANK || {};
  var QKEY = 'mcx.qc';
  MCX.email = function (u) { var b = String(CFG.AUTH_EMAIL_BASE).split('@'); return b[0] + '+' + MCX.normUser(u).toLowerCase() + '@' + b[1]; };
  function friendly(e) {
    var m = String(e && e.message || e || '');
    if (/invalid login/i.test(m)) return 'Wrong username or password.';
    if (/already registered|already been registered/i.test(m)) return 'That username is taken. Try another.';
    if (/failed to fetch|network/i.test(m)) return 'No internet connection. Try again.';
    return m || 'Something went wrong. Try again.';
  }
  MCX.usernameFree = async function (u) { var r = await sb.rpc('username_available', { p: u }); return r.data !== false; };
  MCX.signup = async function (u, pw) {
    if (!(await MCX.usernameFree(u.username))) return { ok: false, msg: 'That username is taken. Try another.' };
    var r = await sb.auth.signUp({ email: MCX.email(u.username), password: pw, options: { data: { username: u.username, school: u.school, dept: u.dept, level: u.level, sem: u.sem, courses: u.courses } } });
    if (r.error) return { ok: false, msg: friendly(r.error) };
    if (!r.data.session) return { ok: false, msg: 'Sign-up needs "Confirm email" switched off in Supabase. Tell MCX support.' };
    return { ok: true };
  };
  MCX.login = async function (name, pw) {
    var r = await sb.auth.signInWithPassword({ email: MCX.email(name), password: pw });
    return r.error ? { ok: false, msg: friendly(r.error) } : { ok: true };
  };
  MCX.logout = async function () {
    try { await sb.auth.signOut(); } catch (e) { /* offline */ }
    state.user = null; state.session = false; state.attempts = {}; state.unlocked = { all: false, courses: [] }; state.bm = {}; state.race = null; state.exam = null; state.last = null;
    try { localStorage.removeItem(QKEY); } catch (e) { } save(); location.href = 'login.html';
  };
  MCX.redeem = async function (raw) {
    var code = String(raw || '').trim();
    if (!code) return { ok: false, msg: 'Type your access code first.' };
    var r = await sb.rpc('redeem_code', { p_code: code, p_device: state.deviceId });
    if (r.error) return { ok: false, msg: friendly(r.error) };
    if (r.data && r.data.ok) { try { localStorage.removeItem(QKEY); } catch (e) { } await hydrate(); }
    return r.data || { ok: false, msg: 'Try again.' };
  };
  MCX.saveAttempt = async function (course, a) {
    var row = { course: course, mode: a.mode || 'Exam', pct: a.pct, correct: a.correct, total: a.total, secs: a.secs || 0, pts: a.pts || 0, streak: a.streak || 0 };
    try { var r = await sb.from('attempts').insert(row); if (r.error) throw r.error; }
    catch (e) { (state.pend = state.pend || []).push(row); save(); }
  };
  MCX.setBm = function (course, qid, on) {
    var k = course + ':' + qid; if (on) state.bm[k] = 1; else delete state.bm[k]; save();
    (on ? sb.from('bookmarks').insert({ question_id: qid }) : sb.from('bookmarks').delete().eq('question_id', qid)).then(function () { }, function () { });
  };
  MCX.openNote = async function (n) {
    var r = await sb.storage.from('notes').createSignedUrl(n.path, 3600, { download: n.title.replace(/[^\w .-]/g, '') + '.pdf' });
    if (r.error) { MCX.toast('Unlock this course to download its notes.', 'error'); return; }
    window.open(r.data.signedUrl, '_blank');
  };
  function b64(s) { var p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')), o = new Uint8Array(r.length); for (var i = 0; i < r.length; i++) o[i] = r.charCodeAt(i); return o; }
  MCX.remind = {
    ok: function () { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; },
    get: async function () {
      if (!MCX.remind.ok() || Notification.permission !== 'granted') return 'off';
      try { var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (!sub) return 'off';
        var r = await sb.from('push_subs').select('freq').eq('endpoint', sub.endpoint).maybeSingle(); return (r.data && r.data.freq) || 'off'; } catch (e) { return 'off'; }
    },
    set: async function (freq) {
      var reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription();
      if (freq === 'off') { if (sub) { await sb.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); } return 'off'; }
      if (Notification.permission === 'default') await Notification.requestPermission();
      if (Notification.permission !== 'granted') throw new Error('Notifications are blocked. Allow them in your browser settings for this site.');
      if (!sub) sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(MCX.cfg.VAPID_PUBLIC_KEY) });
      var j = sub.toJSON(), r = await sb.from('push_subs').upsert({ user_id: MCX.uid, endpoint: sub.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth, freq: freq }, { onConflict: 'endpoint' });
      if (r.error) throw new Error(r.error.message);
      try { await reg.showNotification('Study reminders are on ✅', { body: freq === '1x' ? 'We will remind you every evening.' : 'We will remind you morning, afternoon and evening.', icon: 'assets/icon-192.png', tag: 'mcx-welcome' }); } catch (e) {}
      return freq;
    }
  };
  MCX.dropQCache = function () { try { localStorage.removeItem(QKEY); } catch (e) { } };

  async function hydrate() {
    var uid = (await sb.auth.getSession()).data.session.user.id;
    if (state.pend && state.pend.length) { var pr = await sb.from('attempts').insert(state.pend); if (!pr.error) { state.pend = []; } }
    var res = await Promise.all([sb.from('profiles').select('*').eq('id', uid).single(), sb.from('entitlements').select('scope'), sb.from('attempts').select('*').order('created_at', { ascending: true }), sb.from('bookmarks').select('question_id'), sb.from('courses').select('*').order('code'), sb.rpc('question_counts'), sb.from('notes').select('*').order('created_at')]);
    if (res[0].error) throw res[0].error;
    var p = res[0].data;
    state.user = { username: p.username, school: p.school, dept: p.dept, level: p.level, sem: p.sem, courses: p.courses, role: p.role };
    MCX.notes = res[6].data || [];
    MCX.uid = uid; MCX.counts = {}; (res[5].data || []).forEach(function (r) { MCX.counts[r.course] = +r.total; });
    COURSES.length = 0; (res[4].data || []).forEach(function (c, i) { COURSES.push({ code: c.code, title: c.title, units: c.units }); });
    state.registered = COURSES.map(function (c) { return c.code; });
    var ents = (res[1].data || []).map(function (e) { return e.scope; });
    state.unlocked = { all: ents.indexOf('all') >= 0, courses: ents.filter(function (e) { return e !== 'all'; }) };
    state.attempts = {};
    (res[2].data || []).forEach(function (a) { (state.attempts[a.course] = state.attempts[a.course] || []).push({ mode: a.mode, pct: a.pct, correct: a.correct, total: a.total, ts: Date.parse(a.created_at), secs: a.secs, pts: a.pts, streak: a.streak }); });
    // questions: cached for 2 hours so weak data is not wasted
    var sig = uid + '|' + ents.sort().join(','), rows = null;
    try { var c = JSON.parse(localStorage.getItem(QKEY) || 'null'); if (c && c.sig === sig && Date.now() - c.ts < 7200000) rows = c.rows; } catch (e) { }
    if (!rows) {
      var qr = await sb.from('questions').select('id,course,topic,q,o,a,e,d,free').limit(5000);
      if (qr.error) throw qr.error; rows = qr.data;
      try { localStorage.setItem(QKEY, JSON.stringify({ sig: sig, ts: Date.now(), rows: rows })); } catch (e) { }
    }
    var bank = {}, cmap = {};
    rows.forEach(function (r) { cmap[r.id] = r.course; (bank[r.course] = bank[r.course] || []).push([r.id, r.q, r.o, r.a, r.e, r.topic, r.d, r.free]); });
    window.MCX_BANK = bank;
    state.bm = {}; (res[3].data || []).forEach(function (b) { if (cmap[b.question_id]) state.bm[cmap[b.question_id] + ':' + b.question_id] = 1; });
    state.session = true; save();
  }

  var pageName = document.body.getAttribute('data-page') || '';
  MCX.ready = (async function () {
    var sess = (await sb.auth.getSession()).data.session;
    if (!sess) {
      state.session = false; save();
      if (['login', 'signup', 'index', 'admin'].indexOf(pageName) < 0) { location.replace('login.html'); await new Promise(function () { }); }
      return;
    }
    if (['login', 'signup'].indexOf(pageName) >= 0) { location.replace('home.html'); await new Promise(function () { }); }
    try { await hydrate(); } catch (e) { if (!state.user) { MCX.bootError = e; } }
  })();
  MCX.load = function (src) { MCX.ready.then(function () { var s = document.createElement('script'); s.src = src; document.body.appendChild(s); }); };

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
    return '<nav aria-label="Primary navigation" style="bottom:calc(16px + env(safe-area-inset-bottom))" class="fixed left-1/2 -translate-x-1/2 w-[calc(100%-32px)] max-w-[358px] z-30"><div class="p-1 rounded-full bg-surface-raised border border-border shadow-lg grid grid-cols-5 items-center">' +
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
      '<main id="main" style="' + (o.active ? 'padding-bottom:calc(128px + env(safe-area-inset-bottom))' : '') + '" class="flex-1 px-5 pb-6 ' + (o.mainClass || 'flex flex-col gap-5') + '">' + (o.main || '') + '</main>' +
      (o.footer || '') + (o.active ? MCX.bottomNav(o.active) : '') + '</div>';
    var t = document.getElementById('theme-toggle');
    if (t) t.onclick = function () { state.theme = state.theme === 'light' ? 'dark' : 'light'; save(); MCX.applyTheme(); t.innerHTML = MCX.ic(state.theme === 'light' ? 'dark_mode' : 'light_mode', 'text-[24px]'); };
    return document.getElementById('main');
  };


  /* ---------- install to phone (PWA) ---------- */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) { window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); }); }
  var deferred = null, IKEY = 'mcx.install';
  function installed() { return window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true || localStorage.getItem(IKEY) === 'done'; }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; showInstall(); });
  window.addEventListener('appinstalled', function () { try { localStorage.setItem(IKEY, 'done'); } catch (e) { } var b = document.getElementById('install-ad'); if (b) b.remove(); });
  function showInstall() {
    try {
      var skip = ['cbt-race', 'cbt-exam', 'admin', 'reader'].indexOf(pageName) >= 0;
      var snooze = +localStorage.getItem('mcx.install.snooze') || 0;
      if (skip || installed() || Date.now() < snooze || document.getElementById('install-ad')) return;
      var ios = /iphone|ipad|ipod/i.test(navigator.userAgent);
      if (!deferred && !ios) return;
      var chips = [['menu_book', 'left:7%;top:13%', '0s'], ['timer', 'right:9%;top:21%', '.8s'], ['trophy', 'left:12%;bottom:2.5%', '1.6s'], ['smart_toy', 'right:12%;bottom:3.5%', '2.2s']];
      var css = '<style>' +
        '@keyframes mcxFade{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:none}}' +
        '@keyframes mcxFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}' +
        '@keyframes mcxRing{0%{transform:scale(.6);opacity:.55}100%{transform:scale(2.1);opacity:0}}' +
        '@keyframes mcxBlob{0%,100%{transform:translate(0,0) scale(1)}50%{transform:translate(24px,-30px) scale(1.15)}}' +
        '@keyframes mcxShine{0%{transform:translateX(-120%)}60%,100%{transform:translateX(220%)}}' +
        '@keyframes mcxBob{0%,100%{transform:translateY(0)}50%{transform:translateY(6px)}}' +
        '#install-ad .a{opacity:0;animation:mcxFade .7s cubic-bezier(.2,.8,.2,1) forwards}' +
        '@media (prefers-reduced-motion:reduce){#install-ad *{animation:none!important;opacity:1!important}}</style>';
      var ad = document.createElement('div'); ad.id = 'install-ad';
      ad.setAttribute('role', 'dialog'); ad.setAttribute('aria-label', 'Install MyClassConnectX');
      ad.style.cssText = 'position:fixed;inset:0;z-index:80;overflow:hidden;background:radial-gradient(120% 90% at 50% 0%,#4F25D6 0%,#1B1040 45%,#0A0A14 100%);color:#fff;display:flex;justify-content:center;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom)';
      var perks = [['bolt', 'Opens instantly, like a real app'], ['notifications', 'Daily study reminders on your phone'], ['timer', 'Real CBT practice: 50 questions, 20 minutes'], ['menu_book', 'Notes and exam key points at your fingertips']];
      ad.innerHTML = css +
        '<div style="position:absolute;width:340px;height:340px;border-radius:50%;background:#7C4DFF;filter:blur(90px);opacity:.45;left:-120px;top:60px;animation:mcxBlob 9s ease-in-out infinite"></div>' +
        '<div style="position:absolute;width:300px;height:300px;border-radius:50%;background:#F5B83D;filter:blur(110px);opacity:.22;right:-120px;bottom:80px;animation:mcxBlob 11s ease-in-out infinite reverse"></div>' +
        chips.map(function (c) { return '<span style="position:absolute;' + c[1] + ';width:46px;height:46px;border-radius:14px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;animation:mcxFloat 4.5s ease-in-out ' + c[2] + ' infinite">' + MCX.ic(c[0], 'text-[24px]') + '</span>'; }).join('') +
        '<button type="button" id="ad-x" aria-label="Close" style="position:absolute;top:calc(14px + env(safe-area-inset-top));right:16px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;color:#fff;z-index:2">' + MCX.ic('close', 'text-[22px]') + '</button>' +
        '<div style="position:relative;z-index:1;width:100%;max-width:390px;padding:0 24px;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:18px">' +
        '<div class="a" style="position:relative;width:120px;height:120px;display:flex;align-items:center;justify-content:center;margin-bottom:26px;animation-delay:.05s"><span style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(255,255,255,.5);animation:mcxRing 2.6s ease-out infinite"></span><span style="position:absolute;inset:0;border-radius:50%;border:2px solid rgba(245,184,61,.6);animation:mcxRing 2.6s ease-out 1.3s infinite"></span><span style="animation:mcxFloat 4s ease-in-out infinite;display:block;box-shadow:0 18px 50px -8px rgba(124,77,255,.8);border-radius:28px">' + MCX.logoMark(96) + '</span></div>' +
        '<div class="a" style="animation-delay:.2s"><p style="font-size:12px;letter-spacing:.22em;color:#F5B83D;font-weight:700">MYCLASSCONNECTX</p><h2 style="font-size:30px;line-height:1.15;font-weight:800;margin:8px 0 0;font-family:\'Plus Jakarta Sans\',sans-serif">Study smarter.<br>Install the app.</h2><p style="margin:10px 0 0;color:rgba(255,255,255,.75);font-size:15px;line-height:1.5">Free to install. Takes 5 seconds. No app store needed.</p></div>' +
        '<ul class="a" style="animation-delay:.4s;list-style:none;margin:4px 0 0;padding:0;display:flex;flex-direction:column;gap:10px;width:100%;text-align:left">' + perks.map(function (p) { return '<li style="display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:16px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font-size:14px"><span style="width:32px;height:32px;border-radius:10px;background:rgba(124,77,255,.55);display:flex;align-items:center;justify-content:center;flex-shrink:0">' + MCX.ic(p[0], 'text-[18px]') + '</span>' + p[1] + '</li>'; }).join('') + '</ul>' +
        '<div class="a" style="animation-delay:.6s;width:100%;display:flex;flex-direction:column;gap:10px;margin-top:6px">' +
        (deferred ? '<button type="button" id="ad-go" style="position:relative;overflow:hidden;min-height:56px;border-radius:999px;background:linear-gradient(90deg,#F5B83D,#FFD27A);color:#14141F;font-weight:800;font-size:16px;box-shadow:0 12px 30px -8px rgba(245,184,61,.6)"><span style="position:absolute;top:0;bottom:0;width:40%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.55),transparent);animation:mcxShine 2.8s ease-in-out infinite"></span><span style="position:relative">Install now · it\'s free</span></button>' :
          '<div style="padding:14px;border-radius:18px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:14px;line-height:1.5">On iPhone: tap <b>Share</b> <span style="display:inline-block;animation:mcxBob 1.4s ease-in-out infinite">⬆️</span> then <b>Add to Home Screen</b>.</div>') +
        '<button type="button" id="ad-later" style="min-height:44px;color:rgba(255,255,255,.7);font-size:14px">Maybe later</button></div></div>';
      document.body.appendChild(ad);
      var close = function (days) { try { localStorage.setItem('mcx.install.snooze', String(Date.now() + days * 86400000)); } catch (e) { } ad.style.transition = 'opacity .3s'; ad.style.opacity = '0'; setTimeout(function () { ad.remove(); }, 300); };
      document.getElementById('ad-x').onclick = function () { close(1); };
      document.getElementById('ad-later').onclick = function () { close(1); };
      var go = document.getElementById('ad-go');
      if (go) go.onclick = function () { deferred.prompt(); deferred.userChoice.then(function (c) { if (c.outcome === 'accepted') { try { localStorage.setItem(IKEY, 'done'); } catch (e) { } } deferred = null; ad.remove(); }); };
    } catch (e) { /* never block the app */ }
  }
  MCX.ready.then(function () { setTimeout(showInstall, 1500); });
})();
