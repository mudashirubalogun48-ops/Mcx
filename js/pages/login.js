(function () {
  var M = window.MCX;
  var inputCls = 'min-h-[48px] w-full px-4 rounded-md bg-surface-raised border border-border text-body-md text-on-surface placeholder:text-muted focus:border-primary focus-visible:ring-2 focus-visible:ring-primary outline-none';
  var u = '';
  document.getElementById('app').innerHTML =
    '<div class="max-w-[390px] mx-auto min-h-screen bg-gradient-to-b from-surface via-background to-background flex flex-col justify-between px-page-margin py-gutter-lg">' +
    '<header class="flex flex-col items-center text-center gap-3 pt-10"><img src="assets/logo-96.png" width="96" height="96" alt="mcx logo" class="rounded-[28px] shadow-[0_12px_32px_-4px_rgba(124,77,255,0.5)]">' +
    '<h1 class="font-headline text-headline-lg text-on-background">Welcome back</h1><p class="text-body-md text-muted">Pick up your prep where you stopped.</p></header>' +
    '<section class="bg-surface border border-border rounded-card p-5 flex flex-col gap-4">' +
    '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Username</span><input id="u" autocomplete="username" autocapitalize="none" class="' + inputCls + '" value="' + M.esc(u) + '"></label>' +
    '<label class="flex flex-col gap-1.5"><span class="text-label-lg text-on-surface font-label">Password</span><div class="relative"><input id="p" type="password" autocomplete="current-password" class="' + inputCls + ' pr-12">' +
    '<button type="button" id="eye" aria-label="Show password" class="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 text-muted flex items-center justify-center">' + M.ic('visibility') + '</button></div></label>' +
    '<p id="err" class="text-label-sm text-error min-h-[16px]"></p>' +
    '<button type="button" id="go" class="min-h-[52px] rounded-full bg-gradient-to-r from-primary-gradient-start to-primary-gradient-end text-on-primary font-label text-label-lg shadow-[0_8px_24px_-4px_rgba(124,77,255,0.45)]">Log in</button></section>' +
    '<footer class="text-center text-body-md text-muted pt-6"><p class="pb-3"><a href="#" id="fp" class="text-primary-soft underline">Forgot password?</a></p>New to MCX? <a href="signup.html" class="text-primary-soft underline">Create account</a></footer></div>';
  document.getElementById('fp').onclick = function (e) { e.preventDefault(); var n = document.getElementById('u').value.trim(); location.href = 'https://wa.me/' + M.cfg.WHATSAPP_NUMBER + '?text=' + encodeURIComponent('Hello MCX, I forgot my password. My username is: ' + (n || '(type your username)')); };
  document.getElementById('eye').onclick = function () { var p = document.getElementById('p'); p.type = p.type === 'password' ? 'text' : 'password'; };
  async function go() {
    var gb = document.getElementById('go'); gb.disabled = true; gb.textContent = 'Logging in...';
    var r = await M.login(document.getElementById('u').value, document.getElementById('p').value);
    if (r.ok) M.go('home.html'); else { gb.disabled = false; gb.textContent = 'Log in'; document.getElementById('err').textContent = r.msg; }
  }
  document.getElementById('go').onclick = go;
  document.getElementById('p').addEventListener('keydown', function (e) { if (e.key === 'Enter') go(); });
})();
