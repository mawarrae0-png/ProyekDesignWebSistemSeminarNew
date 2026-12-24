(function () {
  const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
  const KEY = 'seminar_kel8_pendaftaran_web';
  const e = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const form = document.getElementById('form-daftar');
  if (!form) return;
  const selSem = document.getElementById('daftar-seminar');
  const selProdi = document.getElementById('daftar-prodi');
  const ringkas = document.getElementById('seminar-ringkas');
  const info = document.getElementById('daftar-info');

  function tglIndo(iso) {
    const [y, m, d] = iso.split('-');
    return parseInt(d, 10) + ' ' + BLN[parseInt(m, 10) - 1] + ' ' + y;
  }

  const semua = {};      
  const grup = [];      
  const prodiNama = [];

  fakultas.forEach(f => Object.keys(f.prodi).forEach(prodi => {
    prodiNama.push(prodi);
    const items = [];
    f.prodi[prodi].forEach((s, i) => {
      const id = 'prodi|' + prodi + '|' + i;
      semua[id] = { id, judul: s.judul, tanggal: s.tanggal, waktu: s.waktu, tempat: s.tempat };
      items.push(id);
    });
    if (items.length) grup.push({ nama: prodi, items });
  }));

  selSem.innerHTML = '<option value="">-- Pilih seminar --</option>' + grup.map(g =>
    '<optgroup label="' + e(g.nama) + '">' + g.items.map(id =>
      '<option value="' + e(id) + '">' + e(semua[id].judul) + ' (' + tglIndo(semua[id].tanggal) + ')</option>').join('') + '</optgroup>').join('');
  selProdi.innerHTML = '<option value="">-- Pilih program studi --</option>' +
    prodiNama.map(p => '<option value="' + e(p) + '">' + e(p) + '</option>').join('') +
    '<option value="Lainnya">Lainnya</option>';

  function tampilRingkas() {
    const s = semua[selSem.value];
    if (!s) { ringkas.hidden = true; return; }
    ringkas.hidden = false;
    ringkas.innerHTML = '<b>' + e(s.judul) + '</b><br>Tanggal: ' + tglIndo(s.tanggal) +
      '<br>Waktu: ' + e(s.waktu) + '<br>Tempat: ' + e(s.tempat);
  }
  selSem.addEventListener('change', tampilRingkas);

  
  document.addEventListener('click', ev => {
    const btn = ev.target.closest('[data-daftar]');
    if (!btn || !semua[btn.dataset.daftar]) return;
    selSem.value = btn.dataset.daftar;
    clearError('seminar');
    info.hidden = true;
    tampilRingkas();
    document.getElementById('pendaftaran').scrollIntoView({ behavior: 'smooth' });
    selSem.classList.remove('flash'); void selSem.offsetWidth; selSem.classList.add('flash');
    setTimeout(() => {
      const kosong = ['daftar-nama', 'daftar-email', 'daftar-telp', 'daftar-prodi'].map(id => document.getElementById(id)).find(el => !el.value);
      if (kosong) kosong.focus({ preventScroll: true });
    }, 700);
  });

  const RE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const RE_TELP = /^(\+62|62|0)\d{9,13}$/;
  const field = n => form.elements[n];
  const errBox = n => form.querySelector('.err[data-for="' + n + '"]');
  function setError(n, msg) { field(n).classList.add('invalid'); errBox(n).textContent = msg; }
  function clearError(n) { field(n).classList.remove('invalid'); errBox(n).textContent = ''; }

  function simpanDaftar() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (x) { return []; } }

  function validasi(v) {
    const er = {};
    if (!v.nama) er.nama = 'Nama wajib diisi.';
    else if (v.nama.length < 3) er.nama = 'Nama minimal 3 karakter.';
    if (!v.email) er.email = 'Email wajib diisi.';
    else if (!RE_EMAIL.test(v.email)) er.email = 'Format email tidak valid (contoh: nama@gmail.com).';
    if (!v.telp) er.telp = 'Nomor telepon wajib diisi.';
    else if (!RE_TELP.test(v.telp)) er.telp = 'Nomor telepon tidak valid, gunakan angka saja (contoh: 081234567890).';
    if (!v.prodi) er.prodi = 'Program studi wajib dipilih.';
    if (!v.seminar) er.seminar = 'Silakan pilih seminar.';
    else if (simpanDaftar().some(r => r.seminar === v.seminar && r.email.toLowerCase() === v.email.toLowerCase()))
      er.seminar = 'Email ini sudah terdaftar di seminar tersebut.';
    return er;
  }

  ['nama', 'email', 'telp', 'prodi', 'seminar'].forEach(n =>
    field(n).addEventListener('input', () => clearError(n)));

  form.addEventListener('submit', ev => {
    ev.preventDefault();
    info.hidden = true;
    const v = {};
    ['nama', 'email', 'telp', 'prodi', 'seminar'].forEach(n => v[n] = field(n).value.trim());
    const er = validasi(v);
    ['nama', 'email', 'telp', 'prodi', 'seminar'].forEach(n => er[n] ? setError(n, er[n]) : clearError(n));
    const first = Object.keys(er)[0];
    if (first) { field(first).focus(); return; }

    const data = simpanDaftar();
    data.push({ nama: v.nama, email: v.email, telp: v.telp, prodi: v.prodi, seminar: v.seminar, seminar_judul: semua[v.seminar].judul, waktu: new Date().toISOString() });
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (x) { /* abaikan */ }

    info.hidden = false;
    info.innerHTML = '<b>Pendaftaran Anda berhasil!</b> Terima kasih telah mendaftar.<br>' +
      '<span style="font-weight:500">Tiket seminar akan otomatis terkirim ke email Anda.</span>';
    form.reset();
    ringkas.hidden = true;
  });
})();
