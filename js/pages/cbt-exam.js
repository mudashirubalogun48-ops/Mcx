(function () {
  var M = window.MCX, S = M.state, E = S.exam, tick = null, done = false;
  function build() {
    var c = S.cfg; if (!c) { M.go('cbt-setup.html'); return null; }
    var p = M.pool(c.course); if (c.topic) p = p.filter(function (x) { return x.t === c.topic; });
    p = M.shuffle(p).slice(0, c.count); if (!p.length) { M.go('cbt-setup.html'); return null; }
    var now = Date.now(), total = p.length * c.sec * 1000;
    return { course: c.course, topic: c.topic || '', start: now, end: now + total, total: total, cur: 0,
      qs: p.map(function (q) { return { id: q.id, order: M.shuffle(q.o.map(function (_, i) { return i; })), pick: null, flag: false }; }) };
  }
  if (!E || E.done || E.course !== (S.cfg && S.cfg.course)) { E = S.exam = build(); if (!E) return; M.save(); }
  function find(id) { return M.bank(E.course).filter(function (x) { return x.id === id; })[0]; }
  function left() { return Math.max(0, Math.round((E.end - Date.now()) / 1000)); }
  function clock(s) { var m = Math.floor(s / 60), x = s % 60; return (m < 10 ? '0' : '') + m + ':' + (x < 10 ? '0' : '') + x; }

  function finish() {
    if (done) return; done = true; clearInterval(tick);
    var items = E.qs.map(function (r) { var q = find(r.id); return { id: q.id, q: q.q, o: r.order.map(function (i) { return q.o[i]; }), a: r.order.indexOf(q.a), pick: r.pick, e: q.e, t: q.t, img: q.img, flag: r.flag, ms: 0 }; });
    var correct = items.filter(function (x) { return x.pick === x.a; }).length, pct = Math.round(correct / items.length * 100);
    var secs = Math.min(Math.round((Date.now() - E.start) / 1000), Math.round(E.total / 1000));
    var tp = {}; items.forEach(function (x) { tp[x.t] = tp[x.t] || { c: 0, n: 0 }; tp[x.t].n++; if (x.pick === x.a) tp[x.t].c++; });
    var prev = (S.attempts[E.course] || []).map(function (a) { return a.pct; }).sort(function (a, b) { return b - a; })[0];
    (S.attempts[E.course] = S.attempts[E.course] || []).push({ mode: 'Exam', pct: pct, correct: correct, total: items.length, ts: Date.now(), secs: secs, pts: correct * 10, streak: 0 });
    S.last = { mode: 'Exam', course: E.course, topic: E.topic, items: items, pct: pct, correct: correct, total: items.length, secs: secs, pts: correct * 10, streak: 0, topics: tp, n: S.attempts[E.course].length, prevBest: prev };
    var att = S.attempts[E.course][S.attempts[E.course].length - 1]; E.done = true; S.exam = null; M.save(); M.saveAttempt(E.course, att).then(function () { M.go('result.html'); });
  }
  function submitSheet(timeUp) {
    var un = E.qs.filter(function (r) { return r.pick == null; }).length;
    M.sheet({ title: 'Submit exam?', body: '<p class="text-body-md text-muted">' + (un ? 'You have <b class="text-coral">' + un + ' unanswered</b> question' + (un > 1 ? 's' : '') + '.' : 'You answered every question.') + ' You cannot change answers after submitting.</p><div class="grid grid-cols-2 gap-3"><button type="button" data-x class="min-h-[52px] rounded-full bg-surface border border-border text-on-surface font-label">Keep going</button><button type="button" id="ok" class="min-h-[52px] rounded-full bg-primary text-on-primary font-label">Submit</button></div>', onMount: function (w) { M.$('#ok', w).onclick = finish; } });
  }
  function navSheet() {
    var grid = E.qs.map(function (r, i) {
      var cls = i === E.cur ? 'bg-primary text-on-primary' : r.pick != null ? 'bg-success/20 border-success text-success' : 'bg-surface border-border text-muted';
      return '<button type="button" data-g="' + i + '" class="relative h-11 rounded-md border font-label text-label-sm tabular-nums ' + cls + '">' + (i + 1) + (r.flag ? '<span class="absolute top-1 right-1 w-2 h-2 rounded-full bg-gold"></span>' : '') + '</button>';
    }).join('');
    M.sheet({ title: 'Questions', body: '<div class="grid grid-cols-5 gap-2">' + grid + '</div><div class="flex gap-4 text-label-sm text-muted"><span><b class="text-success">●</b> Answered</span><span><b class="text-gold">●</b> Flagged</span><span><b class="text-primary">●</b> Current</span></div>', onMount: function (w, api) { M.$$('[data-g]', w).forEach(function (b) { b.onclick = function () { E.cur = +b.getAttribute('data-g'); M.save(); api.close(); paint(); }; }); } });
  }
  function paint() {
    var r = E.qs[E.cur], q = find(r.id), n = E.qs.length, last = E.cur === n - 1, bm = !!S.bm[E.course + ':' + q.id], ls = left();
    var opts = r.order.map(function (oi, i) {
      var on = r.pick === i;
      return '<button type="button" data-i="' + i + '" class="w-full min-h-[56px] px-4 py-3 rounded-card border ' + (on ? 'border-primary bg-primary/15' : 'border-border bg-surface') + ' flex items-center gap-3 text-left text-body-md text-on-surface"><span class="w-8 h-8 rounded-full ' + (on ? 'bg-primary text-on-primary' : 'bg-surface-raised text-muted') + ' flex items-center justify-center font-label shrink-0">' + 'ABCD'[i] + '</span><span class="flex-1">' + M.esc(q.o[oi]) + '</span></button>';
    }).join('');
    var pill = '<span id="clock" class="px-3 py-2 rounded-full ' + (ls <= 60 ? 'bg-coral/20 text-coral' : 'bg-surface-raised text-on-surface') + ' font-label text-label-lg tabular-nums inline-flex items-center gap-1">' + M.ic('timer', 'text-[18px]') + clock(ls) + '</span>';
    var main = M.page({ title: E.course, eyebrow: 'Exam mode', back: null, mainClass: 'flex flex-col gap-4',
      right: pill + '<button type="button" id="bm" aria-label="Bookmark" class="relative inline-flex items-center justify-center w-[44px] h-[44px] rounded-full bg-surface-raised border border-border ' + (bm ? 'text-gold' : 'text-on-surface') + '">' + M.ic('bookmark', 'text-[22px]', bm) + '</button>',
      main: '<div class="flex items-center justify-between"><button type="button" id="nav" class="min-h-[40px] px-3 rounded-full bg-surface border border-border text-label-sm font-label text-on-surface inline-flex items-center gap-1 tabular-nums">' + M.ic('apps', 'text-[18px] text-primary-soft') + 'Question ' + (E.cur + 1) + ' of ' + n + '</button>' +
        '<span id="pace" class="text-label-sm font-label text-muted"></span>' +
        '<button type="button" id="flag" class="min-h-[40px] px-3 rounded-full border ' + (r.flag ? 'border-gold text-gold bg-gold/10' : 'border-border text-muted bg-surface') + ' font-label text-label-sm inline-flex items-center gap-1">' + M.ic('flag', 'text-[18px]', r.flag) + (r.flag ? 'Reported' : 'Report') + '</button></div>' +
        '<h2 class="font-headline text-title-md text-on-surface text-balance">' + M.esc(q.q) + '</h2>' + (q.img ? '<img src="' + M.esc(q.img) + '" alt="Question image" loading="eager" class="w-full max-h-[260px] object-contain rounded-card bg-white p-1">' : '') + '<div class="flex flex-col gap-3">' + opts + '</div>',
      footer: '<footer class="px-5 pb-6 pt-2 sticky bottom-0 bg-background grid grid-cols-3 gap-3"><button type="button" id="prev" ' + (E.cur ? '' : 'disabled') + ' class="min-h-[52px] rounded-full bg-surface border border-border text-on-surface font-label disabled:opacity-40">Prev</button>' +
        '<button type="button" id="sub" class="min-h-[52px] rounded-full bg-coral text-on-accent font-label">Submit</button><button type="button" id="next" ' + (last ? 'disabled' : '') + ' class="min-h-[52px] rounded-full bg-primary text-on-primary font-label disabled:opacity-40">Next</button></footer>' });
    var bk = M.$('header a[aria-label=Back]'); if (bk) bk.onclick = function (e) { e.preventDefault(); M.confirm('Leave exam?', 'Your timer keeps running. You can resume from Courses until time is up.', 'Leave').then(function (y) { if (y) M.go('courses.html'); }); };
    M.$$('[data-i]', main).forEach(function (b) { b.onclick = function () { r.pick = +b.getAttribute('data-i'); M.save(); paint(); }; });
    M.$('#bm').onclick = function () { M.setBm(E.course, q.id, !S.bm[E.course + ':' + q.id]); paint(); };
    M.$('#flag').onclick = function () { r.flag = !r.flag; M.save(); paint(); };
    M.$('#nav').onclick = navSheet; M.$('#sub').onclick = function () { submitSheet(); };
    M.$('#prev').onclick = function () { E.cur--; M.save(); paint(); }; M.$('#next').onclick = function () { E.cur++; M.save(); paint(); };
  }
  tick = setInterval(function () {
    var s = left(), c = document.getElementById('clock');
    var pc = document.getElementById('pace');
    if (pc) { var per = E.total / 1000 / E.qs.length, should = Math.floor((E.total / 1000 - s) / per), d = should - E.cur; pc.textContent = d > 1 ? 'Behind by ' + d + ' Q' : d < -1 ? 'Ahead by ' + (-d) + ' Q' : 'On pace'; pc.className = 'text-label-sm font-label ' + (d > 1 ? 'text-coral' : 'text-success'); }
    if (c) { c.lastChild.textContent = clock(s); if (s <= 60) c.className = c.className.replace('bg-surface-raised text-on-surface', 'bg-coral/20 text-coral'); }
    if (s <= 0 && !done) { clearInterval(tick); var w = document.createElement('div'); w.className = 'fixed inset-0 z-[80] bg-background/90 flex items-center justify-center p-6'; w.innerHTML = '<div class="bg-surface-raised border border-border rounded-card p-6 text-center flex flex-col gap-3 max-w-[320px]">' + M.ic('timer_off', 'text-[44px] text-coral') + '<h2 class="font-headline text-headline-md text-on-surface">Time is up</h2><p class="text-body-md text-muted">Your answers are being submitted.</p></div>'; document.body.appendChild(w); setTimeout(finish, 1200); }
  }, 500);
  paint();
})();
