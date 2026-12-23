(function () {
  var M = window.MCX, S = M.state, q = new URLSearchParams(location.search), id = q.get('n');
  var note = (M.notes || []).filter(function (x) { return x.id === id; })[0];
  var admin = S.user && S.user.role === 'admin';
  var back = note ? 'course.html?c=' + note.course + '&tab=notes' : 'courses.html?tab=notes';
  if (!note) { M.page({ title: 'Reader', back: back, main: '<p class="text-body-md text-muted text-center py-10">Note not found.</p>' }); return; }
  if (!(note.free || admin || M.access(note.course) === 'full')) { M.go('premium.html'); return; }
  var zoom = 1, pdf = null, pages = [], key = 'mcx.read.' + note.id;
  function lsGet() { try { return +localStorage.getItem(key) || 1; } catch (e) { return 1; } }
  function lsSet(v) { try { localStorage.setItem(key, v); } catch (e) {} }
  var btn = 'w-11 h-11 rounded-full bg-surface-raised border border-border text-on-surface flex items-center justify-center';
  var main = M.page({ title: note.title, eyebrow: note.course + ' · Notes', back: back, mainClass: 'flex flex-col gap-3',
    main: '<div class="sticky top-0 z-20 -mx-1 px-1 py-2 bg-background/95 flex items-center justify-between gap-2"><span id="ind" class="px-3 py-2 rounded-full bg-surface-raised text-label-sm font-label text-on-surface tabular-nums">Loading...</span>' +
      '<div class="flex items-center gap-2"><button type="button" id="zo" aria-label="Zoom out" class="' + btn + '">' + M.ic('remove', 'text-[22px]') + '</button><button type="button" id="zi" aria-label="Zoom in" class="' + btn + '">' + M.ic('add', 'text-[22px]') + '</button>' +
      '<button type="button" id="dl" aria-label="Download" class="' + btn + '">' + M.ic('download', 'text-[22px]') + '</button></div></div>' +
      '<div id="wrap" class="overflow-x-auto no-scrollbar rounded-md"><div id="pg" class="flex flex-col gap-3 mx-auto"></div></div><p id="msg" class="text-body-md text-muted text-center py-6">Opening notes...</p>' });
  var pg = M.$('#pg', main), msg = M.$('#msg', main), ind = M.$('#ind', main), wrap = M.$('#wrap', main);
  function load(src) { return new Promise(function (ok, no) { var s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
  function baseW() { return Math.max(260, wrap.clientWidth || 340); }
  var io = null;
  function build() {
    pg.innerHTML = ''; pages = [];
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) draw(+e.target.getAttribute('data-p')); }); }, { rootMargin: '600px 0px' });
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.3) { var p = +e.target.getAttribute('data-p'); ind.textContent = 'Page ' + p + ' of ' + pdf.numPages; lsSet(p); } }); }, { threshold: [0.3] });
    pdf.getPage(1).then(function (p1) {
      var v1 = p1.getViewport({ scale: 1 }), w = baseW() * zoom, h = w * v1.height / v1.width;
      for (var i = 1; i <= pdf.numPages; i++) {
        var d = document.createElement('div'); d.setAttribute('data-p', i); d.style.width = w + 'px'; d.style.height = h + 'px'; d.className = 'bg-white rounded-md shadow-sm shrink-0';
        pg.appendChild(d); pages[i] = d; io.observe(d); seen.observe(d);
      }
      var start = lsGet(); if (start > 1 && pages[start]) setTimeout(function () { pages[start].scrollIntoView(); }, 50);
    });
  }
  function draw(n) {
    var d = pages[n]; if (!d || d.getAttribute('data-done') === '' + zoom) return; d.setAttribute('data-done', '' + zoom);
    pdf.getPage(n).then(function (p) {
      var v0 = p.getViewport({ scale: 1 }), w = baseW() * zoom, sc = w / v0.width, dpr = Math.min(window.devicePixelRatio || 1, 2);
      var v = p.getViewport({ scale: sc * dpr }), c = document.createElement('canvas');
      c.width = v.width; c.height = v.height; c.style.width = w + 'px'; c.style.height = (v.height / dpr) + 'px'; c.className = 'rounded-md block';
      return p.render({ canvasContext: c.getContext('2d'), viewport: v }).promise.then(function () { d.style.height = c.style.height; d.innerHTML = ''; d.appendChild(c); });
    }).catch(function () {});
  }
  function setZoom(z) { zoom = Math.max(0.8, Math.min(3, z)); build(); }
  M.$('#zi', main).onclick = function () { setZoom(zoom + 0.25); };
  M.$('#zo', main).onclick = function () { setZoom(zoom - 0.25); };
  M.$('#dl', main).onclick = function () { M.openNote(note); };
  (async function () {
    try {
      await load('js/vendor/pdf.min.js'); window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'js/vendor/pdf.worker.min.js';
      var r = await M.sb.storage.from('notes').createSignedUrl(note.path, 3600);
      if (r.error) throw new Error(r.error.message);
      var buf = await (await fetch(r.data.signedUrl)).arrayBuffer();
      pdf = await window.pdfjsLib.getDocument({ data: buf }).promise;
      msg.remove(); ind.textContent = 'Page 1 of ' + pdf.numPages; build();
    } catch (e) { msg.textContent = 'Could not open this note. Check your connection and try again, or use the download button.'; ind.textContent = 'Error'; }
  })();
})();
