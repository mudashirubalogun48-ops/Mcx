(function () {
  var M = window.MCX, S = M.state, scope = 'week';
  var mine = 0; Object.keys(S.attempts).forEach(function (c) { S.attempts[c].forEach(function (a) { mine += a.pts || a.correct * 10; }); });
  var demo = [['Amina_B', 2140], ['Tunde_bch', 1890], ['Chiamaka', 1620], ['Ibrahim.K', 1310], ['Sade_01', 980], ['Femi_J', 640]];
  function render() {
    var k = scope === 'week' ? 1 : 2.4;
    var rows = demo.map(function (d) { return { n: d[0], p: Math.round(d[1] * k), me: false }; });
    rows.push({ n: (S.user && S.user.username) || 'You', p: mine, me: true });
    rows.sort(function (a, b) { return b.p - a.p; });
    var seg = function (id, l) { return '<button role="tab" aria-selected="' + (scope === id) + '" data-t="' + id + '" class="min-h-[44px] rounded-full font-label text-label-sm ' + (scope === id ? 'bg-primary text-on-primary' : 'text-muted') + '">' + l + '</button>'; };
    var medal = ['bg-gold text-on-accent', 'bg-surface-raised text-on-surface', 'bg-coral text-on-accent'];
    var list = rows.map(function (r, i) {
      return '<article class="p-3 rounded-card border ' + (r.me ? 'bg-primary/15 border-primary' : 'bg-surface border-border') + ' flex items-center gap-3"><span class="w-9 h-9 rounded-full flex items-center justify-center font-headline text-title-md tabular-nums ' + (medal[i] || 'bg-surface-raised text-muted') + '">' + (i + 1) + '</span>' +
        '<span class="flex-1 font-label text-label-lg text-on-surface truncate">' + M.esc(r.n) + (r.me ? ' (you)' : '') + '</span><span class="font-headline text-title-md text-primary-soft tabular-nums">' + r.p + '</span></article>';
    }).join('');
    var main = M.page({ title: 'Ranks', sub: 'Your class leaderboard', active: 'ranks', right: M.themeBtn(),
      main: '<div role="tablist" class="p-1 rounded-full bg-surface border border-border grid grid-cols-2 gap-1">' + seg('week', 'This week') + seg('all', 'All time') + '</div>' +
        '<div class="p-3 rounded-card bg-gold/10 border border-gold/40 text-label-sm text-gold flex gap-2">' + M.ic('info', 'text-[18px]') + '<span>Preview with sample classmates. Real class ranks go live when the online backend is connected.</span></div><section class="flex flex-col gap-2">' + list + '</section>' });
    M.$$('[data-t]', main).forEach(function (b) { b.onclick = function () { scope = b.getAttribute('data-t'); render(); }; });
  }
  render();
})();
