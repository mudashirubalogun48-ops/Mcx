(function () {
  var M = window.MCX, S = M.state, CF = M.cfg;
  function wa(text) { return 'https://wa.me/' + (CF.WHATSAPP_NUMBER || '') + '?text=' + encodeURIComponent(text); }
  var full = S.unlocked.all;
  var plans = [
    { n: 'Single course', p: '₦500', d: 'Whole question bank for one course', msg: 'Hello, I want to buy a single course access code on MCX. Course: ' },
    { n: 'Semester pass', p: '₦1,000', d: 'Every course, every question, all semester', msg: 'Hello, I want to buy the MCX Semester pass access code.', hot: true },
    { n: 'Class code', p: 'Class rate', d: 'Cheaper per student for a whole class. Class rep earns a share.', msg: 'Hello, I want to get an MCX class code for my class.' }
  ];
  var card = plans.map(function (x, i) {
    return '<article class="rounded-card p-4 flex flex-col gap-2 border ' + (x.hot ? 'border-gold bg-gold/10' : 'border-border bg-surface') + '"><div class="flex items-center justify-between"><h3 class="font-title text-title-md text-on-surface">' + x.n + '</h3><span class="font-headline text-headline-md ' + (x.hot ? 'text-gold' : 'text-primary-soft') + '">' + x.p + '</span></div>' +
      '<p class="text-body-md text-muted">' + x.d + '</p><a data-pay="' + i + '" href="#" class="min-h-[44px] rounded-full ' + (x.hot ? 'bg-gold text-background' : 'bg-primary text-on-primary') + ' font-label text-label-lg inline-flex items-center justify-center gap-2">' + M.ic('chat', 'text-[18px]', true) + 'Pay on WhatsApp</a></article>';
  }).join('');

  var main = M.page({
    title: 'Premium', back: 'home.html',
    main: '<section class="rounded-card bg-gradient-to-br from-primary to-primary-gradient-end p-5 flex flex-col gap-2"><span class="self-start px-2.5 py-1 rounded-full bg-background/40 text-label-sm text-on-primary inline-flex items-center gap-1">' + M.ic('workspace_premium', 'text-[15px]', true) + (full ? 'Premium active' : 'Free plan') + '</span>' +
      '<h2 class="font-headline text-headline-md text-on-primary">' + (full ? 'Everything is unlocked' : 'Unlock every question') + '</h2><p class="text-body-md text-on-primary">' + (full ? 'You can practise the full bank for all courses.' : 'You get 10 free questions per course. Unlock the full bank and a bigger daily AI limit.') + '</p></section>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h3 class="font-title text-title-md text-on-surface">Have an access code?</h3>' +
      '<input id="code" autocapitalize="characters" autocomplete="off" placeholder="MCX-XXX-XXXX" class="w-full min-h-[48px] px-4 rounded-md bg-surface-raised border border-border text-on-surface text-body-md uppercase tracking-wider">' +
      '<button type="button" id="redeem" class="min-h-[48px] rounded-full bg-primary text-on-primary font-label text-label-lg">Unlock</button><p id="msg" class="text-label-sm text-muted" hidden></p></section>' +
      '<h3 class="font-title text-title-md text-on-surface pt-1">How to get a code</h3>' +
      '<ol class="text-body-md text-muted list-decimal pl-5 flex flex-col gap-1"><li>Pick a plan and tap Pay on WhatsApp.</li><li>Transfer to the account we send you and share your receipt.</li><li>We reply with your code. Type it above.</li></ol>' + card +
      '<p class="text-label-sm text-muted text-center">One personal code works on up to 3 of your devices.</p>'
  });
  M.$$('[data-pay]', main).forEach(function (a) {
    a.onclick = function (e) {
      e.preventDefault();
      var p = plans[+a.getAttribute('data-pay')];
      if (!/^\d{10,15}$/.test(CF.WHATSAPP_NUMBER || '')) { M.toast('WhatsApp number not set yet in config.js', 'error'); return; }
      window.open(wa(p.msg + (p.n === 'Single course' ? '' : '') + '\nUsername: ' + ((S.user || {}).username || '')), '_blank');
    };
  });
  M.$('#redeem', main).onclick = async function () {
    var m = M.$('#msg', main); m.hidden = false; m.className = 'text-label-sm text-muted'; m.textContent = 'Checking...';
    var r = await M.redeem(M.$('#code', main).value);
    m.hidden = false; m.textContent = r.msg; m.className = 'text-label-sm ' + (r.ok ? 'text-success' : 'text-error');
    if (r.ok) { M.toast(r.msg); setTimeout(function () { location.reload(); }, 900); }
  };
})();
