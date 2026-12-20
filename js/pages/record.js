(function () {
  var M = window.MCX, S = M.state, all = [];
  Object.keys(S.attempts).forEach(function (c) { S.attempts[c].forEach(function (a) { all.push(Object.assign({ course: c }, a)); }); });
  all.sort(function (a, b) { return b.ts - a.ts; });
  var avg = all.length ? Math.round(all.reduce(function (s, a) { return s + a.pct; }, 0) / all.length) : 0, best = all.length ? Math.max.apply(null, all.map(function (a) { return a.pct; })) : 0;
  var stat = function (l, v, c) { return '<div class="p-3 rounded-card bg-surface border border-border flex flex-col gap-1"><span class="text-label-sm text-muted">' + l + '</span><span class="font-headline text-headline-md tabular-nums ' + c + '">' + v + '</span></div>'; };
  var byc = S.registered.map(function (c) { var b = M.best(c); return b == null ? '' : '<div class="flex flex-col gap-1.5"><div class="flex justify-between text-label-sm"><span class="text-on-surface">' + c + '</span><span class="text-muted tabular-nums">best ' + b + '%</span></div><div class="h-2 rounded-full bg-border overflow-hidden"><div class="h-full rounded-full ' + (b >= 70 ? 'bg-success' : b >= 50 ? 'bg-gold' : 'bg-error') + '" style="width:' + b + '%"></div></div></div>'; }).join('');
  var list = all.slice(0, 20).map(function (a) {
    var col = a.pct >= 70 ? 'bg-success' : a.pct >= 50 ? 'bg-gold' : 'bg-error';
    return '<article class="p-3 rounded-card bg-surface border border-border flex items-center justify-between gap-3"><div class="flex flex-col"><span class="font-label text-label-lg text-on-surface">' + a.course + ' · ' + (a.mode || 'Race') + '</span><span class="text-label-sm text-muted tabular-nums">' + new Date(a.ts).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) + ' · ' + a.correct + '/' + a.total + '</span></div><span class="px-3 py-1 rounded-full ' + col + ' text-on-accent text-label-sm tabular-nums">' + a.pct + '%</span></article>';
  }).join('');
  M.page({ title: 'Record', sub: 'Your practice history', active: 'record', right: M.themeBtn(),
    main: all.length ? '<div class="grid grid-cols-3 gap-2">' + stat('Attempts', all.length, 'text-on-surface') + stat('Average', avg + '%', 'text-primary-soft') + stat('Best', best + '%', 'text-success') + '</div>' +
      '<section class="p-4 rounded-card bg-surface border border-border flex flex-col gap-3"><h2 class="font-headline text-title-md text-on-surface">Best by course</h2>' + byc + '</section><section class="flex flex-col gap-2"><h2 class="font-headline text-title-md text-on-surface">Recent attempts</h2>' + list + '</section>'
      : '<div class="p-6 rounded-card bg-surface border border-border text-center flex flex-col items-center gap-3">' + M.ic('analytics', 'text-[40px] text-primary') + '<h2 class="font-headline text-title-md text-on-surface">No attempts yet</h2><p class="text-body-md text-muted">Finish a practice and your scores show up here.</p><a href="courses.html" class="min-h-[48px] px-6 rounded-full bg-primary text-on-primary font-label inline-flex items-center">Start practice</a></div>' });
})();
