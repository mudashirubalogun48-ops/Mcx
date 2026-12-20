(function () {
  var M = window.MCX, L = M.state.last;
  if (!L) { M.go('courses.html'); return; }
  var C = 2 * Math.PI * 70, col = L.pct >= 70 ? '#2ECC8F' : L.pct >= 50 ? '#F5B83D' : '#FF5470';
  var msg = L.pct >= 80 ? 'Outstanding work!' : L.pct >= 60 ? 'Good job. Keep pushing.' : L.pct >= 40 ? 'You are getting there.' : 'Every race makes you sharper.';
  var weak = Object.keys(L.topics).map(function (t) { return { t: t, p: Math.round(L.topics[t].c / L.topics[t].n * 100), n: L.topics[t].n }; }).sort(function (a, b) { return a.p - b.p; });
  var worst = weak.length && weak[0].p < 100 ? weak[0] : null;
  var beat = L.prevBest == null ? 'First attempt on this course. Now beat it!' : L.pct > L.prevBest ? 'New personal best! Previous: ' + L.prevBest + '%' : 'Your best is ' + Math.max(L.prevBest, L.pct) + '%. Beat it next time.';

  var bars = weak.map(function (x) {
    var c = x.p >= 70 ? 'bg-success' : x.p >= 50 ? 'bg-gold' : 'bg-error';
    return '<div class="flex flex-col gap-1.5"><div class="flex justify-between text-label-sm"><span class="text-on-surface">' + M.esc(x.t) + '</span><span class="text-muted tabular-nums">' + x.p + '%</span></div><div class="h-2 rounded-full bg-border overflow-hidden"><div class="h-full rounded-full ' + c + '" style="width:' + x.p + '%"></div></div></div>';
  }).join('');
  var stat = function (ic, v, l) { return '<div class="bg-surface border border-border rounded-card p-3 flex flex-col items-center gap-1">' + M.ic(ic, 'text-[20px] text-primary-soft', true) + '<span class="font-title text-title-md text-on-surface tabular-nums">' + v + '</span><span class="text-label-sm text-muted">' + l + '</span></div>'; };

  var main = M.page({
    title: 'Result', eyebrow: L.mode ? L.mode + ' mode' : '', back: 'courses.html',
    main: '<section class="bg-surface border border-border rounded-card p-5 flex flex-col items-center gap-3 text-center">' +
      '<div class="relative w-40 h-40"><svg viewBox="0 0 160 160" class="w-40 h-40 -rotate-90"><circle cx="80" cy="80" r="70" fill="none" stroke="currentColor" class="text-border" stroke-width="12"/><circle cx="80" cy="80" r="70" fill="none" stroke="' + col + '" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + C.toFixed(1) + '" stroke-dashoffset="' + (C * (1 - L.pct / 100)).toFixed(1) + '"/></svg>' +
      '<div class="absolute inset-0 flex flex-col items-center justify-center"><span class="font-headline text-[40px] leading-none text-on-surface tabular-nums">' + L.pct + '%</span><span class="text-label-sm text-muted tabular-nums">' + L.correct + ' / ' + L.total + '</span></div></div>' +
      '<h2 class="font-headline text-headline-md text-on-surface">' + msg + '</h2><p class="text-body-md text-muted">' + L.course + ' • ' + M.esc(M.course(L.course).title) + '</p>' +
      '<p class="text-label-lg text-primary-soft font-label">' + beat + '</p></section>' +
      '<div class="grid grid-cols-3 gap-3">' + stat('timer', M.fmtTime(L.secs), 'Time used') + stat('local_fire_department', L.streak, 'Best streak') + stat('bolt', L.pts, 'Points') + '</div>' +
      '<p class="text-label-sm text-muted text-center">Attempt #' + L.n + ' on ' + L.course + '</p>' +
      '<section class="bg-surface border border-border rounded-card p-4 flex flex-col gap-3"><h3 class="font-title text-title-md text-on-surface">By topic</h3>' + bars + '</section>' +
      '<div class="flex flex-col gap-3 pt-1"><button type="button" id="share" class="w-full min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg flex items-center justify-center gap-2">' + M.ic('share') + '<span>Share my score</span></button>' +
      '<a href="review.html" class="w-full min-h-[52px] rounded-full bg-surface border border-border text-on-surface font-label text-label-lg flex items-center justify-center gap-2">' + M.ic('fact_check') + '<span>Review answers</span></a>' +
      (worst ? '<a href="cbt-setup.html?course=' + L.course + '&topic=' + encodeURIComponent(worst.t) + '" class="w-full min-h-[52px] rounded-full bg-coral/15 border border-coral/40 text-coral font-label text-label-lg flex items-center justify-center gap-2">' + M.ic('target') + '<span>Fix my weak spot: ' + M.esc(worst.t) + '</span></a>' : '') +
      '<a href="cbt-setup.html?course=' + L.course + '" class="w-full min-h-[48px] rounded-full text-muted font-label text-label-lg flex items-center justify-center">Try again</a></div>'
  });

  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function draw() {
    var cv = document.createElement('canvas'); cv.width = cv.height = 1080; var g = cv.getContext('2d');
    var bg = g.createLinearGradient(0, 0, 1080, 1080); bg.addColorStop(0, '#1B1240'); bg.addColorStop(1, '#0E0E18'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1080);
    var gl = g.createRadialGradient(540, 470, 40, 540, 470, 520); gl.addColorStop(0, 'rgba(124,77,255,.35)'); gl.addColorStop(1, 'rgba(124,77,255,0)'); g.fillStyle = gl; g.fillRect(0, 0, 1080, 1080);
    // logo
    var lg = g.createLinearGradient(70, 70, 190, 190); lg.addColorStop(0, '#8E5BFF'); lg.addColorStop(1, '#4F25D6'); g.fillStyle = lg; rr(g, 70, 70, 100, 100, 28); g.fill();
    g.fillStyle = '#fff'; g.font = '800 40px "Plus Jakarta Sans", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('mcx', 120, 122);
    g.textAlign = 'left'; g.font = '700 38px "Plus Jakarta Sans", Arial, sans-serif'; g.fillText('MyClassConnectX', 195, 112);
    g.fillStyle = '#9A9AB5'; g.font = '500 28px Inter, Arial, sans-serif'; g.fillText(L.course + ' practice race', 195, 152);
    // ring
    g.lineWidth = 36; g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.arc(540, 480, 230, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = col; g.beginPath(); g.arc(540, 480, 230, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * L.pct / 100); g.stroke();
    g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 200px "Plus Jakarta Sans", Arial, sans-serif'; g.fillText(L.pct + '%', 540, 470);
    g.fillStyle = '#9A9AB5'; g.font = '500 44px Inter, Arial, sans-serif'; g.fillText(L.correct + ' of ' + L.total + ' correct', 540, 585);
    // chips
    var chips = [['Time', M.fmtTime(L.secs)], ['Streak', String(L.streak)], ['Points', String(L.pts)]];
    chips.forEach(function (c, i) { var x = 90 + i * 300; g.fillStyle = 'rgba(255,255,255,.08)'; rr(g, x, 780, 270, 130, 30); g.fill(); g.fillStyle = '#fff'; g.font = '700 46px "Plus Jakarta Sans", Arial, sans-serif'; g.fillText(c[1], x + 135, 828); g.fillStyle = '#9A9AB5'; g.font = '500 28px Inter, Arial, sans-serif'; g.fillText(c[0], x + 135, 878); });
    g.fillStyle = '#F5B83D'; g.font = '700 34px "Plus Jakarta Sans", Arial, sans-serif'; g.fillText('Can you beat my score?', 540, 975);
    g.fillStyle = '#9A9AB5'; g.font = '500 28px Inter, Arial, sans-serif'; g.fillText('myclassconnectx.com', 540, 1025);
    return cv;
  }
  M.$('#share', main).onclick = function () {
    var cv = draw();
    cv.toBlob(function (blob) {
      var f = new File([blob], 'mcx-score.png', { type: 'image/png' });
      var text = 'I scored ' + L.pct + '% in ' + L.course + ' on MCX. Can you beat me?';
      if (navigator.canShare && navigator.canShare({ files: [f] })) navigator.share({ files: [f], text: text }).catch(function () { });
      else { var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'mcx-score.png'; a.click(); M.toast('Score card saved to your phone'); }
    }, 'image/png');
  };
})();
