(function () {
  var M = window.MCX, S = M.state, R = S.race, lock = false, tick = null;

  function build() {
    var c = S.cfg;
    if (!c) { M.go('cbt-setup.html'); return null; }
    var p = M.pool(c.course); if (c.topic) p = p.filter(function (x) { return x.t === c.topic; });
    p = M.shuffle(p).slice(0, c.count);
    if (!p.length) { M.go('cbt-setup.html'); return null; }
    return {
      course: c.course, topic: c.topic || '', sec: c.sec, start: Date.now(), qStart: Date.now(), cur: 0, streak: 0, best: 0, pts: 0,
      qs: p.map(function (q) { var ord = M.shuffle(q.o.map(function (_, i) { return i; })); return { id: q.id, order: ord, pick: null, ms: 0, ok: false, flag: false }; })
    };
  }
  function find(id) { return M.bank(R.course).filter(function (x) { return x.id === id; })[0]; }
  if (!R || R.done || R.course !== (S.cfg && S.cfg.course)) { R = S.race = build(); if (!R) return; M.save(); }

  function finish() {
    clearInterval(tick);
    var items = R.qs.map(function (r) {
      var q = find(r.id);
      return { id: q.id, q: q.q, o: r.order.map(function (i) { return q.o[i]; }), a: r.order.indexOf(q.a), pick: r.pick, e: q.e, t: q.t, img: q.img, flag: r.flag, ms: r.ms };
    });
    var correct = items.filter(function (x) { return x.pick === x.a; }).length;
    var pct = Math.round(correct / items.length * 100);
    var secs = Math.round((Date.now() - R.start) / 1000);
    var tp = {}; items.forEach(function (x) { tp[x.t] = tp[x.t] || { c: 0, n: 0 }; tp[x.t].n++; if (x.pick === x.a) tp[x.t].c++; });
    var att = { mode: 'Race', pct: pct, correct: correct, total: items.length, ts: Date.now(), secs: secs, pts: R.pts, streak: R.best };
    (S.attempts[R.course] = S.attempts[R.course] || []).push(att);
    S.last = { mode: 'Race', course: R.course, topic: R.topic, items: items, pct: pct, correct: correct, total: items.length, secs: secs, pts: R.pts, streak: R.best, topics: tp, n: S.attempts[R.course].length, prevBest: (S.attempts[R.course].slice(0, -1).map(function (a) { return a.pct; }).sort(function (a, b) { return b - a; })[0]) };
    R.done = true; S.race = null; M.save(); M.saveAttempt(R.course, att).then(function () { M.go('result.html'); });
  }

  function lockQ(pick) {
    if (lock) return; lock = true;
    var r = R.qs[R.cur], q = find(r.id), ms = Date.now() - R.qStart, limit = R.sec * 1000;
    r.pick = pick; r.ms = Math.min(ms, limit);
    r.ok = pick != null && r.order[pick] === q.a;
    if (r.ok) {
      R.streak++; R.best = Math.max(R.best, R.streak);
      R.pts += 100 + Math.round(50 * Math.max(0, 1 - ms / limit)) + Math.min(50, (R.streak - 1) * 10);
    } else R.streak = 0;
    M.save();
    paint(true);
    setTimeout(function () {
      lock = false;
      if (R.cur >= R.qs.length - 1) return finish();
      R.cur++; R.qStart = Date.now(); M.save(); paint();
    }, 900);
  }

  function ring(left) {
    var C = 2 * Math.PI * 26, f = Math.max(0, left / R.sec), col = left <= 5 ? '#FF5A36' : '#7C4DFF';
    return '<div class="relative w-16 h-16 shrink-0"><svg viewBox="0 0 64 64" class="w-16 h-16 -rotate-90"><circle cx="32" cy="32" r="26" fill="none" stroke="currentColor" class="text-border" stroke-width="6"/>' +
      '<circle id="ringc" cx="32" cy="32" r="26" fill="none" stroke="' + col + '" stroke-width="6" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - f)).toFixed(1) + '"/></svg>' +
      '<span id="sec" class="absolute inset-0 flex items-center justify-center font-headline text-title-md tabular-nums ' + (left <= 5 ? 'text-coral' : 'text-on-surface') + '">' + Math.ceil(left) + '</span></div>';
  }

  function paint(reveal) {
    var r = R.qs[R.cur], q = find(r.id), n = R.qs.length;
    var left = Math.max(0, R.sec - (Date.now() - R.qStart) / 1000);
    var opts = r.order.map(function (oi, i) {
      var cls = 'border-border bg-surface text-on-surface', badge = 'bg-surface-raised text-muted', icon = '';
      if (reveal) {
        var isC = oi === q.a, isP = r.pick === i;
        if (isC) { cls = 'border-success bg-success/15 text-on-surface'; badge = 'bg-success text-background'; icon = M.ic('check_circle', 'text-[22px] text-success', true); }
        else if (isP) { cls = 'border-error bg-error/15 text-on-surface'; badge = 'bg-error text-background'; icon = M.ic('cancel', 'text-[22px] text-error', true); }
        else cls = 'border-border bg-surface text-muted';
      }
      return '<button type="button" data-i="' + i + '" ' + (reveal ? 'disabled' : '') + ' class="w-full min-h-[56px] px-4 py-3 rounded-card border ' + cls + ' flex items-center gap-3 text-left text-body-md">' +
        '<span class="w-8 h-8 rounded-full ' + badge + ' flex items-center justify-center font-label text-label-lg shrink-0">' + 'ABCD'[i] + '</span><span class="flex-1">' + M.esc(q.o[oi]) + '</span>' + icon + '</button>';
    }).join('');
    var main = M.page({
      title: R.course, back: null, mainClass: 'flex flex-col gap-4',
      right: '<span class="px-3 py-1.5 rounded-full bg-gold/15 text-gold text-label-sm font-label tabular-nums">' + R.pts + ' pts</span>',
      main: '<div class="flex items-center justify-between gap-3"><div class="flex flex-col gap-1.5 flex-1"><span class="text-label-lg font-label text-on-surface tabular-nums">Question ' + (R.cur + 1) + ' of ' + n + '</span>' +
        '<div class="h-1.5 rounded-full bg-border overflow-hidden"><div class="h-full bg-primary rounded-full" style="width:' + (R.cur / n * 100) + '%"></div></div>' +
        (R.streak > 1 ? '<span class="text-label-sm text-coral inline-flex items-center gap-1">' + M.ic('local_fire_department', 'text-[16px]', true) + R.streak + ' in a row</span>' : '<span class="text-label-sm text-muted">' + M.esc(q.t) + '</span>') + '</div>' + ring(left) + '</div>' +
        '<h2 class="font-title text-title-md text-on-surface text-balance">' + M.esc(q.q) + '</h2>' + (q.img ? '<img src="' + M.esc(q.img) + '" alt="Question image" loading="eager" class="w-full max-h-[260px] object-contain rounded-card bg-white p-1">' : '') + 
        '<div class="flex flex-col gap-3">' + opts + '</div>' +
        (reveal ? '<p class="text-label-lg font-label ' + (r.ok ? 'text-success' : 'text-error') + '">' + (r.pick == null ? "Time's up" : r.ok ? 'Correct!' : 'Not quite') + '</p>' : ''),
      footer: '<footer class="px-page-margin pb-6 pt-2 sticky bottom-0 bg-background flex items-center gap-3"><button type="button" id="flag" class="min-h-[48px] px-4 rounded-full border ' + (r.flag ? 'border-gold text-gold bg-gold/10' : 'border-border text-muted bg-surface') + ' font-label text-label-sm inline-flex items-center gap-2">' + M.ic('flag', 'text-[18px]', r.flag) + (r.flag ? 'Flagged' : 'Flag') + '</button>' +
        '<button type="button" id="end" class="min-h-[48px] flex-1 rounded-full bg-surface border border-border text-on-surface font-label text-label-lg">End race</button></footer>'
    });
    // header back arrow is not wanted mid-race: replace with an exit confirm
    var back = M.$('header a[aria-label=Back]'); if (back) back.onclick = function (e) { e.preventDefault(); exit(); };
    M.$$('[data-i]', main).forEach(function (b) { b.onclick = function () { lockQ(+b.getAttribute('data-i')); }; });
    M.$('#flag').onclick = function () { r.flag = !r.flag; M.save(); paint(reveal); };
    M.$('#end').onclick = exit;
  }

  function exit() {
    M.confirm('End this race?', 'Questions you have not reached will be marked unanswered.', 'End race').then(function (y) {
      if (!y) return;
      finish();
    });
  }

  tick = setInterval(function () {
    if (lock) return;
    var left = R.sec - (Date.now() - R.qStart) / 1000;
    if (left <= 0) return lockQ(null);
    var s = document.getElementById('sec'), c = document.getElementById('ringc');
    if (s) { s.textContent = Math.ceil(left); s.className = s.className.replace(/text-(coral|on-surface)/, left <= 5 ? 'text-coral' : 'text-on-surface'); }
    if (c) { var C = 2 * Math.PI * 26; c.setAttribute('stroke-dashoffset', (C * (1 - left / R.sec)).toFixed(1)); c.setAttribute('stroke', left <= 5 ? '#FF5A36' : '#7C4DFF'); }
  }, 200);
  paint();
})();
