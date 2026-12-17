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
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('acik')) { menuKapat(); menuDugme.focus(); }
    });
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

  // --- Proje şeridi: yana kaydırma, ok düğmeleri, sayaç ---
  (function () {
    var serit = document.getElementById('proje-seridi');
    if (!serit) { return; }
    var onceki = document.querySelector('.serit-onceki');
    var sonraki = document.querySelector('.serit-sonraki');
    var sayi = document.getElementById('serit-sayi');
    function gorunenler() { return Array.prototype.filter.call(serit.children, function (k) { return !k.hidden; }); }
    function guncelle() {
      var liste = gorunenler();
      var sol = serit.scrollLeft;
      var ilk = 0;
      for (var i = 0; i < liste.length; i++) { if (liste[i].offsetLeft - serit.offsetLeft >= sol - 8) { ilk = i; break; } ilk = i; }
      var sonda = sol + serit.clientWidth >= serit.scrollWidth - 4;
      onceki.disabled = sol <= 4;
      sonraki.disabled = sonda;
      serit.classList.toggle('sonda', sonda);
      sayi.textContent = liste.length ? (sonda ? liste.length : ilk + 1) + ' / ' + liste.length : '';
    }
    function kaydir(yon) {
      var kart = gorunenler()[0];
      var adim = kart ? kart.getBoundingClientRect().width + 20 : serit.clientWidth * 0.8;
      var azalt = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      serit.scrollBy({ left: yon * adim, behavior: azalt ? 'auto' : 'smooth' });
    }
    onceki.addEventListener('click', function () { kaydir(-1); });
    sonraki.addEventListener('click', function () { kaydir(1); });
    serit.addEventListener('scroll', function () { window.requestAnimationFrame(guncelle); }, { passive: true });
    window.addEventListener('resize', guncelle);
    document.querySelectorAll('.filtre').forEach(function (f) {
      f.addEventListener('click', function () { serit.scrollLeft = 0; window.setTimeout(guncelle, 0); });
    });
    guncelle();
  })();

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

  // --- Hero proje slaydı ---
  // 6 sn'de bir ilerler. Üzerine gelince ya da odak içindeyken durur; kullanıcının durdurması kalıcıdır.
  // Hareketi azalt ayarında otomatik oynatma hiç başlamaz ve durdur düğmesi gösterilmez.
  (function () {
    var kok = document.querySelector('.slayt');
    if (!kok) { return; }
    var kareler = Array.prototype.slice.call(kok.querySelectorAll('.slayt-kare'));
    var noktalar = Array.prototype.slice.call(kok.querySelectorAll('.slayt-nokta'));
    var sahne = kok.querySelector('.slayt-sahne');
    var durdurDugme = kok.querySelector('.slayt-durdur');
    var zeminler = [document.querySelector('.zemin-a'), document.querySelector('.zemin-b')];
    var azalt = window.matchMedia('(prefers-reduced-motion: reduce)');
    var sira = 0;
    var zeminSira = 0;
    var zamanlayici = null;
    var kullaniciDurdurdu = false;
    var gecici = false;      // fare üstünde ya da odak içinde
    var gorunur = true;      // hero ekranda mı

    function zeminYaz(i) {
      var ust = zeminler[zeminSira ^ 1];
      var alt = zeminler[zeminSira];
      if (!ust || !alt) { return; }
      ust.style.backgroundImage = 'url("' + kareler[i].getAttribute('data-zemin') + '")';
      ust.classList.add('gorunur');
      alt.classList.remove('gorunur');
      zeminSira ^= 1;
    }

    function git(i) {
      sira = (i + kareler.length) % kareler.length;
      kareler.forEach(function (k, n) {
        var aktif = n === sira;
        k.classList.toggle('aktif', aktif);
        k.setAttribute('aria-hidden', aktif ? 'false' : 'true');
        k.inert = !aktif;
      });
      noktalar.forEach(function (d, n) {
        if (n === sira) { d.setAttribute('aria-current', 'true'); } else { d.removeAttribute('aria-current'); }
      });
      zeminYaz(sira);
    }

    function oynuyor() { return !azalt.matches && !kullaniciDurdurdu && !gecici && gorunur && !document.hidden; }

    function durumuYansit() {
      // Otomatik dönerken ekran okuyucuyu susturur, durunca slayt değişimlerini duyurur.
      sahne.setAttribute('aria-live', (!azalt.matches && !kullaniciDurdurdu && !gecici) ? 'off' : 'polite');
      durdurDugme.hidden = azalt.matches;
      var duruyor = kullaniciDurdurdu;
      durdurDugme.setAttribute('aria-label', duruyor ? 'Slaytı oynat' : 'Slaytı durdur');
      durdurDugme.querySelector('.ikon').textContent = duruyor ? 'play_arrow' : 'pause';
    }

    function planla() {
      if (zamanlayici) { clearInterval(zamanlayici); zamanlayici = null; }
      durumuYansit();
      if (azalt.matches || kullaniciDurdurdu) { return; }
      zamanlayici = setInterval(function () { if (oynuyor()) { git(sira + 1); } }, 6000);
    }

    kok.querySelector('.slayt-onceki').addEventListener('click', function () { git(sira - 1); planla(); });
    kok.querySelector('.slayt-sonraki').addEventListener('click', function () { git(sira + 1); planla(); });
    durdurDugme.addEventListener('click', function () { kullaniciDurdurdu = !kullaniciDurdurdu; planla(); });
    noktalar.forEach(function (d, n) { d.addEventListener('click', function () { git(n); planla(); }); });

    kok.addEventListener('mouseenter', function () { gecici = true; durumuYansit(); });
    kok.addEventListener('mouseleave', function () { gecici = kok.contains(document.activeElement); durumuYansit(); });
    kok.addEventListener('focusin', function () { gecici = true; durumuYansit(); });
    kok.addEventListener('focusout', function (e) {
      if (!kok.contains(e.relatedTarget)) { gecici = false; durumuYansit(); }
    });
    // Yalnız slayt bölgesindeyken oklar çalışır; görsel büyütücüdeki oklarla karışmaz.
    kok.addEventListener('keydown', function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) { return; }
      var hedef = null;
      if (e.key === 'ArrowLeft') { hedef = sira - 1; }
      else if (e.key === 'ArrowRight') { hedef = sira + 1; }
      else if (e.key === 'Home') { hedef = 0; }
      else if (e.key === 'End') { hedef = kareler.length - 1; }
      if (hedef === null) { return; }
      e.preventDefault();
      git(hedef);
      planla();
    });

    // Dokunmatik: yatay kaydırma ile önceki/sonraki (40 px eşik, dikey kaydırmaya karışmaz)
    var bx = null, by = null;
    kok.addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') { bx = e.clientX; by = e.clientY; } });
    kok.addEventListener('pointerup', function (e) {
      if (bx === null) { return; }
      var dx = e.clientX - bx, dy = e.clientY - by;
      bx = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) { git(sira + (dx < 0 ? 1 : -1)); planla(); }
    });
    kok.addEventListener('pointercancel', function () { bx = null; });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (g) { gorunur = g[0].isIntersecting; }).observe(kok);
    }
    if (azalt.addEventListener) { azalt.addEventListener('change', planla); }
    else if (azalt.addListener) { azalt.addListener(planla); }

    git(0);
    planla();
  })();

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
