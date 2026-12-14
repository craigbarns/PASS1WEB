/* Mesure d'audience sans cookie.
   Envoie à PASS1 un signal anonyme (page vue, clic vers l'app, lecture de la vidéo, formulaire envoyé).
   Rien n'est stocké dans le navigateur ; le serveur ne garde que des compteurs par jour.
   Respecte « Ne pas suivre » et Global Privacy Control. */
(function () {
  var ENDPOINT = 'https://pass1-app-production.up.railway.app/api/public/site-events';
  var APP = 'pass1-app-production.up.railway.app';
  if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl === true) return;
  if (/^(localhost|127\.|0\.0\.0\.0)/.test(location.hostname)) return;
  var page = /guide/.test(location.pathname) ? 'guide' : (location.pathname === '/' || /index/.test(location.pathname) ? 'accueil' : '');

  function send(kind, label, ref) {
    var body = JSON.stringify({ kind: kind, label: label, ref: ref || '' });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' }))) return;
      fetch(ENDPOINT, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } });
    } catch (e) { /* la mesure ne doit jamais gêner la page */ }
  }

  var ref = '';
  try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  if (ref === location.hostname) ref = '';
  send('view', location.pathname.slice(0, 60).toLowerCase() || '/', ref);

  function where(el) {
    if (el.closest('.actionbar')) return 'barre';
    if (el.closest('header, .nav')) return 'menu';
    if (el.closest('footer')) return 'bas';
    var section = el.closest('section[id]');
    return section ? section.id : 'haut';
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var url;
    try { url = new URL(a.href, location.href); } catch (err) { return; }
    if (url.hostname !== APP) return;
    var what = url.search.indexOf('connexion') >= 0 ? 'connexion' : 'app';
    send('cta', (page === 'guide' ? 'guide-' : '') + what + '-' + where(a));
  }, true);

  document.querySelectorAll('video').forEach(function (v) {
    var played = false;
    v.addEventListener('play', function () { if (!played) { played = true; send('video', page + '-lecture'); } });
    v.addEventListener('ended', function () { send('video', page + '-fin'); });
  });

  document.addEventListener('form:sent', function () { send('form', 'pilote'); });
})();
