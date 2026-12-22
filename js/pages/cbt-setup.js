(function () {
  var M = window.MCX, q = new URLSearchParams(location.search);
  var withBank = M.state.registered.filter(function (c) { return M.bank(c).length; });
  var s = { course: q.get('course') && M.bank(q.get('course')).length ? q.get('course') : (withBank[0] || 'BCH201'), topic: q.get('topic') || '', count: 50, sec: 24, mode: 'exam' };

  function poolSize() { var p = M.pool(s.course); if (s.topic) p = p.filter(function (x) { return x.t === s.topic; }); return p.length; }
  function counts(n) { var o = [10, 20, 50, 100].filter(function (x) { return x < n; }); o.push(n); return o; }

  function render() {
    var n = poolSize(), opts = counts(n);
    if (opts.indexOf(s.count) < 0) s.count = opts.indexOf(50) >= 0 ? 50 : opts[opts.length - 1];
    var c = M.course(s.course), topics = M.topics(s.course), full = M.access(s.course) === 'full', total = M.total(s.course);
    var pill = function (on, attrs, label) { return '<button type="button" ' + attrs + ' class="min-h-[44px] rounded-full font-label text-label-lg tabular-nums ' + (on ? 'bg-primary text-on-primary' : 'bg-surface-raised border border-border text-muted') + '">' + label + '</button>'; };
    var tp = '<button type="button" data-topic="" class="min-h-[40px] px-4 py-2 rounded-full font-label text-label-sm ' + (!s.topic ? 'bg-primary text-on-primary' : 'bg-surface-raised border border-border text-muted') + '">Whole course</button>' +
      Object.keys(topics).map(function (t) { return '<button type="button" data-topic="' + M.esc(t) + '" class="min-h-[40px] px-4 py-2 rounded-full font-label text-label-sm ' + (s.topic === t ? 'bg-primary text-on-primary' : 'bg-surface-raised border border-border text-muted') + '">' + M.esc(t) + '</button>'; }).join('');
    var mins = Math.round(s.count * s.sec / 60 * 10) / 10;
    var main = M.page({
      title: M.course(s.course).code + ' practice', back: 'course.html?c=' + s.course, eyebrow: 'Practice setup', mainClass: 'flex flex-col gap-5',
      main: '<button type="button" id="pick" class="bg-surface border border-border rounded-card p-4 flex items-center justify-between gap-3 text-left"><div class="flex flex-col gap-0.5"><span class="text-label-sm text-primary-soft">Selected course</span><h2 class="font-title text-title-md text-on-surface">' + c.code + ' ' + M.esc(c.title) + '</h2><span class="text-label-sm text-muted tabular-nums">' + n + ' questions available</span></div>' + M.ic('expand_more', 'text-[22px] text-muted') + '</button>' +
        '<section class="flex flex-col gap-2"><span class="font-label text-label-lg text-on-surface">Mode</span><div class="grid grid-cols-2 gap-2">' +
        ['exam|Exam mode|fact_check|Like the real CBT. One timer, free navigation.', 'race|Race mode|bolt|Fast. Beat the clock on every question.'].map(function (m) { m = m.split('|'); var on = s.mode === m[0]; return '<button type="button" data-mode="' + m[0] + '" class="p-3 rounded-card border text-left flex flex-col gap-1 ' + (on ? 'border-primary bg-primary/15' : 'border-border bg-surface') + '">' + M.ic(m[2], 'text-[22px] ' + (on ? 'text-primary-soft' : 'text-muted')) + '<span class="font-label text-label-lg text-on-surface">' + m[1] + '</span><span class="text-label-sm text-muted">' + m[3] + '</span></button>'; }).join('') + '</div></section>' +
        '<section class="flex flex-col gap-2"><span class="font-label text-label-lg text-on-surface">How many questions?</span><div class="grid grid-cols-' + Math.min(opts.length, 4) + ' gap-2">' +
        opts.map(function (x, i) { return pill(s.count === x, 'data-count="' + x + '"', i === opts.length - 1 && opts.length > 1 ? 'All ' + x : x); }).join('') + '</div></section>' +
        '<section class="flex flex-col gap-2"><span class="font-label text-label-lg text-on-surface">Topic</span><div class="flex flex-wrap gap-2">' + tp + '</div></section>' +
        '<section class="flex flex-col gap-2"><span class="font-label text-label-lg text-on-surface">' + (s.mode === 'exam' ? 'Time per question (exam total = this x questions)' : 'Pace per question') + '</span><div class="grid grid-cols-4 gap-2">' + (s.mode === 'exam' ? [24, 30, 45, 60] : [20, 30, 45, 60]).map(function (x) { return pill(s.sec === x, 'data-sec="' + x + '"', x + 's' + (s.mode === 'exam' && x === 24 ? ' · real' : '')); }).join('') + '</div></section>' +
        (s.mode === 'exam' ? '<p class="text-label-sm text-muted -mt-1">Real CBT = 50 questions in 20 minutes (24s each). Train at this speed so you can manage time in the hall.</p>' : '') +
        '<section class="bg-surface-raised border border-border rounded-card p-4 flex flex-col gap-1.5"><div class="flex items-center justify-between"><span class="font-label text-label-lg text-on-surface">Summary</span><span class="font-title text-title-md text-primary-soft tabular-nums">Total: ' + mins + ' min</span></div>' +
        '<p class="text-body-md text-muted tabular-nums">' + s.count + ' questions • ' + (s.topic || 'Whole course') + ' • ' + s.sec + 's/question</p>' +
        (!full && total > n && !s.topic ? '<p class="text-label-sm text-gold pt-1">Free sample: ' + n + ' questions. <a href="premium.html" class="underline">Unlock the full bank.</a></p>' : '') + '</section>',
      footer: '<footer class="px-page-margin pb-6 pt-2 sticky bottom-0 bg-background"><button type="button" id="start" ' + (n ? '' : 'disabled') + ' class="w-full min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg flex items-center justify-center gap-2 shadow-[0_8px_24px_-4px_rgba(124,77,255,0.45)] disabled:opacity-40">' + M.ic('play_arrow') + '<span>Start ' + (s.mode === 'exam' ? 'exam' : 'race') + '</span></button></footer>'
    });
    M.$$('[data-mode]', main).forEach(function (b) { b.onclick = function () { s.mode = b.getAttribute('data-mode'); s.sec = s.mode === 'exam' ? 24 : 30; if (s.mode === 'exam') s.count = 50; render(); }; });
    M.$$('[data-count]', main).forEach(function (b) { b.onclick = function () { s.count = +b.getAttribute('data-count'); render(); }; });
    M.$$('[data-sec]', main).forEach(function (b) { b.onclick = function () { s.sec = +b.getAttribute('data-sec'); render(); }; });
    M.$$('[data-topic]', main).forEach(function (b) { b.onclick = function () { s.topic = b.getAttribute('data-topic'); render(); }; });
    document.getElementById('pick').onclick = function () {
      var rows = withBank.map(function (code) { var cc = M.course(code); return '<button type="button" data-code="' + code + '" class="min-h-[52px] px-4 rounded-md border flex flex-col items-start text-left ' + (code === s.course ? 'border-primary bg-primary/15' : 'border-border bg-surface') + '"><span class="font-title text-title-md text-on-surface">' + code + '</span><span class="text-label-sm text-muted">' + M.esc(cc.title) + '</span></button>'; }).join('');
      M.sheet({ title: 'Choose a course', body: rows || '<p class="text-body-md text-muted">No question banks yet.</p>', onMount: function (w, api) { M.$$('[data-code]', w).forEach(function (b) { b.onclick = function () { s.course = b.getAttribute('data-code'); s.topic = ''; api.close(); render(); }; }); } });
    };
    var st = document.getElementById('start');
    st.onclick = function () { M.state.cfg = { course: s.course, count: s.count, topic: s.topic, sec: s.sec, mode: s.mode }; M.state.race = null; M.state.exam = null; M.save(); M.go(s.mode === 'exam' ? 'cbt-exam.html' : 'cbt-race.html'); };
  }
  render();
})();
