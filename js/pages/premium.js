(function () {
  var M = window.MCX, S = M.state, CF = M.cfg;
  function wa(text) { return 'https://wa.me/' + (CF.WHATSAPP_NUMBER || '') + '?text=' + encodeURIComponent(text); }
  var full = S.unlocked.all;
  var courses = M.COURSES.filter(function (c) { return M.total(c.code) > 0; }); if (!courses.length) courses = M.COURSES;
  var sel = { plan: 'semester', course: (courses[0] || {}).code || '' };
  var plans = {
    single: { n: 'Single course', p: '₦500', per: 'one course', pts: ['Full question bank for 1 course', 'Notes (PDF) for that course', 'More daily AI help', 'Works on 3 devices'] },
    semester: { n: 'Semester pass', p: '₦1,000', per: 'all courses', pts: ['Every course, every question', 'All notes (PDF)', 'More daily AI help', 'Works on 3 devices', 'Best value: save up to 80%'], hot: true }
  };
  function plansHtml() {
    return Object.keys(plans).map(function (k) {
      var x = plans[k], on = sel.plan === k;
      return '<button type="button" data-plan="' + k + '" aria-pressed="' + on + '" class="w-full text-left rounded-card p-4 flex flex-col gap-3 border-2 ' + (on ? (x.hot ? 'border-gold bg-gold/10' : 'border-primary bg-primary/10') : 'border-border bg-surface') + '">' +
        '<div class="flex items-start justify-between gap-3"><div class="flex items-center gap-3"><span class="w-6 h-6 rounded-full border-2 flex items-center justify-center ' + (on ? (x.hot ? 'border-gold' : 'border-primary') : 'border-border') + '">' + (on ? '<span class="w-3 h-3 rounded-full ' + (x.hot ? 'bg-gold' : 'bg-primary') + '"></span>' : '') + '</span><div><h3 class="font-title text-title-md text-on-surface">' + x.n + '</h3>' + (x.hot ? '<span class="px-2 py-0.5 rounded-full bg-gold text-on-accent text-label-sm">Best value</span>' : '') + '</div></div>' +
        '<div class="text-right"><p class="font-headline text-headline-md ' + (x.hot ? 'text-gold' : 'text-primary-soft') + '">' + x.p + '</p><p class="text-label-sm text-muted">' + x.per + '</p></div></div>' +
        '<ul class="flex flex-col gap-1.5">' + x.pts.map(function (t) { return '<li class="flex items-center gap-2 text-body-md text-muted">' + M.ic('check_circle', 'text-[18px] text-success', true) + t + '</li>'; }).join('') + '</ul>' +
        (k === 'single' && on ? '<label class="flex flex-col gap-1.5 pt-1"><span class="font-label text-label-lg text-on-surface">Which course?</span><select id="pc" class="min-h-[48px] w-full px-4 rounded-md bg-surface-raised border border-border text-on-surface text-body-md">' + courses.map(function (c) { return '<option value="' + c.code + '"' + (c.code === sel.course ? ' selected' : '') + '>' + c.code + ' · ' + M.esc(c.title) + '</option>'; }).join('') + '</select></label>' : '') + '</button>';
    }).join('');
  }

  var main = M.page({
    title: 'Premium', back: 'home.html',
    main: '<section class="rounded-card bg-gradient-to-br from-primary to-primary-gradient-end p-5 flex flex-col gap-2"><span class="self-start px-2.5 py-1 rounded-full bg-background/40 text-label-sm text-on-primary inline-flex items-center gap-1">' + M.ic('workspace_premium', 'text-[15px]', true) + (full ? 'Premium active' : 'Free plan') + '</span>' +
      '<h2 class="font-headline text-headline-md text-on-primary">' + (full ? '🎉 Congratulations! You are unlocked' : 'Choose a plan') + '</h2><p class="text-body-md text-on-primary">' + (full ? 'Premium is active. You can practise the full question bank and read the notes for all your courses.' : 'You get 10 free questions per course. Unlock the full bank to practise for real.') + '</p></section>' +
      (full ? '' : '<section id="plans" class="flex flex-col gap-3">' + plansHtml() + '</section>' +
      '<button type="button" id="buy" class="min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg inline-flex items-center justify-center gap-2">' + M.ic('account_balance', 'text-[20px]', true) + '<span id="buytxt"></span></button>' +
      '<ol class="text-body-md text-muted list-decimal pl-5 flex flex-col gap-1"><li>Choose a plan and tap the button to see the account details.</li><li>Make the transfer, then send your receipt on WhatsApp.</li><li>We reply with your access code. Type it in the box below.</li></ol>') +
      (full ? '<a href="courses.html" class="min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg inline-flex items-center justify-center">Start practising</a>' : (
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h3 class="font-title text-title-md text-on-surface">Have an access code?</h3>' +
      '<input id="code" autocapitalize="characters" autocomplete="off" placeholder="MCX-XXX-XXXX" class="w-full min-h-[48px] px-4 rounded-md bg-surface-raised border border-border text-on-surface text-body-md uppercase tracking-wider">' +
      '<button type="button" id="redeem" class="min-h-[48px] rounded-full bg-primary text-on-primary font-label text-label-lg">Unlock</button><p id="msg" class="text-label-sm text-muted" hidden></p></section>' +
      '<p class="text-label-sm text-muted text-center">One code works on up to 3 of your devices.</p>'))
  });
  function paint() {
    var box = M.$('#plans', main); if (!box) return;
    box.innerHTML = plansHtml();
    M.$$('[data-plan]', box).forEach(function (b) { b.onclick = function (e) { if (e.target.id === 'pc' || e.target.closest('#pc')) return; sel.plan = b.getAttribute('data-plan'); paint(); }; });
    var pc = M.$('#pc', box); if (pc) pc.onchange = function () { sel.course = pc.value; paint(); };
    M.$('#buytxt', main).textContent = 'Continue: ' + plans[sel.plan].n + ' · ' + plans[sel.plan].p;
  }
  paint();
  var buy = M.$('#buy', main);
  function copy(t) { try { if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(t); } catch (e) {} var i = document.createElement('input'); i.value = t; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); } catch (e) {} i.remove(); return Promise.resolve(); }
  function checkout() {
    var B = CF.BANK || {}, p = plans[sel.plan], c = M.course(sel.course), user = (S.user || {}).username || '';
    if (!B.number) { M.toast('Payment details are not set yet. Please message us on WhatsApp.', 'error'); return; }
    var ref = 'MCX-' + user.replace(/[^a-z0-9]/gi, '').slice(0, 8).toUpperCase();
    var what = p.n + (sel.plan === 'single' ? ' · ' + c.code : '');
    var line = function (l, v, id) { return '<div class="flex items-center justify-between gap-3 py-3"><div class="min-w-0"><p class="text-label-sm text-muted">' + l + '</p><p class="font-label text-label-lg text-on-surface break-words">' + M.esc(v) + '</p></div>' + (id ? '<button type="button" data-copy="' + M.esc(v) + '" class="shrink-0 min-h-[40px] px-3 rounded-full bg-primary/15 text-primary-soft font-label text-label-sm">Copy</button>' : '') + '</div>'; };
    M.sheet({ title: 'Complete payment', onMount: function (w, api) {
      var body = M.$('[data-body]', w);
      body.innerHTML = '<style>@keyframes mcxspin{to{transform:rotate(360deg)}}</style><div class="flex flex-col items-center gap-4 py-10"><span style="width:44px;height:44px;border-radius:50%;border:4px solid rgba(124,77,255,.25);border-top-color:#7C4DFF;animation:mcxspin .8s linear infinite"></span><p class="font-label text-label-lg text-on-surface">Preparing your payment...</p><p class="text-label-sm text-muted">' + M.esc(what) + ' · ' + p.p + '</p></div>';
      setTimeout(function () {
        body.innerHTML = '<div class="rounded-md bg-surface border border-border p-4 flex flex-col items-center gap-1"><p class="text-label-sm text-muted">Amount to pay</p><p class="font-headline text-headline-lg text-gold">' + p.p + '</p><p class="text-label-sm text-muted">' + M.esc(what) + '</p></div>' +
          '<div class="rounded-md bg-surface border border-border px-4 divide-y divide-border">' + line('Bank', B.name || '') + line('Account number', B.number, 1) + line('Account name', B.holder || '') + line('Narration (type this)', ref, 1) + '</div>' +
          '<p class="text-label-sm text-muted">Transfer the exact amount from your bank app, then tap the button below.</p>' +
          '<button type="button" id="paid" class="min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg">I have sent the money</button>';
        M.$$('[data-copy]', body).forEach(function (b) { b.onclick = function () { copy(b.getAttribute('data-copy')).then(function () { b.textContent = 'Copied'; setTimeout(function () { b.textContent = 'Copy'; }, 1500); }); }; });
        M.$('#paid', body).onclick = function () {
          body.innerHTML = '<div class="flex flex-col items-center text-center gap-3 py-4"><span class="w-14 h-14 rounded-full bg-success/15 text-success flex items-center justify-center">' + M.ic('check_circle', 'text-[36px]', true) + '</span><h3 class="font-headline text-title-lg text-on-surface">Almost done</h3><p class="text-body-md text-muted">Send your payment receipt on WhatsApp. We will check it and reply with your access code.</p></div>' +
            '<a id="sendr" target="_blank" rel="noopener" href="' + wa('Hello MCX, I have made payment.\nPlan: ' + p.n + ' (' + p.p + ')' + (sel.plan === 'single' ? '\nCourse: ' + c.code + ' ' + c.title : '') + '\nUsername: ' + user + '\nReference: ' + ref + '\n\n(I am attaching my receipt)') + '" class="min-h-[52px] rounded-full bg-success text-on-accent font-label text-label-lg inline-flex items-center justify-center gap-2">' + M.ic('chat', 'text-[20px]', true) + 'Send receipt on WhatsApp</a>' +
            '<p class="text-label-sm text-muted text-center">When you get your code, type it in the "Have an access code?" box on this page.</p><button type="button" id="done" class="min-h-[48px] rounded-full bg-surface border border-border text-on-surface font-label text-label-lg">Close</button>';
          M.$('#done', body).onclick = api.close;
        };
      }, 2600);
    } });
  }
  if (buy) buy.onclick = checkout;
  if (M.$('#redeem', main)) M.$('#redeem', main).onclick = async function () {
    var m = M.$('#msg', main); m.hidden = false; m.className = 'text-label-sm text-muted'; m.textContent = 'Checking...';
    var r = await M.redeem(M.$('#code', main).value);
    m.hidden = false; m.textContent = r.msg; m.className = 'text-label-sm ' + (r.ok ? 'text-success' : 'text-error');
    if (r.ok) { M.toast(r.msg); setTimeout(function () { location.reload(); }, 900); }
  };
})();
