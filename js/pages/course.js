(function () {
  var M = window.MCX, S = M.state, q = new URLSearchParams(location.search), code = q.get('c') || 'BCH201', c = M.course(code), tab = q.get('tab') || 'questions';
  var total = M.total(code), pool = M.pool(code).length, full = M.access(code) === 'full', best = M.best(code);
  var at = (S.attempts[code] || []).slice().reverse();
  var practised = at.reduce(function (n, a) { return Math.max(n, a.total); }, 0);
  var mastery = at.length ? Math.round(at.slice(0, 5).reduce(function (s, a) { return s + a.pct; }, 0) / Math.min(5, at.length)) : 0;
  var card = 'p-4 rounded-card bg-surface border border-border flex items-center justify-between gap-3';
  var KEYS = (window.MCX_KEYS = window.MCX_KEYS || {});
  function md(t) {
    var inl = function (x) { return M.esc(x).replace(/\*\*(.+?)\*\*/g, '<b class="text-on-surface">$1</b>'); };
    var out = [], open = false;
    t.split('\n').forEach(function (l) {
      if (/^##\s/.test(l)) { if (open) { out.push('</ul>'); open = false; } out.push('<h3 class="font-headline text-title-md text-primary-soft pt-2">' + inl(l.slice(3)) + '</h3>'); }
      else if (/^-\s/.test(l)) { if (!open) { out.push('<ul class="flex flex-col gap-1.5 list-disc pl-5 text-body-md text-muted">'); open = true; } out.push('<li>' + inl(l.slice(2)) + '</li>'); }
    });
    if (open) out.push('</ul>'); return out.join('');
  }
  function loadKeys() {
    if (tab !== 'keys' || KEYS[code] !== undefined) return;
    if (!(full || (S.user && S.user.role === 'admin'))) return;
    Promise.resolve(M.sb.from('course_keys').select('body').eq('course', code).maybeSingle()).then(function (r) { KEYS[code] = (r && r.data && r.data.body) || ''; render(); }, function () { KEYS[code] = ''; render(); });
  }
  function panel() {
    if (tab === 'notes') {
      var m = (M.notes || []).filter(function (x) { return x.course === code; });
      return m.length ? m.map(function (x, i) {
        var can = x.free || full;
        return '<article class="' + card + '"><div class="flex items-center gap-3 min-w-0"><span class="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-md bg-primary/15 text-primary">' + M.ic('picture_as_pdf', 'text-[22px]') + '</span><div class="min-w-0"><h2 class="font-headline text-title-md text-on-surface truncate">' + M.esc(x.title) + '</h2><p class="text-label-sm text-muted">PDF · ' + (x.size_kb >= 1024 ? (x.size_kb / 1024).toFixed(1) + ' MB' : x.size_kb + ' KB') + (x.free ? ' · Free' : '') + '</p></div></div>' +
          (can ? '<div class="flex items-center gap-2 shrink-0"><a href="reader.html?n=' + x.id + '" class="min-h-[44px] px-4 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center gap-1">' + M.ic('menu_book', 'text-[18px]') + 'Read</a><button type="button" data-note="' + i + '" aria-label="Download" class="w-11 h-11 rounded-full bg-surface-raised border border-border text-on-surface flex items-center justify-center">' + M.ic('download', 'text-[20px]') + '</button></div>' : '<a href="premium.html" aria-label="Locked" class="w-11 h-11 shrink-0 rounded-full bg-gold text-on-accent flex items-center justify-center">' + M.ic('lock', 'text-[22px]') + '</a>') + '</article>';
      }).join('') : '<p class="text-body-md text-muted text-center py-6">Notes for this course are coming soon.</p>';
    }
    if (tab === 'keys') {
      var admin = S.user && S.user.role === 'admin';
      if (!full && !admin) return '<div class="p-4 rounded-card bg-surface border border-gold/60 flex items-center justify-between gap-3"><div class="flex items-center gap-3"><span class="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-md bg-gold text-on-accent">' + M.ic('lock', 'text-[22px]') + '</span><div><p class="font-label text-label-lg text-on-surface">Exam key points</p><p class="text-label-sm text-muted">Unlock this course to read the must-know points.</p></div></div><a href="premium.html" class="min-h-[44px] px-4 rounded-full bg-gold text-on-accent font-label text-label-sm inline-flex items-center">Unlock</a></div>';
      if (KEYS[code] === undefined) return '<p class="text-body-md text-muted text-center py-6">Loading...</p>';
      return KEYS[code] ? '<article class="p-4 rounded-card bg-surface border border-border flex flex-col gap-2">' + md(KEYS[code]) + '</article>' : '<p class="text-body-md text-muted text-center py-6">Key points for this course are coming soon.</p>';
    }
    if (tab === 'attempts') {
      return at.length ? at.map(function (a, i) {
        var col = a.pct >= 70 ? 'bg-success' : a.pct >= 50 ? 'bg-gold' : 'bg-error';
        return '<article class="' + card + '"><div class="flex flex-col gap-1"><h2 class="font-headline text-title-md text-on-surface">Attempt #' + (at.length - i) + ' · ' + (a.mode || 'Race') + ' mode</h2><p class="text-label-sm text-muted tabular-nums">' + new Date(a.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + a.correct + ' / ' + a.total + ' · ' + M.fmtTime(a.secs) + '</p></div><span class="px-3 py-1 rounded-full ' + col + ' text-on-accent text-label-sm tabular-nums">' + a.pct + '%</span></article>';
      }).join('') : '<p class="text-body-md text-muted text-center py-6">No attempts yet. Start your first practice.</p>';
    }
    var t = M.topics(code), keys = Object.keys(t);
    return keys.length ? keys.map(function (k) {
      return '<article class="' + card + '"><div class="flex flex-col gap-1 min-w-0"><h2 class="font-headline text-title-md text-on-surface truncate">' + M.esc(k) + '</h2><p class="text-label-sm text-muted tabular-nums">' + t[k] + ' questions</p></div><a href="cbt-setup.html?course=' + code + '&topic=' + encodeURIComponent(k) + '" class="shrink-0 min-h-[44px] px-4 rounded-full bg-surface-raised border border-border text-on-surface font-label text-label-sm inline-flex items-center hover:border-primary">Practise</a></article>';
    }).join('') : '<p class="text-body-md text-muted text-center py-6">Question bank coming soon.</p>';
  }
  function render() {
    var seg = function (id, l) { return '<button role="tab" aria-selected="' + (tab === id) + '" data-t="' + id + '" class="min-h-[44px] px-2 rounded-full font-label text-label-sm ' + (tab === id ? 'bg-primary text-on-primary' : 'text-muted') + '">' + l + '</button>'; };
    var mini = function (l, v, cls) { return '<div class="p-3 rounded-md bg-surface-raised flex flex-col gap-1"><span class="text-label-sm text-muted">' + l + '</span><span class="font-headline text-title-md tabular-nums ' + (cls || 'text-on-surface') + '">' + v + '</span></div>'; };
    var main = M.page({ title: c.title, eyebrow: code + ' · ' + c.units + (c.units === 1 ? ' unit' : ' units') + ' · ' + (S.user && S.user.level || '200') + 'L', back: 'courses.html',
      main: '<article class="p-4 rounded-card bg-surface border border-border flex flex-col gap-4"><div class="grid grid-cols-3 gap-2">' + mini('Questions', total) + mini('Best score', best == null ? '—' : best + '%', 'text-success') + mini('Mastery', mastery + '%') + '</div>' +
        '<div class="flex flex-col gap-1"><div class="h-2 rounded-full bg-surface-raised overflow-hidden"><div class="h-full rounded-full bg-gradient-to-r from-primary to-primary-deep" style="width:' + mastery + '%"></div></div><p class="text-label-sm text-muted tabular-nums">' + Math.min(practised, total) + ' of ' + total + ' questions practised</p></div>' +
        '<a href="cbt-setup.html?course=' + code + '" class="min-h-[48px] rounded-full bg-gradient-to-r from-primary to-primary-deep text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2">' + M.ic('play_arrow', 'text-[20px]') + 'Start CBT practice</a></article>' +
        (!full && total > pool ? '<div class="p-4 rounded-card bg-surface border border-gold/60 flex items-center justify-between gap-3"><div class="flex items-center gap-3 min-w-0"><span class="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-md bg-gold text-on-accent">' + M.ic('lock_open', 'text-[22px]') + '</span><div class="min-w-0"><p class="font-label text-label-lg text-on-surface">' + pool + ' free questions</p><p class="text-label-sm text-muted truncate">Unlock all ' + total + ' past questions</p></div></div><a href="premium.html" class="shrink-0 min-h-[44px] px-4 rounded-full bg-gold text-on-accent font-label text-label-sm inline-flex items-center">Unlock</a></div>' : '') +
        '<section class="flex flex-col gap-4"><div role="tablist" class="p-1 rounded-full bg-surface border border-border grid grid-cols-4 gap-1">' + seg('notes', 'Notes') + seg('keys', 'Key points') + seg('questions', 'Questions') + seg('attempts', 'Attempts') + '</div><div class="flex flex-col gap-3">' + panel() + '</div></section>' });
    var cn = (M.notes || []).filter(function (x) { return x.course === code; });
    M.$$('[data-note]', main).forEach(function (b) { b.onclick = function () { M.openNote(cn[+b.getAttribute('data-note')]); }; });
    M.$$('[data-t]', main).forEach(function (b) { b.onclick = function () { tab = b.getAttribute('data-t'); render(); }; });
    loadKeys();
  }
  render();
})();
