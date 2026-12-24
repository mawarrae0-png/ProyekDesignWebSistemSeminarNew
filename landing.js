    const fakultas = [
        { nama: "Fakultas Teknik dan Informatika", prodi: {
            "Teknik Sipil": [
                { judul: "Era Konstruksi Digital", tanggal: "2027-01-08", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/sipil.png" }
            ],
            "Teknik Informatika": [
                { judul: "Seminar Kecerdasan Buatan untuk Pemula", tanggal: "2027-01-15", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/infor.png" },
                { judul: "Workshop Pengembangan Web Modern", tanggal: "2027-01-18", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/infor2.png" }
            ],
            "Arsitektur": [
                { judul: "Arsitektur Era AI", tanggal: "2027-01-18", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/arsitek.png" }
            ],
            "Teknik Mesin": [
                { judul: "Otomasi Industri Cerdas", tanggal: "2027-01-11", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/mesin.png" }
            ],
            "Teknologi Pangan": [
                { judul: "Nutrisi Berbasis Teknologi", tanggal: "2027-01-25", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/tekpang.png" }
            ],
            "Teknik Elektro": [
                { judul: "Teknologi Semikonduktor Lokal", tanggal: "2027-01-21", waktu: "08.00 - 12.00 WIB", tempat: "Gedung Pusat Lt 7, Universitas PGRI Semarang", poster: "img/elektro2.png" }
            ]
        } }
    ];

    const BULAN = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
    const selFak = document.getElementById("fakultas");
    const listProdi = document.getElementById("prodi-list");
    const hasil = document.getElementById("hasil");
    let prodiAktif = "";

    function parseTgl(s) { const p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }

    selFak.innerHTML = '<option value="">-- Pilih Fakultas --</option>' +
        fakultas.map((f, i) => '<option value="' + i + '">' + f.nama + '</option>').join("");

    selFak.addEventListener("change", () => { prodiAktif = ""; tampilProdi(); tampilHasil(); });

    function tampilProdi() {
        listProdi.innerHTML = "";
        if (selFak.value === "") return;
        Object.keys(fakultas[selFak.value].prodi).forEach(nama => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "chip" + (nama === prodiAktif ? " aktif" : "");
            b.textContent = nama;
            b.onclick = () => { prodiAktif = nama; tampilProdi(); tampilHasil(); };
            listProdi.appendChild(b);
        });
    }

    function tampilHasil() {
        hasil.innerHTML = "";
        if (selFak.value === "") {
            hasil.innerHTML = '<div class="kosong">Pilih fakultas dan program studi untuk melihat seminar.</div>';
            return;
        }
        if (!prodiAktif) {
            hasil.innerHTML = '<div class="kosong">Sekarang pilih program studimu.</div>';
            return;
        }
        const daftar = fakultas[selFak.value].prodi[prodiAktif];
        hasil.innerHTML = '<div class="judul-hasil">' + prodiAktif + ' (' + daftar.length + ' seminar)</div>' +
            daftar.map((s, i) => {
                const d = parseTgl(s.tanggal);
                const poster = s.poster
                    ? '<img class="poster-s" src="' + s.poster + '" alt="Poster ' + s.judul + '" title="Klik untuk memperbesar" onerror="this.style.display=\'none\'">'
                    : '';
                return '<div class="kartu-s">' + poster +
                    '<div class="tgl"><b>' + d.getDate() + '</b>' + BULAN[d.getMonth()] + ' ' + d.getFullYear() + '</div>' +
                    '<div class="info"><h4>' + s.judul + '</h4>' +
                    '<p><span>Waktu:</span> ' + s.waktu + '</p>' +
                    '<p><span>Tempat:</span> ' + s.tempat + '</p>' +
                    '<button type="button" class="btn-daftar" data-daftar="prodi|' + prodiAktif + '|' + i + '">Daftar Sekarang</button></div></div>';
            }).join("");
    }

    const hariIni = new Date(); hariIni.setHours(0, 0, 0, 0);
    let mendatang = 0;
    fakultas.forEach(f => Object.values(f.prodi).forEach(arr => arr.forEach(s => { if (parseTgl(s.tanggal) >= hariIni) mendatang++; })));
    document.getElementById("stat-seminar").textContent = mendatang;

    selFak.value = "0";
    prodiAktif = "Teknik Informatika";
    tampilProdi(); tampilHasil();
    