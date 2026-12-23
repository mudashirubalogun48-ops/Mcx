(function () {
  var M = window.MCX, step = 1, data = { username: '', password: '', level: '200', sem: '1st', courses: [] }, LIST = M.COURSES.slice();
  var inputCls = 'min-h-[48px] w-full px-4 rounded-md bg-surface-raised border border-border text-body-md text-on-surface placeholder:text-muted focus:border-primary focus-visible:ring-2 focus-visible:ring-primary outline-none';

  function shell(inner) {
    document.getElementById('app').innerHTML =
      '<div class="max-w-[390px] mx-auto min-h-screen bg-gradient-to-b from-surface via-background to-background flex flex-col justify-between px-page-margin py-gutter-lg">' +
      '<header class="flex flex-col items-center text-center gap-gutter-sm pt-2"><img src="assets/logo-96.png" width="96" height="96" alt="mcx logo" class="rounded-[28px] shadow-[0_12px_32px_-4px_rgba(124,77,255,0.5)]">' +
      '<h1 class="font-headline text-headline-lg text-on-background">Learn. Compete. Pass.</h1><p class="text-body-md text-muted">Practise like it\'s the real exam.</p>' +
      '<div class="flex gap-1.5 pt-2">' + [1, 2, 3].map(function (i) { return '<span class="h-1.5 rounded-full ' + (i === step ? 'w-6 bg-primary' : 'w-1.5 bg-border') + '"></span>'; }).join('') + '</div></header>' +
      '<section class="bg-surface border border-border rounded-card p-5 flex flex-col gap-4">' + inner + '</section>' +
      '<footer class="flex flex-col gap-3 pt-4"><p id="err" class="text-label-sm text-error text-center min-h-[16px]"></p>' +
      '<div class="flex gap-3">' + (step > 1 ? '<button type="button" id="back" class="min-h-[52px] px-6 rounded-full bg-surface border border-border text-on-surface font-label text-label-lg">Back</button>' : '') +
      '<button type="button" id="next" class="flex-1 min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg shadow-[0_8px_24px_-4px_rgba(124,77,255,0.45)]">' + (step === 3 ? 'Create account' : 'Continue') + '</button></div>' +
      '<p class="text-center text-body-md text-muted">Already registered? <a href="login.html" class="text-primary-soft underline">Log in</a></p></footer></div>';
  }
  function err(t) { document.getElementById('err').textContent = t; }
  function render() {
    if (step === 1) {
      shell('<div class="flex items-center justify-between"><h2 class="font-title text-title-md text-on-surface">Create account</h2><span class="px-2.5 py-1 rounded-full bg-surface-raised text-label-sm text-muted">Step 1 of 3</span></div>' +
        '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Username</span><input id="u" autocomplete="username" autocapitalize="none" maxlength="20" placeholder="e.g. ayoola_tech" class="' + inputCls + '" value="' + M.esc(data.username) + '"><span class="text-label-sm text-primary-soft">No email needed.</span></label>' +
        '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Password</span><div class="relative"><input id="p" type="password" autocomplete="new-password" placeholder="At least 6 characters" class="' + inputCls + ' pr-12" value="' + M.esc(data.password) + '">' +
        '<button type="button" id="eye" aria-label="Show password" class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 text-muted flex items-center justify-center">' + M.ic('visibility', 'text-[20px]') + '</button></div></label>');
      document.getElementById('eye').onclick = function () { var p = document.getElementById('p'); p.type = p.type === 'password' ? 'text' : 'password'; };
    } else if (step === 2) {
      var lv = ['100', '200', '300', '400', '500'].map(function (l) { return '<option value="' + l + '"' + (l === data.level ? ' selected' : '') + '>' + l + ' Level</option>'; }).join('');
      shell('<div class="flex items-center justify-between"><h2 class="font-title text-title-md text-on-surface">Your school</h2><span class="px-2.5 py-1 rounded-full bg-surface-raised text-label-sm text-muted">Step 2 of 3</span></div>' +
        '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">School</span><select class="' + inputCls + '" disabled><option>' + M.esc(M.cfg.SCHOOL) + '</option></select></label>' +
        '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Department</span><select class="' + inputCls + '" disabled><option>Biochemistry</option></select><span class="text-label-sm text-muted">More departments are added soon.</span></label>' +
        '<div class="grid grid-cols-2 gap-3"><label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Level</span><select id="lv" class="' + inputCls + '">' + lv + '</select></label>' +
        '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Semester</span><select id="sm" class="' + inputCls + '"><option value="1st"' + (data.sem === '1st' ? ' selected' : '') + '>1st</option><option value="2nd"' + (data.sem === '2nd' ? ' selected' : '') + '>2nd</option></select></label></div>');
    } else {
      shell('<div class="flex items-center justify-between"><h2 class="font-title text-title-md text-on-surface">Your courses</h2><span class="px-2.5 py-1 rounded-full bg-surface-raised text-label-sm text-muted">Step 3 of 3</span></div>' +
        '<p class="text-body-md text-muted">' + LIST.length + ' courses · ' + LIST.reduce(function (n, c) { return n + (c.units || 0); }, 0) + ' units. Untick any you do not offer.</p><div class="flex flex-col gap-2">' +
        LIST.map(function (c) {
          var on = data.courses.indexOf(c.code) >= 0;
          return '<button type="button" data-c="' + c.code + '" aria-pressed="' + on + '" class="min-h-[52px] px-4 rounded-md border flex items-center gap-3 text-left ' + (on ? 'bg-primary/15 border-primary' : 'bg-surface-raised border-border') + '">' +
            M.ic(on ? 'check_box' : 'check_box_outline_blank', 'text-[22px] ' + (on ? 'text-primary-soft' : 'text-muted'), on) + '<span class="flex flex-col"><span class="font-title text-title-md text-on-surface">' + c.code + '</span><span class="text-label-sm text-muted">' + M.esc(c.title) + '</span></span><span class="ml-auto shrink-0 px-2 py-1 rounded-full bg-surface text-label-sm text-muted tabular-nums">' + c.units + (c.units === 1 ? ' unit' : ' units') + '</span></button>';
        }).join('') + '</div>');
      M.$$('[data-c]').forEach(function (b) {
        b.onclick = function () { var c = b.getAttribute('data-c'), i = data.courses.indexOf(c); if (i >= 0) data.courses.splice(i, 1); else data.courses.push(c); render(); };
      });
    }
    var back = document.getElementById('back'); if (back) back.onclick = function () { collect(); step--; render(); };
    document.getElementById('next').onclick = next;
  }
  function collect() {
    if (step === 1) { data.username = M.normUser(document.getElementById('u').value); data.password = document.getElementById('p').value; }
    if (step === 2) { data.level = document.getElementById('lv').value; data.sem = document.getElementById('sm').value; }
  }
  async function next() {
    collect();
    if (step === 1) {
      if (!/^[A-Za-z0-9_.-]{3,20}$/.test(data.username)) return err(data.username.length < 3 ? 'Username is too short. Use at least 3 characters.' : data.username.length > 20 ? 'Username is too long. Use 20 characters or fewer.' : 'Remove symbols like @ # $ or emoji. Letters, numbers, dot, dash and underscore only.');
      if (data.password.length < 6) return err('Password must be at least 6 characters.');
      if (!(await M.usernameFree(data.username))) return err('That username is taken. Try another.');
    }
    if (step === 3) {
      if (!data.courses.length) return err('Pick at least one course.');
      var nb = document.getElementById('next'); nb.disabled = true; nb.textContent = 'Creating...';
      var r = await M.signup({ username: data.username, school: M.cfg.SCHOOL, dept: 'Biochemistry', level: data.level, sem: data.sem, courses: data.courses }, data.password);
      if (!r.ok) { nb.disabled = false; nb.textContent = 'Create account'; return err(r.msg); }
      return M.go('home.html');
    }
    step++; render();
  }
  var go = function () { if (!data.courses.length) data.courses = LIST.map(function (c) { return c.code; }); render(); };
  Promise.resolve(M.sb.from('courses').select('code,title,units').order('code')).then(function (r) { if (r && r.data && r.data.length) LIST = r.data; go(); }, go);
})();