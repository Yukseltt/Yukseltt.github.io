// Açık/koyu tema düğmesi. İlk boyamadan önceki seçim <head> içindeki küçük betikte yapılır;
// burada düğme, hatırlama ve sistem temasını izleme var. Tüm sayfalarda ortaktır.
(function () {
  'use strict';
  var kok = document.documentElement;
  var dugme = document.getElementById('tema-dugme');
  var sistem = window.matchMedia('(prefers-color-scheme: dark)');

  function kayitli() {
    try {
      var s = localStorage.getItem('tema');
      return s === 'acik' || s === 'koyu' ? s : null;
    } catch (e) { return null; }
  }

  function uygula(tema) {
    kok.setAttribute('data-tema', tema);
    var renk = tema === 'koyu' ? '#0a1017' : '#eff3f6';
    document.querySelectorAll('meta[name="theme-color"]').forEach(function (m) {
      m.removeAttribute('media');
      m.setAttribute('content', renk);
    });
    if (dugme) {
      var koyu = tema === 'koyu';
      dugme.setAttribute('aria-label', koyu ? 'Açık temaya geç' : 'Koyu temaya geç');
      dugme.querySelector('.ikon').textContent = koyu ? 'light_mode' : 'dark_mode';
    }
  }

  uygula(kok.getAttribute('data-tema') === 'koyu' ? 'koyu' : 'acik');

  if (dugme) {
    dugme.addEventListener('click', function () {
      var yeni = kok.getAttribute('data-tema') === 'koyu' ? 'acik' : 'koyu';
      try { localStorage.setItem('tema', yeni); } catch (e) { /* depolama kapalıysa yalnız bu oturumda geçerli */ }
      uygula(yeni);
    });
  }

  // Kullanıcı seçim yapmadıysa sistem temasındaki değişikliği izle.
  function sistemDegisti(e) {
    if (!kayitli()) { uygula(e.matches ? 'koyu' : 'acik'); }
  }
  if (sistem.addEventListener) { sistem.addEventListener('change', sistemDegisti); }
  else if (sistem.addListener) { sistem.addListener(sistemDegisti); }
})();
