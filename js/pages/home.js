(function () {
  var M = window.MCX, S = M.state, u = S.user || {};
  var all = []; Object.keys(S.attempts).forEach(function (c) { S.attempts[c].forEach(function (a) { all.push(a); }); });
  var done = Object.keys(S.attempts).filter(function (c) { return S.attempts[c].length; }).length;
  var qdone = all.reduce(function (n, a) { return n + a.total; }, 0);
  var best = all.length ? Math.max.apply(null, all.map(function (a) { return a.pct; })) : null;
  var reg = S.registered.map(M.course), next = reg.filter(function (c) { return !(S.attempts[c.code] || []).length && M.total(c.code); })[0] || reg.filter(function (c) { return M.total(c.code); })[0] || reg[0] || M.COURSES[0];
  var first = (u.username || 'friend').split(/[_.\-]/)[0];

  var slide = function (cls, icon, iconCls, eyebrow, eCls, title, tCls, text, btn) {
    return '<article class="snap-center shrink-0 w-full p-5 rounded-card ' + cls + ' relative overflow-hidden flex flex-col justify-between gap-4 min-h-[144px]">' +
      M.ic(icon, 'text-[88px] ' + iconCls + ' opacity-10 absolute -right-2 -bottom-3 pointer-events-none select-none') +
      '<div class="flex flex-col gap-1 max-w-[240px]"><span class="text-label-sm ' + eCls + '">' + eyebrow + '</span><h2 class="font-headline text-headline-md ' + tCls + ' text-balance">' + title + '</h2>' + (text ? '<p class="text-label-sm text-muted">' + text + '</p>' : '') + '</div>' + (btn || '') + '</article>';
  };
  var plain = 'bg-surface border border-border';
  var slides =
    slide('bg-gradient-to-br from-primary to-primary-deep text-on-primary', 'bolt', 'text-on-primary', M.esc((u.school || M.cfg.SCHOOL || '') + ' · ' + (u.level || '200') + 'L'), 'text-on-primary opacity-90', 'Start here: Master your exams', 'text-on-primary', '',
      '<div><a href="courses.html" class="inline-flex items-center gap-1 min-h-[44px] px-5 rounded-full bg-surface text-on-surface font-label text-label-sm">Start practice' + M.ic('arrow_forward', 'text-[18px]') + '</a></div>') +
    slide(plain, 'menu_book', 'text-primary', 'Quick revision', 'text-primary', 'Study notes', 'text-on-surface', 'Concise PDFs for low-data reading.') +
    slide(plain, 'timer', 'text-coral', 'Real CBT timing', 'text-coral', 'Exam mode', 'text-on-surface', '50 questions in 20 minutes. Learn to manage your time.') +
    slide('bg-surface border border-gold/50', 'workspace_premium', 'text-gold', 'MCX Premium', 'text-gold', 'Unlock all questions', 'text-on-surface', 'Full past questions and AI explanations.')

  var stat = function (l, v, ic, c) { return '<article class="shrink-0 w-[156px] p-4 rounded-card bg-surface border border-border flex flex-col gap-1"><header class="flex items-center justify-between gap-2"><span class="text-label-sm text-muted">' + l + '</span>' + M.ic(ic, 'text-[20px] ' + c) + '</header><p class="font-headline text-headline-lg text-on-surface tabular-nums">' + v + '</p></article>'; };
  var tile = function (href, ic, bg, bd, t, d) {
    var col = bg.replace('bg-', 'text-').replace('text-on-accent', '');
    return '<a href="' + href + '" class="relative overflow-hidden h-full p-4 rounded-card bg-surface border border-border flex flex-col justify-between gap-3 hover:' + bd + '">' + M.ic(ic, 'text-[64px] ' + col + ' opacity-10 absolute -right-2 -bottom-2 pointer-events-none select-none') +
      '<header class="flex items-center justify-between"><span class="inline-flex items-center justify-center w-10 h-10 rounded-md ' + bg + ' ' + (bg === 'bg-primary' || bg === 'bg-indigo' ? 'text-on-primary' : 'text-on-accent') + '">' + M.ic(ic, 'text-[24px]') + '</span>' + M.ic('arrow_forward', 'text-[20px] text-muted') + '</header>' +
      '<div class="flex flex-col gap-1"><h3 class="font-headline text-title-md text-on-surface">' + t + '</h3><p class="text-label-sm text-muted">' + d + '</p></div></a>';
  };
  var wide = function (href, ic, bg, bd, t, d, soon) {
    var col = bg.replace('bg-', 'text-');
    return '<' + (soon ? 'div aria-disabled="true"' : 'a href="' + href + '"') + ' class="col-span-2 relative overflow-hidden p-4 rounded-card bg-surface border border-border flex items-center justify-between gap-3 ' + (soon ? 'opacity-80' : 'hover:' + bd) + '">' + M.ic(ic, 'text-[64px] opacity-10 absolute right-8 -bottom-3 pointer-events-none select-none ' + (soon ? 'text-muted' : col)) +
      '<div class="flex items-center gap-3"><span class="inline-flex items-center justify-center w-10 h-10 shrink-0 rounded-md ' + (soon ? 'bg-surface-raised text-muted' : bg + ' ' + (bg === 'bg-indigo' ? 'text-on-primary' : 'text-on-accent')) + '">' + M.ic(ic, 'text-[24px]') + '</span><div class="flex flex-col gap-1"><h3 class="font-headline text-title-md text-on-surface">' + t + '</h3><p class="text-label-sm text-muted">' + d + '</p></div></div>' +
      (soon ? '<span class="shrink-0 px-3 py-1 rounded-full bg-surface-raised border border-border text-label-sm text-muted">Coming soon</span>' : M.ic('arrow_forward', 'text-[20px] text-muted shrink-0')) + '</' + (soon ? 'div' : 'a') + '>';
  };

  var main = M.page({
    title: 'Welcome, ' + first, sub: 'Keep going. Practise a little every day.', active: 'home',
    right: M.bellBtn() + M.themeBtn(), mainClass: 'flex flex-col gap-6',
    main: '<section class="flex flex-col gap-3"><div id="track" class="flex gap-3 overflow-x-auto snap-x snap-mandatory no-scrollbar">' + slides + '</div>' +
      '<div id="dots" class="flex items-center justify-center gap-1">' + [0, 1, 2, 3].map(function (i) { return '<span class="h-1.5 rounded-full ' + (i ? 'w-1.5 bg-border' : 'w-5 bg-primary') + '"></span>'; }).join('') + '</div></section>' +
      '<section><div class="flex gap-3 overflow-x-auto no-scrollbar">' + stat('CBT attempts', all.length, 'history_edu', 'text-primary') + stat('Courses done', done, 'library_books', 'text-sky') + stat('Questions done', qdone, 'check_circle', 'text-gold') + stat('Best score', best == null ? '—' : best + '%', 'trending_up', 'text-success') + '</div></section>' +
      '<section class="flex flex-col gap-3"><h2 class="font-headline text-title-md text-on-background">Study tools</h2><div class="grid grid-cols-2 gap-3 items-stretch">' +
      tile('courses.html', 'quiz', 'bg-gold', 'border-gold', 'Practice', 'Practise CBT questions') + tile('courses.html?tab=notes', 'menu_book', 'bg-primary', 'border-primary', 'Study', 'Read short notes') +
      tile('helper.html', 'auto_awesome', 'bg-coral', 'border-coral', 'AI Helper', 'Ask anything') + tile('bookmarks.html', 'bookmark', 'bg-success', 'border-success', 'Bookmarks', 'Revisit saved questions') +
      wide('cgpa.html', 'calculate', 'bg-indigo', 'border-indigo', 'CGPA Calculator', 'Compute semester & cumulative GPA') + wide('timetable.html', 'calendar_month', 'bg-sky', 'border-sky', 'Timetable', "Check today's lectures & venues") +
      wide('', 'style', 'bg-surface-raised', '', 'Flashcards', 'Quick-fire memory decks', true) + '</div></section>' +
      '<section><article class="p-4 rounded-card bg-surface border border-border flex items-center justify-between gap-3"><div class="flex flex-col gap-1 min-w-0"><div class="flex items-center gap-2"><span class="px-2 py-1 rounded-full bg-gold text-on-accent text-label-sm">Up next</span><span class="text-label-sm text-muted">' + next.units + ' unit' + (next.units === 1 ? '' : 's') + '</span></div>' +
      '<h3 class="font-headline text-title-md text-on-surface truncate">' + next.code + ' — ' + M.esc(next.title) + '</h3></div><a href="cbt-setup.html?course=' + next.code + '" class="shrink-0 min-h-[44px] px-4 rounded-full bg-primary text-on-primary font-label text-label-sm inline-flex items-center">Practise</a></article></section>'
  });
  var tr = M.$('#track', main), dots = M.$$('#dots span', main);
  tr.addEventListener('scroll', function () { var i = Math.round(tr.scrollLeft / tr.clientWidth); dots.forEach(function (d, k) { d.className = 'h-1.5 rounded-full ' + (k === i ? 'w-5 bg-primary' : 'w-1.5 bg-border'); }); });
  try {
    var asked = localStorage.getItem('mcx.rem.asked');
    if (!asked && M.remind.ok() && Notification.permission === 'default') {
      setTimeout(function () {
        localStorage.setItem('mcx.rem.asked', '1');
        M.confirm('Study reminders?', 'Get a short nudge on your phone at study time: morning, afternoon and evening. You can change this in Profile.', 'Turn on').then(function (y) { if (y) M.remind.set('3x').then(function () { M.toast('Reminders on', 'ok'); }, function (e) { M.toast(e.message || 'Could not turn on reminders', 'error'); }); });
      }, 2500);
    }
  } catch (e) {}
})();
