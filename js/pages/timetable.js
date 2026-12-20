(function () {
  var M = window.MCX, days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'], d = days[new Date().getDay() - 1] || 'Mon';
  function render() {
    var seg = days.map(function (x) { return '<button data-d="' + x + '" class="min-h-[44px] px-4 rounded-full font-label text-label-sm shrink-0 ' + (d === x ? 'bg-primary text-on-primary' : 'bg-surface border border-border text-muted') + '">' + x + '</button>'; }).join('');
    var rows = M.TIMETABLE.filter(function (t) { return t.d === d; }).map(function (t) {
      return '<article class="p-4 rounded-card bg-surface border border-border flex gap-3"><span class="w-1.5 rounded-full ' + t.col + '"></span><div class="flex flex-col gap-1"><span class="text-label-sm text-primary-soft">' + t.c + '</span><h2 class="font-headline text-title-md text-on-surface">' + M.esc(M.course(t.c).title) + '</h2><p class="text-label-sm text-muted">' + t.t + '</p><p class="text-label-sm text-muted">' + M.esc(t.v) + ' · ' + M.esc(t.l) + '</p></div></article>';
    }).join('') || '<p class="text-body-md text-muted text-center py-6">No lectures this day.</p>';
    var main = M.page({ title: 'Timetable', eyebrow: 'Sample timetable', back: 'home.html', main: '<div class="flex gap-2 overflow-x-auto no-scrollbar">' + seg + '</div>' + rows + '<p class="text-label-sm text-muted text-center">Your class rep will post the real timetable.</p>' });
    M.$$('[data-d]', main).forEach(function (b) { b.onclick = function () { d = b.getAttribute('data-d'); render(); }; });
  }
  render();
})();
