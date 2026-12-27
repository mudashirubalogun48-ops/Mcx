(function () {
  var M = window.MCX, S = M.state, scope = 'week';
  // Contest week: began 27 Dec 2026 10:00 WAT (09:00 UTC); resets every Sunday 9 PM WAT (20:00 UTC) after the reveal.
  function weekStart() {
    var first = Date.UTC(2026, 11, 27, 9, 0, 0), n = new Date(), d = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), 20, 0, 0));
    d.setUTCDate(d.getUTCDate() - d.getUTCDay());
    if (d.getTime() > n.getTime()) d.setUTCDate(d.getUTCDate() - 7);
    return new Date(Math.max(first, d.getTime()));
  }
  async function render() {
    var seg = function (id, l) { return '<button role="tab" aria-selected="' + (scope === id) + '" data-t="' + id + '" class="min-h-[44px] rounded-full font-label text-label-sm ' + (scope === id ? 'bg-primary text-on-primary' : 'text-muted') + '">' + l + '</button>'; };
    var d = (S.user && S.user.dept) || 'your department';
    var main = M.page({ title: 'Ranks', sub: d + ' leaderboard', active: 'ranks', right: M.themeBtn(),
      main: '<div role="tablist" class="p-1 rounded-full bg-surface border border-border grid grid-cols-2 gap-1">' + seg('week', 'This week') + seg('all', 'All time') + '</div><section id="lb" class="flex flex-col gap-2"><p class="text-body-md text-muted text-center py-6">Loading...</p></section>' });
    M.$$('[data-t]', main).forEach(function (b) { b.onclick = function () { scope = b.getAttribute('data-t'); render(); }; });
    var r = await (scope === 'week' ? M.sb.rpc('leaderboard_since', { p_since: weekStart().toISOString() }) : M.sb.rpc('leaderboard', { p_days: null })), box = M.$('#lb', main);
    if (r.error) { box.innerHTML = '<p class="text-body-md text-error text-center py-6">Could not load ranks. Check your internet.</p>'; return; }
    var medal = ['bg-gold text-on-accent', 'bg-surface-raised text-on-surface', 'bg-coral text-on-accent'], me = (S.user || {}).username;
    box.innerHTML = (r.data.length ? r.data.map(function (x, i) {
      var mine = x.username === me;
      return '<article class="p-3 rounded-card border ' + (mine ? 'bg-primary/15 border-primary' : 'bg-surface border-border') + ' flex items-center gap-3"><span class="w-9 h-9 rounded-full flex items-center justify-center font-headline text-title-md tabular-nums ' + (medal[i] || 'bg-surface-raised text-muted') + '">' + (i + 1) + '</span><span class="flex-1 font-label text-label-lg text-on-surface truncate">' + M.esc(x.username) + (mine ? ' (you)' : '') + '</span><span class="font-headline text-title-md text-primary-soft tabular-nums">' + x.pts + '</span></article>';
    }).join('') : '<p class="text-body-md text-muted text-center py-6">No scores yet this week. Be the first on the board.</p>');
  }
  render();
})();
