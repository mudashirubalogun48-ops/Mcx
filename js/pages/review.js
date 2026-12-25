(function () {
  var M = window.MCX, L = M.state.last, f = 'all';
  if (!L) { M.go('courses.html'); return; }

  function item(x, i) {
    var ok = x.pick === x.a, miss = x.pick == null;
    var opts = x.o.map(function (t, k) {
      var cls = 'border-border text-muted';
      if (k === x.a) cls = 'border-success bg-success/10 text-on-surface';
      else if (k === x.pick) cls = 'border-error bg-error/10 text-on-surface';
      return '<div class="px-3 py-2.5 rounded-md border ' + cls + ' text-body-md flex items-start gap-2"><span class="font-label">' + 'ABCD'[k] + '.</span><span class="flex-1">' + M.esc(t) + '</span>' +
        (k === x.a ? M.ic('check_circle', 'text-[18px] text-success', true) : k === x.pick ? M.ic('cancel', 'text-[18px] text-error', true) : '') + '</div>';
    }).join('');
    return '<article class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><div class="flex items-center justify-between"><span class="text-label-sm text-muted">Q' + (i + 1) + ' • ' + M.esc(x.t) + (x.flag ? ' • <span class="text-gold">Flagged</span>' : '') + '</span>' +
      '<span class="text-label-sm px-2.5 py-1 rounded-full ' + (ok ? 'bg-success/15 text-success' : 'bg-error/15 text-error') + '">' + (ok ? 'Correct' : miss ? 'Missed' : 'Wrong') + '</span></div>' +
      '<h3 class="font-title text-title-md text-on-surface">' + M.esc(x.q) + '</h3>' + (x.img ? '<img src="' + M.esc(x.img) + '" alt="" class="w-full max-h-[240px] object-contain rounded-card bg-white p-1">' : '') + '<div class="flex flex-col gap-2">' + opts + '</div>' +
      '<p class="text-body-md text-muted"><span class="text-on-surface font-label">Why: </span>' + M.esc(x.e) + '</p>' +
      (ok ? '' : '<button type="button" data-ai="' + i + '" class="min-h-[44px] rounded-full bg-primary/15 border border-primary/40 text-primary-soft font-label text-label-lg inline-flex items-center justify-center gap-2">' + M.ic('auto_awesome', 'text-[18px]', true) + 'Explain with AI</button>') + '</article>';
  }

  function render() {
    var rows = L.items.map(function (x, i) { return { x: x, i: i }; }).filter(function (r) {
      return f === 'all' || (f === 'wrong' && r.x.pick !== r.x.a) || (f === 'flag' && r.x.flag);
    });
    var n = { all: L.items.length, wrong: L.items.filter(function (x) { return x.pick !== x.a; }).length, flag: L.items.filter(function (x) { return x.flag; }).length };
    var chip = function (id, l) { return '<button type="button" data-f="' + id + '" class="min-h-[40px] px-4 rounded-full font-label text-label-sm ' + (f === id ? 'bg-primary text-on-primary' : 'bg-surface border border-border text-muted') + '">' + l + ' (' + n[id] + ')</button>'; };
    var main = M.page({
      title: 'Review', back: 'result.html',
      main: '<div class="flex gap-2 overflow-x-auto">' + chip('all', 'All') + chip('wrong', 'Wrong') + chip('flag', 'Flagged') + '</div>' +
        (rows.length ? rows.map(function (r) { return item(r.x, r.i); }).join('') : '<p class="text-body-md text-muted text-center py-10">Nothing here. Nice!</p>')
    });
    M.$$('[data-f]', main).forEach(function (b) { b.onclick = function () { f = b.getAttribute('data-f'); render(); }; });
    M.$$('[data-ai]', main).forEach(function (b) {
      b.onclick = function () {
        var x = L.items[+b.getAttribute('data-ai')];
        M.state.seed = 'Explain: ' + x.q + ' (Correct answer: ' + x.o[x.a] + ')'; M.save(); M.go('helper.html?seed=1');
      };
    });
  }
  render();
})();
