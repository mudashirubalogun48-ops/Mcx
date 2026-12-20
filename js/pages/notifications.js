(function () {
  var M = window.MCX, S = M.state, tone = { coral: 'bg-coral', primary: 'bg-primary', gold: 'bg-gold' };
  M.page({ title: 'Notifications', back: 'home.html', main: M.NOTIFS.map(function (n) {
    return '<article class="p-4 rounded-card bg-surface border ' + (n.unread && !S.notifRead ? 'border-primary/50' : 'border-border') + ' flex gap-3"><span class="w-10 h-10 shrink-0 rounded-md ' + (tone[n.tone] || 'bg-primary') + ' text-on-accent flex items-center justify-center">' + M.ic(n.ic, 'text-[22px]') + '</span><div class="flex flex-col gap-1"><h2 class="font-headline text-title-md text-on-surface">' + M.esc(n.title) + '</h2><p class="text-label-sm text-muted">' + M.esc(n.body) + '</p><span class="text-label-sm text-muted">' + n.time + '</span></div></article>';
  }).join('') });
  S.notifRead = true; M.save();
})();
