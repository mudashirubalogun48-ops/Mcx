(function () {
  var M = window.MCX, S = M.state, items = [];
  Object.keys(S.bm).forEach(function (k) { var p = k.split(':'); var q = M.bank(p[0]).filter(function (x) { return String(x.id) === p[1]; })[0]; if (q) items.push({ c: p[0], k: k, q: q }); });
  var main = M.page({ title: 'Bookmarks', eyebrow: items.length + ' saved', back: 'home.html', main: items.length ? items.map(function (x) {
    return '<article class="p-4 rounded-card bg-surface border border-border flex flex-col gap-2"><div class="flex items-center justify-between"><span class="text-label-sm text-primary-soft">' + x.c + ' · ' + M.esc(x.q.t) + '</span><button data-rm="' + x.k + '" aria-label="Remove bookmark" class="w-9 h-9 rounded-full text-gold flex items-center justify-center">' + M.ic('bookmark', 'text-[22px]', true) + '</button></div>' +
      '<h2 class="font-headline text-title-md text-on-surface">' + M.esc(x.q.q) + '</h2><p class="text-label-lg text-success font-label">Answer: ' + M.esc(x.q.o[x.q.a]) + '</p>' + (x.q.e ? '<p class="text-label-sm text-muted">' + M.esc(x.q.e) + '</p>' : '') + '</article>';
  }).join('') : '<div class="p-6 rounded-card bg-surface border border-border text-center flex flex-col items-center gap-2">' + M.ic('bookmark', 'text-[40px] text-success') + '<h2 class="font-headline text-title-md text-on-surface">Nothing saved yet</h2><p class="text-body-md text-muted">Tap the bookmark icon during an exam to save a question here.</p></div>' });
  M.$$('[data-rm]', main).forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-rm').split(':'); M.setBm(p[0], p[1], false); location.reload(); }; });
})();
