(function () {
  var M = window.MCX, S = M.state, authed = false;
  var inp = 'w-full min-h-[44px] px-3 rounded-md bg-surface-raised border border-border text-on-surface text-body-md';
  var btn = 'min-h-[44px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg';
  function shell(inner) { document.getElementById('app').innerHTML = '<div class="max-w-[960px] mx-auto min-h-screen bg-background p-6 flex flex-col gap-6">' + inner + '</div>'; }

  function gate() {
    shell('<div class="max-w-[360px] mx-auto w-full mt-24 bg-surface border border-border rounded-card p-6 flex flex-col gap-4"><h1 class="font-headline text-headline-md text-on-surface">MCX Admin</h1><p class="text-body-md text-muted">Enter the admin passphrase.</p>' +
      '<input id="pw" type="password" class="' + inp + '" placeholder="Passphrase"><button id="go" class="' + btn + '">Enter</button><p id="err" class="text-label-sm text-error" hidden>Wrong passphrase.</p></div>');
    document.getElementById('go').onclick = function () { if (document.getElementById('pw').value === M.cfg.ADMIN_PASSPHRASE) { authed = true; dash(); } else document.getElementById('err').hidden = false; };
  }
  function code(prefix) { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[M.rand(a.length)]; return 'MCX-' + prefix + '-' + s; }

  function dash() {
    var total = 0, att = 0; Object.keys(window.MCX_BANK || {}).forEach(function (c) { total += M.bank(c).length; });
    Object.keys(S.attempts).forEach(function (c) { att += S.attempts[c].length; });
    var st = function (l, v) { return '<div class="bg-surface border border-border rounded-card p-4"><div class="text-label-sm text-muted">' + l + '</div><div class="font-headline text-headline-md text-on-surface tabular-nums">' + v + '</div></div>'; };
    var courseOpts = '<option value="all">All courses</option>' + M.COURSES.map(function (c) { return '<option>' + c.code + '</option>'; }).join('');
    var rows = S.codes.map(function (c, i) {
      return '<tr class="border-t border-border"><td class="py-2 font-mono text-on-surface">' + c.code + '</td><td class="text-muted">' + c.type + '</td><td class="text-muted">' + c.scope + '</td><td class="text-muted tabular-nums">' + (c.devices || []).length + '/' + (c.type === 'class' ? c.seats : c.maxDevices) + '</td><td class="' + (c.status === 'active' ? 'text-success' : 'text-error') + '">' + c.status + '</td>' +
        '<td class="text-right"><button data-rv="' + i + '" class="text-label-sm text-primary-soft underline">' + (c.status === 'active' ? 'Revoke' : 'Restore') + '</button></td></tr>';
    }).join('');
    shell('<header class="flex items-center justify-between"><h1 class="font-headline text-headline-md text-on-surface">MCX Admin</h1><span class="text-label-sm text-muted">Demo: data stays in this browser until Supabase is connected</span></header>' +
      '<div class="grid grid-cols-3 gap-4">' + st('Questions in bank', total) + st('Codes', S.codes.length) + st('Practice attempts', att) + '</div>' +
      '<section class="bg-surface border border-border rounded-card p-5 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Generate access code</h2><div class="grid grid-cols-4 gap-3">' +
      '<select id="gt" class="' + inp + '"><option value="personal">Personal</option><option value="class">Class</option></select><select id="gs" class="' + inp + '">' + courseOpts + '</select><input id="gn" type="number" min="1" value="1" class="' + inp + '" placeholder="Class seats"><button id="gen" class="' + btn + '">Generate</button></div><p id="gout" class="text-body-md text-success font-mono"></p></section>' +
      '<section class="bg-surface border border-border rounded-card p-5"><h2 class="font-title text-title-md text-on-surface pb-2">Codes</h2><table class="w-full text-body-md"><thead class="text-label-sm text-muted text-left"><tr><th>Code</th><th>Type</th><th>Scope</th><th>Used</th><th>Status</th><th></th></tr></thead><tbody>' + rows + '</tbody></table></section>' +
      '<section class="bg-surface border border-border rounded-card p-5 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Bulk add questions (JSON)</h2><select id="ic" class="' + inp + '">' + M.COURSES.map(function (c) { return '<option>' + c.code + '</option>'; }).join('') + '</select>' +
      '<textarea id="ij" rows="8" class="' + inp + ' font-mono" placeholder=\'[{"q":"Question?","o":["A","B","C","D"],"a":1,"e":"Why","t":"Topic","d":"easy","free":false}]\'></textarea><div class="flex items-center gap-3"><button id="imp" class="' + btn + '">Import</button><span id="iout" class="text-body-md"></span></div></section>');
    M.$('#gen').onclick = function () {
      var t = M.$('#gt').value, sc = M.$('#gs').value, n = Math.max(1, +M.$('#gn').value || 1), c = code(t === 'class' ? 'CLS' : sc === 'all' ? 'SEM' : 'CRS');
      S.codes.push({ code: c, type: t, scope: sc, plan: sc === 'all' ? 'Semester pass' : 'Single course', maxDevices: 3, seats: t === 'class' ? n : 1, status: 'active', devices: [], created: Date.now() });
      M.save(); dash(); M.$('#gout').textContent = 'New code: ' + c;
    };
    M.$$('[data-rv]').forEach(function (b) { b.onclick = function () { var c = S.codes[+b.getAttribute('data-rv')]; c.status = c.status === 'active' ? 'revoked' : 'active'; M.save(); dash(); }; });
    M.$('#imp').onclick = function () {
      var o = M.$('#iout'), cc = M.$('#ic').value;
      try {
        var arr = JSON.parse(M.$('#ij').value); if (!Array.isArray(arr)) throw new Error('Expected a list');
        var good = [], pre = cc + '-x' + Date.now().toString(36);
        arr.forEach(function (r, i) {
          if (Array.isArray(r)) r = { id: r[0], q: r[1], o: r[2], a: r[3], e: r[4], t: r[5], d: r[6], free: r[7] };
          if (!r || !r.q || !Array.isArray(r.o) || r.o.length < 2 || !(r.a >= 0 && r.a < r.o.length)) throw new Error('Item ' + (i + 1) + ' is not valid');
          good.push({ id: r.id || pre + i, q: String(r.q), o: r.o.map(String), a: +r.a, e: String(r.e || ''), t: String(r.t || 'General'), d: r.d || 'medium', free: !!r.free });
        });
        S.customQ[cc] = (S.customQ[cc] || []).concat(good); M.save();
        o.className = 'text-body-md text-success'; o.textContent = 'Added ' + good.length + ' questions to ' + cc;
      } catch (e) { o.className = 'text-body-md text-error'; o.textContent = e.message; }
    };
  }
  gate();
})();
