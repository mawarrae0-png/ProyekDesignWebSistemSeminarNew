(function () {
  const OTOMATIS = true;   
  const JEDA = 3500;      
  
  const grid = document.getElementById('galeri-grid');
  let items = [], N = 0, dragJarak = 0;
  let lb = null;

  function pusatGrid() { return grid.getBoundingClientRect().left + grid.clientWidth / 2; }
  function pusatItem(el) { const r = el.getBoundingClientRect(); return r.left + r.width / 2; }

 
  function bangunLoop() {
    const asli = Array.from(grid.querySelectorAll('figure'));
    N = asli.length;
    const depan = document.createDocumentFragment(), belakang = document.createDocumentFragment();
    asli.forEach(el => {
      [depan, belakang].forEach(frag => {
        const c = el.cloneNode(true);
        c.setAttribute('aria-hidden', 'true');
        frag.appendChild(c);
      });
    });
    grid.insertBefore(depan, asli[0]);
    grid.appendChild(belakang);
    items = Array.from(grid.querySelectorAll('figure'));
  }

  function lebarSet() { return items[N].offsetLeft - items[0].offsetLeft; }
  function indeksTengah() { return Math.max(0, items.findIndex(el => el.classList.contains('tengah'))); }

  
  function lompatJikaPerlu() {
    const i = indeksTengah();
    if (i < N) { grid.scrollLeft += lebarSet(); return lebarSet(); }
    if (i >= 2 * N) { grid.scrollLeft -= lebarSet(); return -lebarSet(); }
    return 0;
  }

  function perbarui() {
    const c = pusatGrid();
    const langkah = items[0].offsetWidth + 20;
    let terdekat = items[0], jarakMin = Infinity;
    items.forEach(el => {
      const d = Math.abs(pusatItem(el) - c);
      const t = Math.min(d / langkah, 1);
      el.style.transform = 'scale(' + (1.12 - 0.32 * t).toFixed(3) + ')';
      el.style.filter = 'brightness(' + (1 - 0.5 * t).toFixed(2) + ')';
      el.style.zIndex = t < 0.5 ? 1 : 0;
      if (d < jarakMin) { jarakMin = d; terdekat = el; }
    });
    items.forEach(el => el.classList.toggle('tengah', el === terdekat));
  }

  function keTengah(el, halus) {
    grid.scrollTo({ left: grid.scrollLeft + pusatItem(el) - pusatGrid(), behavior: halus ? 'smooth' : 'auto' });
  }
  function pindah(arah) {
    const i = Math.min(items.length - 1, Math.max(0, indeksTengah() + arah));
    keTengah(items[i], true);
  }

  if (grid && grid.querySelector('figure')) {
    bangunLoop();

    let menekan = false, tunggu = false, idleTimer = null;
    grid.addEventListener('scroll', () => {
      if (!tunggu) {
        tunggu = true;
        requestAnimationFrame(() => { perbarui(); tunggu = false; });
      }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { if (!menekan) { perbarui(); lompatJikaPerlu(); } }, 150);
    }, { passive: true });
    window.addEventListener('resize', () => { keTengah(items[indeksTengah()], false); perbarui(); });

    // tombol panah & keyboard
    document.querySelector('.gal-prev').addEventListener('click', () => pindah(-1));
    document.querySelector('.gal-next').addEventListener('click', () => pindah(1));
    grid.addEventListener('keydown', ev => {
      if (ev.key === 'ArrowLeft') { ev.preventDefault(); pindah(-1); }
      if (ev.key === 'ArrowRight') { ev.preventDefault(); pindah(1); }
    });

    let mulaiX = 0, mulaiScroll = 0;
    grid.addEventListener('pointerdown', ev => {
      if (ev.pointerType !== 'mouse' || ev.button !== 0) return;
      menekan = true; dragJarak = 0; mulaiX = ev.clientX; mulaiScroll = grid.scrollLeft;
    });
    window.addEventListener('pointermove', ev => {
      if (!menekan) return;
      const dx = ev.clientX - mulaiX;
      dragJarak = Math.max(dragJarak, Math.abs(dx));
      if (dragJarak > 5) grid.classList.add('menyeret');
      if (grid.classList.contains('menyeret')) {
        grid.scrollLeft = mulaiScroll - dx;
        perbarui();
        mulaiScroll += lompatJikaPerlu();    
      }
    });
    window.addEventListener('pointerup', () => {
      if (!menekan) return;
      menekan = false;
      if (grid.classList.contains('menyeret')) {
        grid.classList.remove('menyeret');
        keTengah(items[indeksTengah()], true);  
      }
    });

    function awal() { keTengah(items[N + Math.min(2, N - 1)], false); perbarui(); }
    awal();
    window.addEventListener('load', awal);

    if (OTOMATIS && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      let tertahan = false, terlihat = false;
      const wrap = grid.parentElement;
      wrap.addEventListener('mouseenter', () => { tertahan = true; });
      wrap.addEventListener('mouseleave', () => { tertahan = false; });
      grid.addEventListener('focusin', () => { tertahan = true; });
      grid.addEventListener('focusout', () => { tertahan = false; });
      let timerSentuh = null;
      grid.addEventListener('touchstart', () => { tertahan = true; clearTimeout(timerSentuh); }, { passive: true });
      grid.addEventListener('touchend', () => { clearTimeout(timerSentuh); timerSentuh = setTimeout(() => { tertahan = false; }, 4000); }, { passive: true });
      new IntersectionObserver(es => { terlihat = es[0].isIntersecting; }, { threshold: 0.3 }).observe(grid);
      setInterval(() => {
        const lightboxBuka = lb && !lb.hidden;
        if (tertahan || !terlihat || menekan || lightboxBuka || document.hidden) return;
        pindah(1);
      }, JEDA);
    }
  }


  lb = document.getElementById('lightbox');
  if (!lb) return;
  const img = lb.querySelector('img'), cap = lb.querySelector('p');

  function buka(src, alt, teks) {
    img.src = src; img.alt = alt || '';
    cap.textContent = teks || '';
    lb.hidden = false;
  }
  const tutup = () => { lb.hidden = true; img.src = ''; };

  document.addEventListener('click', ev => {
    if (!lb.hidden) return;
    const poster = ev.target.closest('.poster-s');
    if (poster) {
      const judul = poster.closest('.kartu-s').querySelector('h4');
      return buka(poster.src, poster.alt, judul ? judul.textContent : '');
    }
    const fig = ev.target.closest('#galeri-grid figure');
    if (fig) {
      if (dragJarak > 5) { dragJarak = 0; return; }       
      if (!fig.classList.contains('tengah')) return keTengah(fig, true);  
      const g = fig.querySelector('img');
      if (!g || g.style.display === 'none') return;
      const c = fig.querySelector('figcaption');
      buka(g.src, g.alt, c ? c.textContent : '');
    }
  });
  lb.addEventListener('click', tutup);
  document.addEventListener('keydown', ev => { if (ev.key === 'Escape' && !lb.hidden) tutup(); });
})();
