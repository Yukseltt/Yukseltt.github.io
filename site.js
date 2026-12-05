// Portföy sayfası etkileşimleri: mobil menü, proje filtresi, detay açma, görsel büyütme.
(function () {
  'use strict';

  // --- Mobil menü ---
  var menu = document.getElementById('menu');
  var menuDugme = document.getElementById('menu-dugme');
  if (menu && menuDugme) {
    function menuKapat() {
      menu.classList.remove('acik');
      menuDugme.setAttribute('aria-expanded', 'false');
      menuDugme.setAttribute('aria-label', 'Menüyü aç');
      menuDugme.querySelector('.ikon').textContent = 'menu';
    }
    menuDugme.addEventListener('click', function () {
      var acik = menu.classList.toggle('acik');
      menuDugme.setAttribute('aria-expanded', acik ? 'true' : 'false');
      menuDugme.setAttribute('aria-label', acik ? 'Menüyü kapat' : 'Menüyü aç');
      menuDugme.querySelector('.ikon').textContent = acik ? 'close' : 'menu';
    });
    menu.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', menuKapat); });
  }

  // --- Proje filtresi ---
  var filtreler = document.querySelectorAll('.filtre');
  var projeler = document.querySelectorAll('.proje');
  filtreler.forEach(function (dugme) {
    dugme.addEventListener('click', function () {
      var secim = dugme.getAttribute('data-filtre');
      filtreler.forEach(function (f) {
        var secili = f === dugme;
        f.classList.toggle('secili', secili);
        f.setAttribute('aria-pressed', secili ? 'true' : 'false');
      });
      projeler.forEach(function (p) {
        p.hidden = !(secim === 'hepsi' || p.getAttribute('data-kategori') === secim);
      });
    });
  });

  // --- Proje detayı aç / kapat ---
  document.querySelectorAll('.detay-ac').forEach(function (buton) {
    buton.addEventListener('click', function () {
      var detay = document.getElementById(buton.getAttribute('aria-controls'));
      var acilacak = detay.hidden;
      detay.hidden = !acilacak;
      detay.classList.toggle('giriyor', acilacak);
      buton.setAttribute('aria-expanded', acilacak ? 'true' : 'false');
      buton.querySelector('.detay-yazi').textContent = acilacak ? 'Detayı gizle' : 'Detayı görüntüle';
      buton.querySelector('.ikon').textContent = acilacak ? 'expand_less' : 'expand_more';
    });
  });

  // --- Görsel büyütme ---
  var buyutec = document.getElementById('buyutec');
  var gorsel = document.getElementById('buyutec-gorsel');
  var altYazi = document.getElementById('buyutec-alt');
  var gezinme = document.getElementById('buyutec-gezinme');
  var kapatDugme = document.getElementById('buyutec-kapat');
  var seri = [];
  var sira = 0;
  var oncekiOdak = null;

  function goster() {
    var k = seri[sira];
    gorsel.src = k.src;
    gorsel.alt = k.alt;
    altYazi.textContent = seri.length > 1 ? k.alt + ' (' + (sira + 1) + ' / ' + seri.length + ')' : k.alt;
    gezinme.style.display = seri.length > 1 ? 'flex' : 'none';
  }

  function ac(img) {
    var kap = img.closest('.plakalar');
    var liste = kap ? Array.prototype.slice.call(kap.querySelectorAll('img[data-buyut]')) : [img];
    seri = liste.map(function (i) { return { src: i.currentSrc || i.src, alt: i.getAttribute('data-alt') || i.alt }; });
    sira = Math.max(0, liste.indexOf(img));
    goster();
    oncekiOdak = document.activeElement;
    buyutec.hidden = false;
    document.body.style.overflow = 'hidden';
    kapatDugme.focus();
  }

  function kapat() {
    buyutec.hidden = true;
    document.body.style.overflow = '';
    if (oncekiOdak && oncekiOdak.focus) { oncekiOdak.focus(); }
  }

  function kaydir(adim) {
    sira = (sira + adim + seri.length) % seri.length;
    goster();
  }

  document.querySelectorAll('img[data-buyut]').forEach(function (img) {
    img.setAttribute('tabindex', '0');
    img.setAttribute('role', 'button');
    img.addEventListener('click', function () { ac(img); });
    img.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ac(img); }
    });
  });

  kapatDugme.addEventListener('click', kapat);
  document.getElementById('buyutec-onceki').addEventListener('click', function () { kaydir(-1); });
  document.getElementById('buyutec-sonraki').addEventListener('click', function () { kaydir(1); });
  buyutec.addEventListener('click', function (e) { if (e.target === buyutec) { kapat(); } });
  document.addEventListener('keydown', function (e) {
    if (buyutec.hidden) { return; }
    if (e.key === 'Escape') { kapat(); }
    if (e.key === 'ArrowLeft' && seri.length > 1) { kaydir(-1); }
    if (e.key === 'ArrowRight' && seri.length > 1) { kaydir(1); }
  });
})();
