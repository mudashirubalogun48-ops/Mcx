(function () {
  var M = window.MCX, sb = M.sb;
  var inp = 'w-full min-h-[44px] px-3 rounded-md bg-surface-raised border border-border text-on-surface text-body-md';
  var btn = 'min-h-[44px] px-5 rounded-full bg-primary text-on-primary font-label text-label-lg';
  function shell(inner) { document.getElementById('app').innerHTML = '<div class="max-w-[960px] mx-auto min-h-screen bg-background p-5 flex flex-col gap-5">' + inner + '</div>'; }
  function msg(t) { return shell('<div class="max-w-[360px] mx-auto w-full mt-24 bg-surface border border-border rounded-card p-6 flex flex-col gap-4"><h1 class="font-headline text-headline-md text-on-surface">MCX Admin</h1><p class="text-body-md text-muted">' + t + '</p><a href="login.html" class="' + btn + ' inline-flex items-center justify-center">Log in</a></div>'); }
  function code(prefix) { var a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = ''; for (var i = 0; i < 6; i++) s += a[M.rand(a.length)]; return 'MCX-' + prefix + '-' + s; }
  async function dash() {
    var R = await Promise.all([sb.from('questions').select('id', { count: 'exact', head: true }), sb.from('attempts').select('id', { count: 'exact', head: true }), sb.from('profiles').select('id', { count: 'exact', head: true }), sb.from('access_codes').select('*').order('created_at', { ascending: false }), sb.from('code_uses').select('code,user_id,device_id'), sb.from('courses').select('code,title').order('code'), sb.from('notes').select('*').order('created_at', { ascending: false })]);
    var codes = R[3].data || [], uses = R[4].data || [], courses = R[5].data || [], notes = R[6].data || [];
    var st = function (l, v) { return '<div class="bg-surface border border-border rounded-card p-4"><div class="text-label-sm text-muted">' + l + '</div><div class="font-headline text-headline-md text-on-surface tabular-nums">' + v + '</div></div>'; };
    var opts = courses.map(function (c) { return '<option value="' + c.code + '">' + c.code + '</option>'; }).join('');
    var rows = codes.map(function (c) {
      var u = uses.filter(function (x) { return x.code === c.code; }), n = c.type === 'class' ? new Set(u.map(function (x) { return x.user_id; })).size + '/' + c.seats : new Set(u.map(function (x) { return x.device_id; })).size + '/' + c.max_devices;
      return '<tr class="border-t border-border"><td class="py-2 font-mono text-on-surface">' + c.code + '</td><td class="text-muted">' + c.type + '</td><td class="text-muted">' + c.scope + '</td><td class="text-muted tabular-nums">' + n + '</td><td class="' + (c.status === 'active' ? 'text-success' : 'text-error') + '">' + c.status + '</td><td class="text-right"><button data-rv="' + c.code + '|' + c.status + '" class="text-label-sm text-primary-soft underline">' + (c.status === 'active' ? 'Revoke' : 'Restore') + '</button></td></tr>';
    }).join('');
    shell('<header class="flex items-center justify-between"><h1 class="font-headline text-headline-md text-on-surface">MCX Admin</h1><a href="home.html" class="text-label-sm text-primary-soft underline">Back to app</a></header>' +
      '<div class="grid grid-cols-3 gap-3">' + st('Questions', R[0].count || 0) + st('Students', R[2].count || 0) + st('Attempts', R[1].count || 0) + '</div>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Generate access code</h2><div class="grid grid-cols-2 gap-3 sm:grid-cols-4">' +
      '<select id="gt" class="' + inp + '"><option value="personal">Personal</option><option value="class">Class</option></select><select id="gs" class="' + inp + '"><option value="all">All courses</option>' + opts + '</select><input id="gn" type="number" min="1" value="1" class="' + inp + '" placeholder="Seats (class)"><button id="gen" class="' + btn + '">Generate</button></div><p id="gout" class="text-body-md text-success font-mono"></p></section>' +
      '<section class="bg-surface border border-border rounded-card p-4 overflow-x-auto"><h2 class="font-title text-title-md text-on-surface pb-2">Codes</h2><table class="w-full text-body-md"><thead class="text-label-sm text-muted text-left"><tr><th>Code</th><th>Type</th><th>Scope</th><th>Used</th><th>Status</th><th></th></tr></thead><tbody>' + (rows || '<tr><td class="py-3 text-muted" colspan="6">No codes yet.</td></tr>') + '</tbody></table></section>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Upload notes (PDF)</h2><div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><select id="nc" class="' + inp + '">' + opts + '</select><input id="nt" class="' + inp + '" placeholder="Title, e.g. Carbohydrates"></div>' +
      '<label class="flex items-center gap-2 text-body-md text-on-surface"><input id="nf" type="checkbox"> Free for everyone</label><input id="np" type="file" accept="application/pdf,.pdf,*/*" class="text-label-sm text-muted"><button id="nup" class="' + btn + '">Upload PDF</button><p id="nout" class="text-body-md"></p>' +
      (notes.length ? '<table class="w-full text-body-md"><tbody>' + notes.map(function (n) { return '<tr class="border-t border-border"><td class="py-2 text-on-surface">' + M.esc(n.title) + '</td><td class="text-muted">' + n.course + '</td><td class="text-muted">' + (n.free ? 'Free' : 'Paid') + '</td><td class="text-right"><button data-dn="' + n.id + '|' + n.path + '" class="text-label-sm text-error underline">Delete</button></td></tr>'; }).join('') + '</tbody></table>' : '') + '</section>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Reset a student password</h2><p class="text-label-sm text-muted">Student messages you on WhatsApp. Type their username and a temporary password, then send it to them. They can change it in Profile.</p><div class="grid grid-cols-1 gap-3 sm:grid-cols-2"><input id="ru" class="' + inp + '" autocapitalize="none" placeholder="Student username"><input id="rp" class="' + inp + '" placeholder="Temporary password (6+)"></div><button id="rs" class="' + btn + '">Reset password</button><p id="rout" class="text-body-md"></p></section>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Exam key points</h2><select id="kc" class="' + inp + '">' + opts + '</select>' +
      '<textarea id="kb" rows="10" class="' + inp + ' font-mono" placeholder="## Topic&#10;- Point one&#10;- **Important** point"></textarea><p class="text-label-sm text-muted">Use ## for a heading, - for a bullet, **bold** for emphasis.</p><button id="ks" class="' + btn + '">Save key points</button><p id="kout" class="text-body-md"></p></section>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h2 class="font-title text-title-md text-on-surface">Bulk add questions (JSON)</h2><select id="ic" class="' + inp + '">' + opts + '</select>' +
      '<textarea id="ij" rows="8" class="' + inp + ' font-mono" placeholder=\'[{"q":"Question?","o":["A","B","C","D"],"a":1,"e":"Why","t":"Topic","d":"Medium","free":false}]\'></textarea><div class="flex items-center gap-3"><input id="if" type="file" accept=".json,application/json,text/plain,*/*" class="text-label-sm text-muted"><button id="imp" class="' + btn + '">Import</button></div><p id="iout" class="text-body-md"></p></section>');
    M.$('#gen').onclick = async function () {
      var t = M.$('#gt').value, sc = M.$('#gs').value, n = Math.max(1, +M.$('#gn').value || 1), c = code(t === 'class' ? 'CLS' : sc === 'all' ? 'SEM' : 'CRS');
      var r = await sb.from('access_codes').insert({ code: c, type: t, scope: sc, plan: sc === 'all' ? 'Semester pass' : 'Single course', max_devices: 3, seats: t === 'class' ? n : 1 });
      if (r.error) return alert(r.error.message); await dash(); M.$('#gout').textContent = 'New code: ' + c;
    };
    M.$$('[data-rv]').forEach(function (b) { b.onclick = async function () { var p = b.getAttribute('data-rv').split('|'); await sb.from('access_codes').update({ status: p[1] === 'active' ? 'revoked' : 'active' }).eq('code', p[0]); dash(); }; });
    M.$('#np').onchange = function () {
      var f = this.files[0], o = M.$('#nout'); if (!f) return;
      var t = M.$('#nt'); if (!t.value.trim()) t.value = f.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ');
      o.className = 'text-body-md text-muted'; o.textContent = 'Selected: ' + f.name + ' (' + (f.size >= 1048576 ? (f.size / 1048576).toFixed(1) + ' MB' : Math.round(f.size / 1024) + ' KB') + '). Now tap Upload PDF.';
    };
    M.$('#rs').onclick = async function () {
      var o = M.$('#rout'), u = M.$('#ru').value.trim(), p = M.$('#rp').value; o.className = 'text-body-md text-muted'; o.textContent = 'Working...';
      var r = await sb.functions.invoke('admin-reset-password', { body: { username: u, password: p } });
      var msg = r.error ? (r.data && r.data.error) || r.error.message : (r.data && r.data.error);
      if (r.error && r.error.context && r.error.context.json) { try { msg = (await r.error.context.json()).error || msg; } catch (e) {} }
      if (msg) { o.className = 'text-body-md text-error'; o.textContent = msg; return; }
      o.className = 'text-body-md text-success'; o.textContent = 'Done. Send ' + u + ' this temporary password on WhatsApp: ' + p;
    };
    async function loadKey() { var r = await sb.from('course_keys').select('body').eq('course', M.$('#kc').value).maybeSingle(); M.$('#kb').value = (r.data && r.data.body) || ''; }
    M.$('#kc').onchange = loadKey; loadKey();
    M.$('#ks').onclick = async function () {
      var o = M.$('#kout'), r = await sb.from('course_keys').upsert({ course: M.$('#kc').value, body: M.$('#kb').value, updated_at: new Date().toISOString() });
      o.className = 'text-body-md ' + (r.error ? 'text-error' : 'text-success'); o.textContent = r.error ? r.error.message : 'Saved'; if (!r.error && window.MCX_KEYS) delete window.MCX_KEYS[M.$('#kc').value];
    };
    M.$('#nup').onclick = async function () { try { await doUp(); } catch (e) { alert('Upload error: ' + (e && e.message || e)); } };
    async function doUp() {
      var o = M.$('#nout'), f = M.$('#np').files[0], t = M.$('#nt').value.trim(), c = M.$('#nc').value;
      if (!f || !t) { o.className = 'text-body-md text-error'; o.textContent = !f ? 'Tap the file box above and choose your PDF first.' : 'Type a title for the note.'; alert(o.textContent); return; }
      o.className = 'text-body-md text-muted'; o.textContent = 'Uploading ' + Math.round(f.size / 1024) + ' KB...';
      var path = c + '/' + Date.now().toString(36) + '-' + t.replace(/[^\w-]+/g, '_').slice(0, 40) + '.pdf';
      var up = await sb.storage.from('notes').upload(path, f, { contentType: 'application/pdf' });
      if (up.error) { o.className = 'text-body-md text-error'; o.textContent = 'Upload failed: ' + up.error.message; alert(o.textContent); return; }
      var ins = await sb.from('notes').insert({ course: c, title: t, path: path, size_kb: Math.round(f.size / 1024), free: M.$('#nf').checked });
      if (ins.error) { o.className = 'text-body-md text-error'; o.textContent = ins.error.message; alert('Saved file but not the list: ' + ins.error.message); return; }
      await dash(); M.$('#nout').className = 'text-body-md text-success'; M.$('#nout').textContent = 'Uploaded: ' + t; alert('Uploaded: ' + t);
    };
    M.$$('[data-dn]').forEach(function (b) { b.onclick = async function () { var p = b.getAttribute('data-dn').split('|'); if (!confirm('Delete this note?')) return; await sb.storage.from('notes').remove([p[1]]); await sb.from('notes').delete().eq('id', p[0]); dash(); }; });
    M.$('#if').onchange = function (e) { var f = e.target.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { M.$('#ij').value = rd.result; }; rd.readAsText(f); };
    M.$('#imp').onclick = async function () {
      var o = M.$('#iout'), cc = M.$('#ic').value;
      try {
        var arr = JSON.parse(M.$('#ij').value); if (!Array.isArray(arr)) throw new Error('Expected a list');
        var good = arr.map(function (r, i) {
          if (Array.isArray(r)) r = { q: r[1], o: r[2], a: r[3], e: r[4], t: r[5], d: r[6], free: r[7] };
          if (!r || !r.q || !Array.isArray(r.o) || r.o.length !== 4 || !(r.a >= 0 && r.a < 4)) throw new Error('Item ' + (i + 1) + ' is not valid (needs q, 4 options in o, and a = 0 to 3)');
          return { course: cc, topic: String(r.t || 'General'), q: String(r.q), o: r.o.map(String), a: +r.a, e: String(r.e || ''), d: String(r.d || 'Medium'), free: !!r.free, img: r.img ? String(r.img) : null };
        });
        o.className = 'text-body-md text-muted'; o.textContent = 'Importing...';
        for (var i = 0; i < good.length; i += 100) { var r2 = await sb.from('questions').insert(good.slice(i, i + 100)); if (r2.error) throw r2.error; }
        M.dropQCache(); o.className = 'text-body-md text-success'; o.textContent = 'Added ' + good.length + ' questions to ' + cc;
      } catch (e) { o.className = 'text-body-md text-error'; o.textContent = e.message; }
    };
  }
  M.ready.then(function () {
    if (!M.state.session) return msg('Log in with your admin account to continue.');
    if (!M.state.user || M.state.user.role !== 'admin') return msg('This account is not an admin.');
    dash();
  });
})();
