(function () {
  var M = window.MCX, S = M.state, msgs = [], busy = false;
  M.cfg.FREE_AI_PER_DAY = M.cfg.FREE_AI_PER_DAY || 10;
  var leftN = null;
  function leftTxt() { return leftN == null ? 'Powered by AI. Check important facts with your lecturer slides.' : leftN + ' questions left today.'; }
  function bubble(m) {
    var me = m.r === 'u';
    var body = '<div class="max-w-[85%] px-4 py-3 rounded-card text-body-md ' + (me ? 'bg-primary text-on-primary self-end rounded-br-sm' : 'bg-surface border border-border text-on-surface self-start rounded-bl-sm') + '" style="white-space:pre-wrap">' + M.esc(m.t) + '</div>';
    if (m.opts) body += '<div class="flex flex-col gap-2 self-start w-[85%]">' + m.opts.map(function (o, i) { return '<button type="button" data-qa="' + m.qi + '|' + i + '" class="min-h-[44px] px-4 rounded-md bg-surface-raised border border-border text-left text-body-md text-on-surface">' + 'ABCD'[i] + '. ' + M.esc(o) + '</button>'; }).join('') + '</div>';
    return body;
  }
  function render() {
    var main = M.page({
      title: 'AI Study Helper', back: 'home.html', mainClass: 'flex flex-col gap-3 pb-4',
      main: '<p class="text-label-sm text-muted text-center">' + leftTxt() + '</p>' +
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
  async function ask(t) {
    if (busy) return;
    msgs.push({ r: 'u', t: t }); busy = true; msgs.push({ r: 'a', t: 'Thinking...', tmp: true }); render();
    var hist = msgs.filter(function (m) { return !m.tmp && !m.opts; }).map(function (m) { return { role: m.r === 'u' ? 'user' : 'assistant', content: m.t }; });
    var out;
    try {
      var r = await M.sb.functions.invoke('ai-helper', { body: { messages: hist } });
      if (r.error) {
        var j = null; try { j = await r.error.context.json(); } catch (e) { }
        out = j && j.error === 'limit' ? 'You have used all your AI questions for today. They reset tomorrow. Premium gives you more.' : (j && j.error) || 'Could not reach the AI. Check your internet and try again.';
        if (j && j.error === 'limit') leftN = 0;
      } else { out = r.data.reply; leftN = r.data.left; }
    } catch (e) { out = 'Could not reach the AI. Check your internet and try again.'; }
    msgs = msgs.filter(function (m) { return !m.tmp; }); msgs.push({ r: 'a', t: out }); busy = false; render();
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
