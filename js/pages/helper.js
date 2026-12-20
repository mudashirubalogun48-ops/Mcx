(function () {
  var M = window.MCX, S = M.state, msgs = [], busy = false;
  var KB = [
    [/epimer/, 'Epimers are sugars that differ at only one chiral carbon. Glucose and galactose differ at C-4. Glucose and mannose differ at C-2.'],
    [/anomer|mutarot/, 'Anomers differ at the anomeric carbon (C-1 in glucose) formed when the ring closes: alpha has the OH down, beta has it up. In water they interconvert, which is called mutarotation.'],
    [/reduc/, 'A sugar is reducing if its anomeric carbon is free to open into an aldehyde or ketone. Glucose, galactose, maltose and lactose are reducing. Sucrose is not, because its glycosidic bond uses both anomeric carbons.'],
    [/glycosid|maltose|lactose|sucrose/, 'Maltose = glucose + glucose (alpha-1,4). Lactose = galactose + glucose (beta-1,4). Sucrose = glucose + fructose (alpha-1,beta-2).'],
    [/starch|glycogen|cellulose|polysacch/, 'Starch (amylose, amylopectin) and glycogen store glucose. Cellulose is beta-1,4 glucose and gives structure. We digest alpha links but not beta links.'],
    [/isomer/, 'Isomers share a formula but differ in structure. Stereoisomers include enantiomers (mirror images, D and L), epimers and anomers.'],
    [/aldose|ketose|classif|triose|hexose|pentose/, 'Aldoses have an aldehyde group (glucose). Ketoses have a ketone group (fructose). Name by carbon count: triose 3, pentose 5, hexose 6.']
  ];
  function left() { var t = M.today(); if (S.helper.day !== t) { S.helper.day = t; S.helper.count = 0; } var lim = S.unlocked.all ? M.cfg.PAID_AI_PER_DAY : M.cfg.FREE_AI_PER_DAY; return lim - S.helper.count; }
  function lookup(text) {
    var all = []; Object.keys(window.MCX_BANK || {}).forEach(function (c) { M.bank(c).forEach(function (q) { all.push(q); }); });
    for (var i = 0; i < all.length; i++) { if (text.indexOf(all[i].q) >= 0) return 'Here is the idea behind that question.\n\n' + all[i].e; }
    var low = text.toLowerCase();
    if (/plan|schedule|timetable/.test(low)) {
      var c = M.COURSES.slice().sort(function (a, b) { return a.exam - b.exam; })[0];
      return 'Your nearest exam is ' + c.code + ' in ' + c.exam + ' days. Plan: study the notes for 25 minutes, then run a 10-question CBT race on the weak topic, and repeat. Finish each day with one full race.';
    }
    for (var k = 0; k < KB.length; k++) if (KB[k][0].test(low)) return KB[k][1];
    return 'I am still in demo mode and know the BCH201 Carbohydrates note best. Try asking about epimers, anomers, reducing sugars, glycosidic bonds or starch. The full AI helper comes when the back end is connected.';
  }
  function bubble(m) {
    var me = m.r === 'u';
    var body = '<div class="max-w-[85%] px-4 py-3 rounded-card text-body-md ' + (me ? 'bg-primary text-on-primary self-end rounded-br-sm' : 'bg-surface border border-border text-on-surface self-start rounded-bl-sm') + '" style="white-space:pre-wrap">' + M.esc(m.t) + '</div>';
    if (m.opts) body += '<div class="flex flex-col gap-2 self-start w-[85%]">' + m.opts.map(function (o, i) { return '<button type="button" data-qa="' + m.qi + '|' + i + '" class="min-h-[44px] px-4 rounded-md bg-surface-raised border border-border text-left text-body-md text-on-surface">' + 'ABCD'[i] + '. ' + M.esc(o) + '</button>'; }).join('') + '</div>';
    return body;
  }
  function render() {
    var main = M.page({
      title: 'AI Study Helper', back: 'home.html', mainClass: 'flex flex-col gap-3 pb-4',
      main: '<p class="text-label-sm text-muted text-center">Demo replies for now. ' + left() + ' questions left today.</p>' +
        '<div id="chat" class="flex flex-col gap-3">' + (msgs.length ? msgs.map(bubble).join('') : '<div class="bg-surface border border-border rounded-card p-4 text-body-md text-muted">Ask me about your notes, get a study plan, or tap Quiz me.</div>') + '</div>',
      footer: '<footer class="px-page-margin pb-5 pt-2 sticky bottom-0 bg-background flex flex-col gap-2"><div class="flex gap-2 overflow-x-auto"><button type="button" data-s="Make me a study plan" class="shrink-0 min-h-[36px] px-3 rounded-full bg-surface border border-border text-label-sm text-on-surface">Study plan</button><button type="button" id="quiz" class="shrink-0 min-h-[36px] px-3 rounded-full bg-surface border border-border text-label-sm text-on-surface">Quiz me</button><button type="button" data-s="What is an epimer?" class="shrink-0 min-h-[36px] px-3 rounded-full bg-surface border border-border text-label-sm text-on-surface">What is an epimer?</button></div>' +
        '<form id="f" class="flex gap-2"><input id="in" autocomplete="off" placeholder="Ask a question" class="flex-1 min-h-[48px] px-4 rounded-full bg-surface border border-border text-on-surface text-body-md"><button aria-label="Send" class="w-12 h-12 rounded-full bg-primary text-on-primary flex items-center justify-center">' + M.ic('send', 'text-[20px]', true) + '</button></form></footer>'
    });
    M.$$('[data-s]').forEach(function (b) { b.onclick = function () { ask(b.getAttribute('data-s')); }; });
    M.$('#quiz').onclick = quiz;
    M.$('#f').onsubmit = function (e) { e.preventDefault(); var v = M.$('#in').value.trim(); if (v) ask(v); };
    M.$$('[data-qa]').forEach(function (b) { b.onclick = function () { answer(b.getAttribute('data-qa')); }; });
    window.scrollTo(0, document.body.scrollHeight);
  }
  function ask(t) {
    if (busy) return;
    if (left() <= 0) { msgs.push({ r: 'u', t: t }, { r: 'a', t: 'You have used all your free questions for today. Unlock Premium for more.' }); return render(); }
    S.helper.count++; M.save(); msgs.push({ r: 'u', t: t }); busy = true; render();
    setTimeout(function () { msgs.push({ r: 'a', t: lookup(t) }); busy = false; render(); }, 600);
  }
  var qz = [];
  function quiz() {
    var pool = []; S.registered.forEach(function (c) { M.pool(c).forEach(function (q) { pool.push(q); }); });
    if (!pool.length) return;
    var q = pool[M.rand(pool.length)]; qz.push(q);
    msgs.push({ r: 'a', t: q.q, opts: q.o, qi: qz.length - 1 }); render();
  }
  function answer(s) {
    var p = s.split('|'), q = qz[+p[0]], i = +p[1];
    msgs.push({ r: 'u', t: 'ABCD'[i] + '. ' + q.o[i] }, { r: 'a', t: (i === q.a ? 'Correct! ' : 'Not quite. The answer is ' + 'ABCD'[q.a] + '. ') + q.e });
    render();
  }
  render();
  if (S.seed && /seed=1/.test(location.search)) { var s = S.seed; S.seed = ''; M.save(); ask(s); }
})();
