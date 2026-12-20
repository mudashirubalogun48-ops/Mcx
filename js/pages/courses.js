(function () {
  var M = window.MCX, q = new URLSearchParams(location.search), mode = q.get('tab') === 'notes' ? 'notes' : 'practice';
  function row(c) {
    var total = M.bank(c.code).length, best = M.best(c.code), pool = M.pool(c.code).length, full = M.access(c.code) === 'full';
    var mats = M.MATERIALS.filter(function (m) { return m.course === c.code; }).length;
    var sub = mode === 'notes' ? (mats ? mats + ' note' + (mats > 1 ? 's' : '') + ' available' : 'Notes coming soon') : (total ? pool + ' question' + (pool === 1 ? '' : 's') + (best != null ? ' · best ' + best + '%' : '') : 'Question bank coming soon');
    return '<a href="course.html?c=' + c.code + (mode === 'notes' ? '&tab=notes' : '') + '" class="p-4 rounded-card bg-surface border ' + (!full && total > pool ? 'border-gold/40' : 'border-border') + ' flex items-center justify-between gap-3 hover:border-primary">' +
      '<div class="flex items-center gap-3 min-w-0"><span class="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-md bg-primary/15 text-primary">' + M.ic(mode === 'notes' ? 'menu_book' : 'quiz', 'text-[22px]') + '</span>' +
      '<div class="min-w-0"><p class="text-label-sm text-primary-soft">' + c.code + ' · ' + c.units + ' units</p><h2 class="font-headline text-title-md text-on-surface truncate">' + M.esc(c.title) + '</h2><p class="text-label-sm text-muted tabular-nums">' + sub + '</p></div></div>' +
      '<div class="flex flex-col items-end shrink-0"><span class="font-headline text-title-md tabular-nums ' + (c.exam <= 5 ? 'text-coral' : 'text-on-surface') + '">' + c.exam + 'd</span><span class="text-label-sm text-muted">to exam</span></div></a>';
  }
  function render() {
    var list = M.state.registered.map(M.course);
    var seg = function (id, l) { return '<button role="tab" aria-selected="' + (mode === id) + '" data-t="' + id + '" class="min-h-[44px] px-2 rounded-full font-label text-label-sm ' + (mode === id ? 'bg-primary text-on-primary' : 'text-muted') + '">' + l + '</button>'; };
    var main = M.page({ title: 'Courses', sub: (M.state.user && M.state.user.level || '200') + ' Level · ' + (M.state.user && M.state.user.sem || '1st') + ' semester', active: 'courses', right: M.themeBtn(),
      main: '<div role="tablist" class="p-1 rounded-full bg-surface border border-border grid grid-cols-2 gap-1">' + seg('practice', 'Practice') + seg('notes', 'Notes') + '</div>' +
        '<section class="flex flex-col gap-3">' + list.map(row).join('') + '</section><p class="text-label-sm text-muted text-center">Exam dates are samples. Your class rep sets the real ones.</p>' });
    M.$$('[data-t]', main).forEach(function (b) { b.onclick = function () { mode = b.getAttribute('data-t'); render(); }; });
  }
  render();
})();
