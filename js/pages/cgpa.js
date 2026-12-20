(function () {
  var M = window.MCX, S = M.state, G = S.cgpa, PT = { A: 5, B: 4, C: 3, D: 2, E: 1, F: 0 };

  function rows() {
    var r = S.registered.map(function (c) { return { id: c, name: c, extra: false }; });
    G.extra.forEach(function (e, i) { r.push({ id: 'x' + i, name: e.name, extra: true, i: i }); });
    return r;
  }
  function units(id) { return G.units[id] != null ? G.units[id] : 3; }
  function calc() {
    var u = 0, p = 0;
    rows().forEach(function (r) { var g = G.grades[r.id]; if (g) { u += units(r.id); p += units(r.id) * PT[g]; } });
    var gpa = u ? p / u : null, pu = 0, pp = 0;
    G.past.forEach(function (s) { pu += s.units; pp += s.units * s.gpa; });
    var cu = u + pu, cg = cu ? (p + pp) / cu : null;
    return { gpa: gpa, cg: cg, u: u };
  }
  function cls(v) { return v == null ? 'No result yet' : v >= 4.5 ? 'First Class' : v >= 3.5 ? 'Second Class Upper' : v >= 2.4 ? 'Second Class Lower' : v >= 1.5 ? 'Third Class' : 'Pass / Probation'; }

  function render() {
    var r = calc();
    var list = rows().map(function (x) {
      var pills = 'ABCDEF'.split('').map(function (g) { return '<button type="button" data-g="' + x.id + '|' + g + '" class="w-9 h-9 rounded-full font-label text-label-sm ' + (G.grades[x.id] === g ? 'bg-primary text-on-primary' : 'bg-surface-raised border border-border text-muted') + '">' + g + '</button>'; }).join('');
      return '<article class="bg-surface border border-border rounded-card p-3 flex flex-col gap-2.5"><div class="flex items-center justify-between gap-2"><div class="flex flex-col"><span class="font-title text-title-md text-on-surface">' + M.esc(x.name) + '</span>' +
        '<span class="text-label-sm text-muted">' + (x.extra ? 'Added course' : M.esc(M.course(x.id).title)) + '</span></div>' +
        '<div class="flex items-center gap-1.5"><button type="button" data-u="' + x.id + '|-1" aria-label="Fewer units" class="w-8 h-8 rounded-full bg-surface-raised border border-border text-on-surface">−</button><span class="w-12 text-center text-label-lg tabular-nums text-on-surface">' + units(x.id) + ' u</span><button type="button" data-u="' + x.id + '|1" aria-label="More units" class="w-8 h-8 rounded-full bg-surface-raised border border-border text-on-surface">+</button>' +
        (x.extra ? '<button type="button" data-del="' + x.i + '" aria-label="Remove" class="w-8 h-8 rounded-full text-error">' + M.ic('delete', 'text-[18px]') + '</button>' : '') + '</div></div><div class="flex items-center justify-between">' + pills + '</div></article>';
    }).join('');
    var past = G.past.map(function (s, i) {
      return '<div class="flex items-center justify-between bg-surface border border-border rounded-md px-3 py-2.5"><span class="text-body-md text-on-surface">' + M.esc(s.label) + '</span><span class="text-label-sm text-muted tabular-nums">' + s.units + ' u • GPA ' + s.gpa.toFixed(2) + '</span><button type="button" data-dp="' + i + '" aria-label="Remove semester" class="text-error">' + M.ic('close', 'text-[18px]') + '</button></div>';
    }).join('');
    var main = M.page({
      title: 'CGPA Calculator', back: 'home.html',
      main: '<section class="rounded-card bg-gradient-to-br from-primary to-primary-gradient-end p-5 flex flex-col gap-1 shadow-[0_8px_24px_-4px_rgba(124,77,255,0.4)]"><span class="text-label-sm text-on-primary">Cumulative GPA (5.0 scale)</span>' +
        '<span class="font-headline text-[44px] leading-none text-on-primary tabular-nums">' + (r.cg == null ? '—' : r.cg.toFixed(2)) + '</span>' +
        '<span class="text-label-lg font-label text-on-primary">' + cls(r.cg) + '</span><span class="text-label-sm text-on-primary pt-1 tabular-nums">This semester: ' + (r.gpa == null ? '—' : r.gpa.toFixed(2)) + ' • ' + r.u + ' units graded</span></section>' +
        '<h3 class="font-title text-title-md text-on-surface">This semester</h3>' + list +
        '<button type="button" id="addc" class="min-h-[48px] rounded-full border border-dashed border-primary/60 text-primary-soft font-label text-label-lg flex items-center justify-center gap-2">' + M.ic('add') + 'Add course</button>' +
        '<h3 class="font-title text-title-md text-on-surface pt-2">Past semesters</h3>' + (past || '<p class="text-body-md text-muted">Add earlier semesters to get your true CGPA.</p>') +
        '<button type="button" id="addp" class="min-h-[48px] rounded-full bg-surface border border-border text-on-surface font-label text-label-lg flex items-center justify-center gap-2">' + M.ic('history') + 'Add past semester</button>' +
        '<button type="button" id="save" ' + (r.cg == null ? 'disabled' : '') + ' class="min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg disabled:opacity-40">Save to profile</button>' +
        '<p class="text-label-sm text-muted text-center">Class bands: 4.50+ First • 3.50 Second Upper • 2.40 Second Lower • 1.50 Third</p>'
    });
    M.$$('[data-g]', main).forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-g').split('|'); G.grades[p[0]] = G.grades[p[0]] === p[1] ? '' : p[1]; if (!G.grades[p[0]]) delete G.grades[p[0]]; M.save(); render(); }; });
    M.$$('[data-u]', main).forEach(function (b) { b.onclick = function () { var p = b.getAttribute('data-u').split('|'); G.units[p[0]] = Math.min(6, Math.max(1, units(p[0]) + +p[1])); M.save(); render(); }; });
    M.$$('[data-del]', main).forEach(function (b) { b.onclick = function () { var i = +b.getAttribute('data-del'); G.extra.splice(i, 1); G.grades = {}; M.save(); render(); }; });
    M.$$('[data-dp]', main).forEach(function (b) { b.onclick = function () { G.past.splice(+b.getAttribute('data-dp'), 1); M.save(); render(); }; });
    M.$('#save', main).onclick = function () { G.saved = calc().cg; M.save(); M.toast('CGPA saved to your profile'); };
    var inp = 'w-full min-h-[48px] px-4 rounded-md bg-surface border border-border text-on-surface text-body-md';
    M.$('#addc', main).onclick = function () {
      M.sheet({ title: 'Add course', body: '<input id="cn" maxlength="10" placeholder="Course code, e.g. BCH207" class="' + inp + '"><button type="button" id="ok" class="min-h-[48px] rounded-full bg-primary text-on-primary font-label">Add</button>', onMount: function (w, api) {
        M.$('#ok', w).onclick = function () { var v = M.$('#cn', w).value.trim().toUpperCase(); if (!v) return; G.extra.push({ name: v }); M.save(); api.close(); render(); };
      } });
    };
    M.$('#addp', main).onclick = function () {
      M.sheet({ title: 'Add past semester', body: '<input id="pl" maxlength="24" placeholder="e.g. 100 Level 1st Sem" class="' + inp + '"><input id="pu" type="number" inputmode="numeric" placeholder="Total units" class="' + inp + '"><input id="pg" type="number" step="0.01" inputmode="decimal" placeholder="GPA for that semester (0 - 5)" class="' + inp + '"><button type="button" id="ok" class="min-h-[48px] rounded-full bg-primary text-on-primary font-label">Add</button>', onMount: function (w, api) {
        M.$('#ok', w).onclick = function () {
          var l = M.$('#pl', w).value.trim() || 'Past semester', u = +M.$('#pu', w).value, g = +M.$('#pg', w).value;
          if (!(u > 0) || !(g >= 0 && g <= 5) || M.$('#pg', w).value === '') { M.toast('Enter units and a GPA between 0 and 5', 'error'); return; }
          G.past.push({ label: l, units: u, gpa: g }); M.save(); api.close(); render();
        };
      } });
    };
  }
  render();
})();
