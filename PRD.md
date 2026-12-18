# PRD: BENGAKBENGOK

Game web berbasis suara. Pemain berteriak ke mikrofon, TV portrait menampilkan satu angka 0 sampai 100 yang menunjukkan seberapa keras teriakannya.
Bagian dari seri game LOKACITA, dibuat sebagai alat produksi konten untuk kreator UGC.

| | |
|---|---|
| Versi dokumen | 0.10 (Rilis A dibuat di folder `app`, skala suara dibuat bertingkat dan lebih susah) |
| Arah desain | [DESIGN.md](DESIGN.md) v1.0 (dari pemilik, tidak saya ubah) |
| Tanggal | 2026-12-18 |
| Event | **19 Desember 2026 sampai 2 Januari 2027** (15 hari), venue semi outdoor, satu area dengan permainan lain |
| PC booth | AMD Ryzen 5 (seri dan GPU belum disebut), RAM 8 GB |
| Platform | Web, browser desktop di PC, tampil di **TV portrait 1080 x 1920**. Mikrofon tersambung langsung ke PC. Mobile tidak termasuk |
| Folder project | `D:\PROJECT\CODING\LOKACITA GAMES\BENGAKBENGOK` |
| Folder aset | `D:\PROJECT\CODING\LOKACITA GAMES\asset-all` (dipakai bersama antar game LOKACITA) |
| Project terkait | `KIJANG-KENCANARUN` (konvensi dokumen dan stack dibuat searah) |

Tanda **[ASUMSI]** berarti keputusan saya yang belum dikonfirmasi. Daftar pertanyaan terbuka ada di bagian 13.

---

## 1. Ringkasan

"Bengak-bengok" adalah bahasa Jawa untuk berteriak. Pemain berdiri di depan TV portrait, menghadap mikrofon, lalu berteriak sekeras mungkin. Layar menghitung naik secara langsung dari 0 dan berhenti di angka tertinggi yang dicapai, maksimal 100.

Satu aturan, satu angka, satu aksi. Tidak ada tutorial panjang dan tidak ada tombol yang perlu disentuh: pemain **menepuk tangan dua kali** di depan mikrofon untuk memulai, lalu berteriak.

**Keputusan pemilik (2026-12-17):**
- Judul tetap **BENGAKBENGOK**, pemain berteriak **sekeras mungkin**.
- Putaran dimulai dengan **tepuk tangan dua kali**, dideteksi dari spektrum suara yang masuk, tanpa model pembelajaran mesin (5.4). Ini menggantikan rencana kata "siap" (keputusan 2026-12-18).
- "UGC maker" berarti tamu event yang mencoba dan **merekam** (dengan ponsel mereka sendiri).
- Pose Hanoman ditentukan **hanya oleh level suara**, dengan empat pita yang disetujui (10.2).
- Perangkat: **TV portrait**, **mikrofon tersambung ke PC**.
- Merek dan tipe mikrofon **menyusul**. Aplikasi menyesuaikan diri dengan perangkat input yang ada di PC (5.2).
- PC booth **Ryzen 5, RAM 8 GB**. Event **19 Desember 2026 sampai 2 Januari 2027**, di venue **semi outdoor** yang dipakai bersama permainan lain (7, 12).
- Logo judul **BengakBengok** dibuat sementara oleh saya: `assets/logo/logo-judul-sementara.png` (10.1).

**Untuk UGC maker (keputusan pemilik):** game ini dipasang di event. Tamu mencoba, dan tamu atau teman mereka **merekam dengan ponsel sendiri**. Layar dirancang untuk **difilmkan**: momen teriak, angka yang naik, dan reaksi Hanoman adalah konten yang siap diunggah. Aplikasinya sendiri tidak merekam.

## 2. Tujuan dan Non-Tujuan

**Tujuan**
1. Satu putaran selesai dalam kurang dari 10 detik, dari berdiri sampai angka final.
2. Angka bereaksi cukup cepat sehingga pemain merasa suaranya langsung "mendorong" angka. Target latensi di bagian 7.
3. Tampilan portrait terbaca jelas di kamera HP yang merekam dari jarak 2 sampai 3 meter.
4. Berjalan stabil seharian di PC booth tanpa internet.
5. Hasil terasa adil: orang yang berteriak lebih keras mendapat angka lebih tinggi, tidak bisa diakali dengan mengetuk mikrofon.

**Non-tujuan (v1)**
- Multiplayer online, akun, login, backend.
- Pengenalan ucapan atau kata apa pun. Pemicu mulai adalah tepuk tangan, bukan ucapan. Yang diukur hanya **kekerasan suara** dan pola tepukan, bukan isi ucapan.
- Pengukuran SPL (desibel) sungguhan. Lihat 5.2: angka 0 sampai 100 adalah skala relatif, bukan alat ukur.
- Perekaman audio atau video oleh aplikasi.
- Versi mobile atau landscape.

## 3. Target Pengguna

| Segmen | Konteks | Kebutuhan |
|---|---|---|
| **Tamu event yang mencoba** (utama) | Antre, mencoba bergantian, ditonton orang lain | Langsung paham tanpa dijelaskan, tidak perlu menyentuh perangkat, mulai dengan satu kata |
| **Perekam (UGC maker)** (utama) | Tamu itu sendiri, teman, atau pengunjung lain yang merekam dengan ponsel dari depan layar, jarak 2 sampai 3 meter | Visual yang jelas di kamera ponsel, angka dan reaksi yang dramatis, momen yang bisa diulang sampai dapat take terbaik, layar tidak penuh elemen yang mengganggu |
| Operator booth | Menyalakan, mengatur, mereset | Kalibrasi cepat, tombol cadangan keyboard, tidak perlu coding |

Konsekuensi untuk produk: satu putaran harus mudah **diulang cepat** (antre dan take ulang), ada jeda yang cukup di layar hasil agar perekam sempat menangkap angka final, dan layar hasil terbaca jelas tanpa harus menyentuh apa pun.

## 4. Konsep Gameplay

### 4.1 Core loop

Layar tunggu → pemain **tepuk tangan dua kali** (atau operator menekan tombol) → hitung mundur singkat → **jendela teriak** (5 detik, bisa diatur) → angka dikunci → layar hasil → kembali ke layar tunggu.

### 4.2 Alur satu putaran

| Tahap | Durasi | Yang tampil | Yang terjadi |
|---|---|---|---|
| 1. Tunggu | Tak terbatas | Judul, ajakan "Tepuk 2x untuk mulai", skor tertinggi hari ini | Mikrofon aktif, mendeteksi dua tepukan |
| 2. Siap | ±2 detik | Dua tepukan terdeteksi (umpan balik visual), lalu hitung mundur 3-2-1 | Meter dikosongkan, tidak ada yang dihitung |
| 3. Teriak | 5 detik | Angka besar naik dan turun mengikuti suara | Meter langsung, peak dicatat |
| 4. Kunci | ±0,6 detik | Angka berhenti di peak, efek benturan | Peak final dikunci |
| 5. Hasil | ±5 detik | Angka final, tingkatan, kalimat reaksi, peringkat hari ini | Skor disimpan ke leaderboard lokal |

Total sekitar 12 sampai 14 detik. Durasi bisa diatur di berkas konfigurasi.

### 4.3 Pemicu mulai

Booth tanpa sentuhan, jadi pemicunya bukan tombol layar.

- **Pemicu utama (keputusan pemilik)**: pemain **tepuk tangan dua kali** di depan mikrofon di layar tunggu. Begitu terdeteksi, layar memberi tanda dan hitung mundur 3-2-1 dimulai. Cara kerjanya ada di 5.4.
- **Cadangan operator**: tombol Spasi atau Enter di keyboard memulai putaran dengan hitung mundur 3-2-1. Dipakai bila pengenalan kata gagal berulang atau ruangan terlalu bising.
- **Tombol MULAI** (dari DESIGN.md) tetap ada di layar tunggu sebagai cadangan dan untuk mode sentuh.
- **Batasan browser**: izin mikrofon dan pemutaran audio umumnya menuntut satu interaksi pengguna. Untuk booth tanpa sentuh, operator menekan satu tombol saat membuka sesi (atau browser kiosk dijalankan dengan izin otomatis). Setelah itu pemicu suara berjalan sendiri. Perlu diuji di PC booth.
- Risiko: penonton bertepuk dan memulai putaran orang lain, atau tepuk tangan ramai memicu salah. Mitigasi di 5.4 (hanya dua tepukan lalu hening, ambang level, mikrofon terarah) dan operator bisa memilih mode "tombol saja".

### 4.4 Angka dan tingkatan

Angka bulat 0 sampai 100. Selain angka, ada tingkatan teks supaya hasilnya punya bahasa yang bisa dikutip kreator di caption. **[USULAN, teks final menunggu pemilik]**

| Rentang | Tingkatan (contoh) |
|---|---|
| 0 sampai 19 | Bisik-bisik tetangga. "Baru pemanasan. Coba lagi, Hanoman belum dengar!" |
| 20 sampai 39 | Suara arisan. "Mulai terdengar sampai teras. Naikkan lagi!" |
| 40 sampai 59 | Penjual cilok. "Cilok, cilok! Kedengaran sampai ujung gang." |
| 60 sampai 79 | Tukang parkir. "Kiri, kiri, terus! Kedengaran sampai seberang jalan." |
| 80 sampai 99 | Bengak-bengok sejati. "Sejati! Satu RT pasti nengok." |
| 100 | Satu kampung nengok. "TARGET TERCAPAI! Satu kampung nengok." |

Skor 100 hanya muncul bila suara menyentuh batas atas kalibrasi, jadi 100 harus terasa langka tapi bisa dicapai. Saat 100 tercapai, layar menampilkan "TARGET TERCAPAI!" dan skor tidak naik lagi.

Nada teks tingkatan harus mendukung, bukan mengejek skor rendah (DESIGN.md: "playfully supportive regardless of outcome"). Tingkatan rendah dibuat lucu, bukan merendahkan.

### 4.5 Skor tertinggi

- Leaderboard hari ini (10 teratas) disimpan di `localStorage`, tanpa backend.
- Pemain tidak mengetik nama di layar sentuh. **[ASUMSI]** v1 menyimpan skor dengan nomor urut ("Penantang #14"). Nama atau akun IG dibahas di bagian 13.
- Operator bisa mereset leaderboard dengan kombinasi tombol khusus.

## 5. Pengukuran Suara (fitur inti)

### 5.1 Cara kerja

1. Ambil mikrofon lewat `getUserMedia` dengan **`echoCancellation`, `noiseSuppression`, dan `autoGainControl` semuanya dimatikan**. Kalau tidak dimatikan, browser menekan teriakan keras dan angka jadi datar.
2. Sambungkan ke Web Audio. Hitung **RMS** pada jendela pendek (±50 ms) di dalam AudioWorklet, ubah ke dBFS.
3. Petakan dBFS ke 0 sampai 100 memakai hasil kalibrasi (5.2).
4. Haluskan tampilan: naik cepat (attack ±40 ms), turun lambat (release ±400 ms), supaya angka terasa "bernyawa" tapi tidak bergetar.
5. Selama jendela teriak, catat **peak** dari nilai RMS (bukan sampel mentah). Peak inilah skor final.

### 5.2 Kalibrasi dan kejujuran angka

Browser tidak tahu sensitivitas mikrofon, jarak mulut, atau volume ruangan. Maka angka 0 sampai 100 adalah **skala relatif terhadap kalibrasi di lokasi**, bukan desibel sungguhan. Layar dan materi promosi **tidak boleh menyebut "dB" atau mengklaim akurasi ilmiah**.

Kalibrasi dua titik, dilakukan operator sekali per lokasi dan disimpan:

| Titik | Cara | Hasil |
|---|---|---|
| Lantai (0) | Ruangan dalam kondisi normal selama 3 detik | `noiseFloor` + margin kecil, di bawahnya dianggap 0 |
| Langit-langit (100) | Operator berteriak sekuat tenaga di jarak main yang ditentukan | `ceiling`, batas atas skala |

Rumus: `skor = clamp((dBFS - lantai) / (langit - lantai), 0, 1) * 100`, lalu pakai kurva sedikit melengkung (eksponen dapat diatur) agar rentang 40 sampai 90 lebih terasa daripada rentang bawah.

Layar kalibrasi adalah mode operator (tombol `C`), tidak tampil ke pemain.

**Mikrofon belum ditentukan, jadi aplikasi beradaptasi dengan input device yang ada:**
- Operator memilih mikrofon dari daftar input PC (F-08). Pilihan dan hasil kalibrasi disimpan **per perangkat** (`deviceId`). Mengganti mikrofon berarti kalibrasi ulang, bukan mengubah kode.
- Aplikasi tidak mengasumsikan jenis mikrofon (USB, XLR lewat audio interface, bawaan, kardioid, shotgun). Skala 0 sampai 100 dan deteksi tepukan dihitung dari kalibrasi di perangkat itu.
- Di mode operator, tampilkan status: perangkat aktif, laju sampel, apakah pemrosesan otomatis (echo, noise suppression, auto gain) berhasil dimatikan, dan peringatan bila sinyal clipping atau terlalu kecil.
- Bila perangkat tidak bisa mematikan pemrosesan otomatis, tampilkan peringatan: skor mungkin kurang adil dan deteksi tepukan kurang andal.

### 5.3 Keadilan dan pencegahan akal-akalan

| Masalah | Penanganan |
|---|---|
| Mengetuk atau meniup mikrofon | Deteksi transien: lonjakan sangat cepat tanpa energi yang bertahan ≥ 150 ms tidak dihitung sebagai peak |
| Mulut menempel ke mikrofon | Tandai jarak ideal di lantai (garis 40 sampai 60 cm). Pop filter pada mikrofon. Skala dikalibrasi pada jarak itu |
| Clipping | Bila sinyal mentok 0 dBFS, turunkan gain mikrofon di OS atau audio interface. Operator diberi peringatan saat kalibrasi |
| Suara penonton | Mikrofon kardioid atau shotgun yang mengarah ke pemain. Hanya jendela teriak yang dihitung |
| Umpan balik dari speaker TV | Efek suara **dimatikan selama jendela teriak** dan hanya diputar setelah angka dikunci |

### 5.4 Pemicu tepuk dua kali

**Keputusan pemilik (2026-12-18): kata "siap" diganti tepuk tangan dua kali, dideteksi dari spektrum suara yang masuk.** Rencana model kata kunci dan data latih dari voice generation dibatalkan.

Alasannya sederhana: tepukan adalah ledakan suara singkat dengan energi lebar di banyak frekuensi, sangat berbeda dari suara manusia, jadi bisa dikenali dengan analisis sinyal biasa. Tidak perlu data latih, tidak tergantung bahasa, logat, atau usia, tidak ada rekaman suara orang, dan tidak ada persetujuan rekaman yang harus diurus. Akurasinya tetap belum diketahui sampai diuji di perangkat booth.

**Cara kerja [USULAN, semua angka diatur di `config.ts` dan ditetapkan dari uji]**

| Langkah | Isi |
|---|---|
| 1. Analisis | Di AudioWorklet, hitung per frame pendek (±5 sampai 10 ms): energi, kenaikan energi mendadak (*onset*), dan spektrum lewat FFT |
| 2. Cari onset | Energi naik tajam di atas lantai kebisingan dengan margin yang bisa diatur |
| 3. Cek karakter spektrum | Tepukan: energi lebar sampai frekuensi tinggi (rasio energi di atas ±1 kHz terhadap total tinggi, pusat spektrum tinggi, spektrum relatif rata), dan meluruh cepat (puluhan sampai ±150 ms) |
| 4. Cari pasangan | Dua tepukan berjarak 150 sampai 800 ms. Tepukan kedua di luar jendela itu mengulang dari awal |
| 5. Cek hening | Setelah tepukan kedua harus ada hening singkat (±300 ms) tanpa tepukan ketiga. Tepuk tangan ramai yang terus berlanjut tidak memicu |
| 6. Picu | Kirim sinyal mulai, lalu jeda (*refractory*) agar tidak memicu ganda |

**Yang harus ditolak**

| Bunyi | Cara membedakan |
|---|---|
| Ketukan atau benturan pada mikrofon, tiupan | Energi dominan di frekuensi rendah (±di bawah 500 Hz), tanpa komponen tinggi |
| Suara manusia, tawa, teriakan | Harmonik dan pusat spektrum lebih rendah, onset tidak setajam dan peluruhan lebih lama |
| Musik dan bass dari speaker | Periodik dan dominan rendah. Musik di layar tunggu sebaiknya dimatikan atau dipilih yang minim transien (lihat bawah) |
| Tepuk tangan ramai atau banyak orang | Lebih dari dua tepukan beruntun, atau tepukan terus berlanjut setelah pasangan |
| Bunyi lain (pintu, gelas, langkah) | Tidak lolos cek spektrum dan pasangan. Uji di lokasi |

**Perilaku yang diminta**
- Hanya aktif di layar tunggu. Mati selama jendela teriak dan layar hasil, supaya teriakan atau tepuk tangan penonton tidak memicu putaran baru.
- Umpan balik visual langsung: ikon tepuk menyala setelah tepukan pertama, lalu tanda mulai setelah tepukan kedua. Bila tepukan kedua tidak datang dalam jendela, ikon kembali padam tanpa pesan galat.
- Level tepukan harus melampaui lantai kebisingan plus margin yang bisa diatur, agar tepukan jauh di belakang tidak ikut menghitung. Mikrofon terarah membantu.
- **Mode kalibrasi operator**: operator menepuk beberapa kali di posisi pemain. Aplikasi menyimpan level dan profil spektrum tepukan di mikrofon itu untuk menyesuaikan ambang (F-19).
- Anak-anak menepuk lebih pelan. Uji dengan tepukan lemah dan ambang yang bisa diturunkan.
- Kecepatan: dari tepukan kedua sampai tanda mulai tampil terasa instan. Target ≤ 150 ms [USULAN], diukur di prototipe.
- Musik dan efek suara di layar tunggu bisa masuk ke mikrofon dan menyerupai tepukan. Mitigasi: musik tunggu minim transien atau dimatikan, atau pemicu diberi *mute* singkat saat ada efek keras. Dipilih setelah uji.
- Gagal bukan kegagalan permainan: layar tetap menampilkan "Tepuk 2x untuk mulai", dan operator selalu bisa memulai dengan tombol cadangan.

**Yang belum bisa saya katakan**: seberapa andal deteksi ini di ruang event yang ramai. Itu dibuktikan di prototipe tahap 1b dengan mikrofon sungguhan, tepukan beragam (keras, pelan, satu tangan, jari), dan keramaian nyata. Tepukan oleh siapa pun di dekat mikrofon tetap bisa memulai putaran, karena sistem tidak membedakan orang.

### 5.5 Keselamatan

- Teriakan di jarak dekat bisa tidak nyaman bagi telinga. Tulis imbauan singkat di layar tunggu: "Jaga jarak, jangan menempel ke mikrofon".
- Tidak ada ajakan "makin keras makin baik" tanpa batas. Angka berhenti di 100.

## 6. Kebutuhan Fungsional

| ID | Kebutuhan | Prioritas |
|---|---|---|
| F-01 | Meminta izin mikrofon saat dibuka dan menampilkan status jelas bila ditolak atau tidak ada perangkat | Wajib |
| F-02 | Meter langsung menampilkan angka 0 sampai 100 selama jendela teriak | Wajib |
| F-03 | Angka final = peak selama jendela teriak, dikunci dan ditampilkan besar | Wajib |
| F-04 | Putaran dimulai ketika tepuk tangan dua kali terdeteksi, dengan cadangan tombol keyboard operator | Wajib |
| F-04a | Umpan balik visual langsung per tepukan, dan indikator "mendengarkan" di layar tunggu | Wajib |
| F-19 | Kalibrasi tepukan oleh operator untuk menyesuaikan ambang di mikrofon yang terpasang | Wajib |
| F-20 | Setelah PC restart atau browser tertutup, game terbuka lagi sendiri di layar tunggu dengan kalibrasi terakhir yang tersimpan, tanpa operator mengklik apa pun selain tombol izin mikrofon bila diminta | Wajib |
| F-05 | Kalibrasi dua titik (lantai dan langit-langit), tersimpan per lokasi | Wajib |
| F-06 | Tingkatan teks per rentang angka | Wajib |
| F-07 | Leaderboard harian lokal, 10 teratas, bisa direset operator | Wajib |
| F-08 | Memilih perangkat mikrofon dari daftar (mode operator) | Wajib |
| F-09 | Efek suara dan musik hanya diputar di luar jendela teriak | Wajib |
| F-10 | Layar kembali otomatis ke tunggu setelah hasil | Wajib |
| F-11 | Deteksi dan abaikan ketukan atau tiupan (5.3) | Wajib |
| F-12 | Mode "rekam-ramah": tampilan bersih tanpa elemen operator, rasio aman untuk crop 9:16 | Wajib |
| F-13 | Semua parameter (durasi, ambang, kurva, tingkatan teks, ambang pita pose) dalam satu berkas konfigurasi | Wajib |
| F-17 | Pose Hanoman berganti mengikuti pita level (10.2), dengan histeresis dan jeda minimum | Wajib |
| F-18 | Layar hasil bertahan cukup lama bagi perekam untuk menangkap angka final (lama diatur di konfigurasi, awal ±8 detik [USULAN]), lalu kembali otomatis ke tunggu | Wajib |
| F-14 | Kode QR atau akun resmi LOKACITA di layar hasil untuk ajakan tag | Opsional, lihat 13 |
| F-15 | Replay ringkas grafik gelombang suara pada layar hasil | Opsional |
| F-16 | Pemilihan tema visual per acara | Nanti |

## 7. Kebutuhan Non-Fungsional

| Area | Target |
|---|---|
| Latensi suara ke angka | ≤ 100 ms dari suara masuk sampai angka berubah di layar (target rekayasa, diukur di PC booth) |
| Frame rate | 60 fps di 1080 x 1920 sebagai target. Seri Ryzen 5 dan GPU belum diketahui (kemungkinan grafis terintegrasi), jadi angka ini belum terbukti. Turun ke 30 fps stabil bila terukur tidak sanggup, dan itu lebih baik daripada patah-patah |
| Beban PC | RAM 8 GB dibagi dengan Windows dan browser. Target pemakaian memori halaman game di bawah sekitar 1 GB [USULAN], aset gambar dikecilkan (10.1), efek berat (blur dan glow) dibuat sekali lalu disimpan, bukan dihitung tiap frame. Aplikasi lain di PC booth ditutup |
| Lingkungan | Semi outdoor: suhu dan debu, silau cahaya di TV, angin pada mikrofon, kebisingan permainan lain. Rincian di 12 |
| Stabilitas | Berjalan 8 jam tanpa restart dan tanpa kebocoran memori yang terlihat |
| Offline | Seluruh aset dimuat lokal, tidak butuh internet setelah build |
| Resolusi | Dirancang tetap 1080 x 1920, diskalakan ke layar portrait lain dengan rasio terjaga |
| Keterbacaan | Angka utama minimal 25% tinggi layar. Teks pendukung minimal 3% tinggi layar. Kontras teks memenuhi WCAG AA |
| Operator | Mode operator tidak tampil ke pemain, bisa dibuka dengan satu kombinasi tombol |
| Bahasa | Seluruh teks Bahasa Indonesia |
| Privasi | Audio hanya diproses di memori untuk menghitung level dan mendeteksi tepukan, tidak direkam, tidak dikirim ke mana pun. Tanpa model pembelajaran mesin dan tanpa layanan awan |

## 8. Desain Layar (TV portrait 1080 x 1920)

Arah visual diambil dari [DESIGN.md](DESIGN.md) (v1.0, milik pemilik) dan berlaku sebagai sumber utama untuk warna, huruf, bentuk komponen, dan tata letak. Bagian ini hanya merangkum apa yang dipakai di game ini. Bila ada beda dengan DESIGN.md, DESIGN.md yang menang untuk urusan visual. Beda yang menyangkut perilaku game ada di 8.3.

### 8.1 Sistem visual (dari DESIGN.md)

| Hal | Ketentuan |
|---|---|
| Gaya | Stiker kartun 2D, outline gelap 4 sampai 6 px pada ukuran rancangan, tombol bertepi bawah tebal, bayangan seperlunya |
| Latar | Biru kerajaan (`#0877F5`) dengan sinar radial biru lebih terang dan lengkung awan putih di tepi, terinspirasi panel awan di logo |
| Aksi utama | Emas (`#FFDA00`, terang `#FFF38A`, bayangan `#E6A500`). Dipakai untuk tombol, penanda peak, medali |
| Teks dan panel | Krem `#FFF7E7`, putih `#FFFFFF`, tinta `#21120F` |
| Aksen kecil | Pink `#FF21B8` hanya untuk perayaan, merah `#FF2445` hanya untuk galat dan berhenti (bukan zona "makin tinggi makin bahaya") |
| Huruf judul | Fredoka Bold atau sejenis yang bulat |
| Huruf isi | Nunito atau Nunito Sans 700 sampai 900 |
| Angka skor | Tebal, digit tabular, 150 sampai 200 px pada 1080 x 1920 |
| Ukuran lain | Judul 64 sampai 90 px, tombol 52 sampai 64 px, label 30 sampai 42 px, instruksi 32 sampai 40 px |
| Meter | Kapsul vertikal berisi segmen besar, bukan tanda skala kecil. Warna isi dari biru ke emas |

Nilai hex dan ukuran adalah usulan DESIGN.md, bukan standar merek yang sudah diukur. Font dibundel lokal (tidak dari CDN) supaya game tetap jalan offline.

### 8.2 Tata letak portrait

- Kanvas rancangan 1080 x 1920 (9:16), satu kolom, tanpa sidebar. Margin samping sekitar 5%.
- Logo di atas, kecil saat bermain (maks. ±45% lebar layar), lebih besar di layar tunggu. Logo dipakai utuh seperti aslinya, tanpa diwarnai ulang atau diubah proporsinya, dengan ruang kosong 8% di sekelilingnya.
- Urutan dari atas: logo, judul, hitung waktu, **angka level**, meter dan maskot (±40% tinggi layar), puncak ronde, tombol, teks bantu.
- **Satu titik fokus**: angka level dan waktu paling dominan. Maskot di separuh bawah di samping meter, tidak menutupi skala.
- Zona aman: elemen penting di 80% bagian tengah agar tidak terpotong crop 9:16 atau UI aplikasi sosial.
- Tidak ada hiasan di belakang digit skor.
- Gerak: meter naik halus, maskot memantul pelan, kilau kecil pada penanda peak, konfeti singkat setelah ronde. Hormati pengaturan *reduced motion*: guncangan dan partikel dimatikan, umpan balik status tetap ada. Tanpa kilat merah dan animasi terlalu cepat.
- Status tidak boleh hanya lewat warna: selalu ada ikon, isi meter, dan teks pendek.

### 8.3 Layar

| Layar | Isi |
|---|---|
| Tunggu | Logo, maskot Hanoman (pose level terendah, 10.2), judul BENGAKBENGOK, ajakan "Tepuk 2x untuk mulai", indikator mendengarkan, skor tertinggi hari ini, imbauan jarak, penjelasan singkat mikrofon |
| Siap | Aba-aba 3, 2, 1, MULAI! di tengah. Tidak ada skor yang dihitung. Tanpa bunyi keras, isyarat visual selalu ada |
| Teriak | Hitung waktu besar, angka level langsung, meter segmen, penanda puncak emas, maskot bereaksi, tombol berhenti |
| Hasil | "SKOR" dan angka final, maskot merayakan, tingkatan, kalimat pendukung, peringkat hari ini. Tombol MAIN LAGI dan MENU UTAMA |
| Operator (tersembunyi) | Pilih mikrofon, kalibrasi, level langsung dalam dBFS (diberi label sebagai level digital, bukan kebisingan ruangan), reset leaderboard, status |
| Galat | Izin ditolak, mikrofon tidak ada, perangkat terputus, tab pindah ke latar belakang: pesan dan tindakan khusus per kasus, bukan satu pesan umum |

Aturan dari DESIGN.md yang dipakai:
- Putaran yang terhenti di tengah (mikrofon putus, tab ditinggalkan, berhenti manual) diberi label **putaran terputus**, bukan skor 0 dan bukan skor palsu.
- Mikrofon dilepas setiap kali keluar dari sesi: selesai, galat, izin dicabut, atau tab di latar belakang. Tidak ada timer atau langganan yang tertinggal.
- Selama mikrofon aktif ada indikator "mikrofon aktif".
- Pernyataan privasi "tidak merekam atau menyimpan suara" hanya boleh tampil bila implementasinya memang begitu (lihat 7).
- Kalimat hasil bersifat mendukung apa pun skornya, misalnya "Seru banget! Terima kasih sudah ikut bermain."
- Tombol berupa elemen tombol sungguhan dengan nama aksesibel dan fokus terlihat, target sentuh minimal 48 x 48 px. Pembaca layar mendapat ringkasan statis, bukan setiap sampel yang berubah cepat. Hanya awal hitung mundur dan hasil akhir yang diumumkan.
- Setiap layar yang menampilkan data punya keadaan kosong (belum ada skor), memuat, dan galat.

### 8.4 Beda DESIGN.md dengan PRD ini

DESIGN.md ditulis untuk game bersorak yang lebih lembut, sedangkan PRD ini berangkat dari permintaan "teriak sekeras mungkin". Beda yang saya temukan dan cara menanganinya. Judul, arah teriak, dan cara memulai sudah **diputuskan pemilik pada 2026-12-17** (ditandai di kolom terakhir). Sisanya masih penanganan sementara:

| Hal | DESIGN.md | PRD ini | Penanganan sementara |
|---|---|---|---|
| Judul | ADU SORAK ("kerja judul") | BENGAKBENGOK (nama folder dan permintaan) | **Diputuskan:** **BENGAKBENGOK**. Teks "ADU SORAK" di DESIGN.md diganti saat implementasi |
| Arah suara | Bersorak sewajarnya, tidak mendorong makin keras | Teriak sekeras mungkin | **Diputuskan:** teriak sekeras mungkin. Pengaman yang tidak bertabrakan tetap dipakai: skor berhenti di 100, tidak ada zona merah, imbauan jarak, copy hasil yang mendukung. Teks DESIGN.md seperti "Bersorak sewajarnya" diganti nada teriak yang tetap ramah |
| Skor | Mencapai target (default 75) langsung dibatasi, tampil "TARGET TERCAPAI!" | Peak dipetakan ke 0 sampai 100, 100 adalah batas kalibrasi | Pakai peak 0 sampai 100. Ide "target tercapai" dipakai sebagai peristiwa visual saat skor menyentuh 100, bukan pembatas lebih awal |
| Durasi ronde | 5 detik, bisa diatur | ±3 detik | Pakai **5 detik** |
| Memulai | Tombol MULAI | Pemicu suara, tanpa sentuh | **Diputuskan:** dimulai dengan tepuk dua kali (5.4). Tombol MULAI dan keyboard tetap ada sebagai cadangan |
| Platform | Ponsel portrait dan kiosk portrait | TV portrait di booth | TV portrait tetap utama. Tata letak fluid agar tetap layak di 360 x 640 dan 390 x 844 |
| Kalibrasi | Cek suara sekitar 2 detik tiap sesi | Kalibrasi operator dua titik | Gabungkan: kalibrasi operator untuk lantai dan langit-langit, ditambah pembaruan lantai otomatis 2 detik saat layar tunggu |
| Nama maskot | Hanoman | Monyet bermahkota | Pakai **Hanoman** |
| Pose maskot | Lima pose menurut keadaan (siap, mendengarkan, bersemangat, perayaan, netral) | Belum ada | **Diputuskan:** pose menurut **level suara** saja, empat pita (10.2) |

Setiap layar yang menampilkan data harus punya keadaan kosong (belum ada skor), memuat, dan galat.

## 9. Arsitektur Teknis (usulan)

| Lapisan | Pilihan | Alasan |
|---|---|---|
| Bahasa dan build | TypeScript + Vite | Searah dengan KIJANG-KENCANARUN, hasil statis |
| Audio masuk | `getUserMedia` + Web Audio `AudioWorklet` | Hitung RMS di thread audio, latensi rendah |
| Pendeteksi tepukan | Analisis sinyal di AudioWorklet (energi, onset, spektrum FFT), tanpa ML, lihat 5.4 | Offline, tanpa merekam, tanpa data latih |
| Render | Canvas 2D atau PixiJS. Mulai dari Canvas 2D | Angka, meter, dan partikel sederhana, tidak perlu 3D |
| State | State machine: Memuat → Tunggu → Siap → Teriak → Kunci → Hasil, plus Operator dan Error | Alur linear dan pendek |
| Penyimpanan | `localStorage` untuk kalibrasi dan leaderboard | Tanpa backend |
| Distribusi | Build statis dibuka dari `localhost` di PC booth (mikrofon diizinkan di localhost tanpa HTTPS), layar penuh mode kiosk | Cocok untuk offline |

Struktur folder yang diusulkan:

```
BENGAKBENGOK/
├─ PRD.md
├─ index.html
├─ package.json / vite.config.ts
├─ public/
│  ├─ assets/
│  └─ audio/
└─ src/
   ├─ main.ts
   ├─ audio/        (mic, worklet RMS, kalibrasi, deteksi transien)
   ├─ game/         (state machine, peak, skor, tingkatan, leaderboard)
   ├─ render/       (angka, meter, efek)
   ├─ ui/           (layar tunggu, hasil, operator, error)
   └─ config.ts     (durasi, ambang, kurva, teks tingkatan)
```

## 10. Aset yang Dibutuhkan

### 10.1 Aset yang sudah ada (`asset-all\logo`)

Semua PNG RGBA dengan latar transparan.

| File | Ukuran | Isi | Rencana pemakaian |
|---|---|---|---|
| `Lokacita Monkey Mascot Logo.png` | 1536 x 1024 | Logo LOKACITA Vol.3, monyet putih bermahkota mengintip dari atas huruf, tagline "Satu Tempat Banyak Cerita", ada glow kuning | Layar tunggu (kecil, sebagai penanda seri) dan layar hasil. Bukan pengganti judul game |
| `Joyful Monkey King Party Sticker.png` | 1254 x 1254 | Kepala monyet menghadap depan, tertawa lebar, topi pesta dan konfeti | Maskot tengah pada layar tunggu, tingkatan tinggi dan skor 100 |
| `Laughing Crowned Monkey Sticker.png` | 1254 x 1254 | Kepala monyet miring, tertawa, topi pesta, konfeti | Variasi pose untuk tingkatan menengah dan transisi |

Catatan pemakaian:
- Maskot bernama **Hanoman** (sesuai DESIGN.md).
- Logo bertuliskan **LOKACITA Vol.3**, bukan BENGAKBENGOK. Judul game memakai **logo sementara** buatan saya (tabel di bawah), bukan logo final. Logo dipakai utuh, tanpa potong atau warna ulang.
- Logo memuat glow kuning dan biru. Latar biru kerajaan di DESIGN.md sudah cocok. Jangan taruh di atas latar terang, agar glow tidak hilang dan kontras terjaga.
- File 1 sampai 1,7 MB tiap gambar. Untuk layar 1080 x 1920 cukup diperkecil dan dikonversi ke WebP (target ±600 px sisi panjang untuk stiker). Sumber asli tetap disimpan utuh.
- Kedua stiker adalah **gambar diam**. Reaksi terhadap suara dibuat dengan transformasi kode (skala, goyang, rotasi kecil, pergantian pose), bukan animasi baru.
- Kedua stiker sama-sama tertawa dengan mulut terbuka. Keduanya dipakai untuk level tinggi (lihat 10.2).

### 10.2 Pose Hanoman mengikuti level

**Keputusan pemilik (2026-12-17):** pose Hanoman ditentukan **hanya oleh level suara**, bukan oleh keadaan permainan. Selama jendela teriak, pose berganti mengikuti level langsung yang sama dengan angka di layar. Di luar jendela teriak (tunggu, hasil, galat), pose mengikuti level terakhir yang berlaku: hasil memakai pose dari skor final, tunggu dan galat memakai pose level terendah.

Ini menggantikan lima pose berbasis keadaan di DESIGN.md. Empat pita di bawah **disetujui pemilik (2026-12-18)**. Ambang batasnya tetap bisa diatur di `config.ts` bila uji lapangan menunjukkan perlu digeser.

| Pita level | Pose Hanoman | Status aset |
|---|---|---|
| 0 sampai 24 | Netral tersenyum, mulut tertutup atau sedikit terbuka | **Belum ada**, perlu dibuat |
| 25 sampai 49 | Penasaran, tangan menangkup telinga atau mulut mulai terbuka | **Belum ada**, perlu dibuat |
| 50 sampai 74 | Bersemangat, tertawa miring | Bisa dari `Laughing Crowned Monkey Sticker` |
| 75 sampai 100 | Berseru gembira, tertawa lebar menghadap depan | Bisa dari `Joyful Monkey King Party Sticker` |

Aturan perpindahan pose:
- Pindah pita memakai histeresis kecil dan jeda minimum agar pose tidak berkedip saat level bergetar di batas pita.
- Perpindahan diberi gerak singkat (memantul atau membesar sebentar), bukan potong mendadak. Dengan *reduced motion*, pose berganti tanpa gerak tambahan.
- Pose tidak membawa makna status. Arti tetap lewat ikon dan teks pendek (8.2).

Tinggal dua pose yang perlu dibuat. Pose baru dibuat dengan cara seperti `KIJANG-KENCANARUN\PROMPT-POSE-KIJANG.md` (prompt per pose dengan gambar acuan stiker yang ada, PNG transparan, tanpa matte hitam, gaya sama dengan logo). Saya tidak membuatnya sebelum Anda setuju.

| Kebutuhan lain | Status |
|---|---|
| Judul atau logo BENGAKBENGOK | **Sementara ada**: `assets/logo/logo-judul-sementara.png` (PNG transparan 1900 x 1449, tulisan "Bengak" di atas "Bengok", Fredoka Bold emas dengan garis ink dan ekstrusi sesuai DESIGN.md, glow kuning sudah menyatu). Dibuat dari font Fredoka (lisensi OFL). Dipakai di atas latar biru, bukan latar terang. Logo final menyusul bila pemilik mau |
| Efek suara: aba-aba, benturan saat dikunci, per tingkatan | Perlu dicari atau dibuat. Sumber CC0 bisa memakai daftar di `KIJANG-KENCANARUN\SFX.md` sebagai titik awal |
| Musik latar layar tunggu | Opsional. Harus berhenti saat jendela teriak (5.3) |
| Font Fredoka dan Nunito | Dibundel lokal (cek lisensi, keduanya umumnya open source) |
| Latar: sinar radial dan lengkung awan putih | Dibuat dari kode atau SVG, ikuti panel awan di logo |

## 11. Metrik Keberhasilan

Belum ada data dasar, jadi tidak ada target angka yang saya karang. Yang diukur sejak hari pertama booth (lewat catatan lokal, tanpa data pribadi):

- Jumlah putaran per jam dan per hari.
- Persentase putaran yang berakhir di tiap tingkatan (menunjukkan apakah skala terlalu mudah atau terlalu sulit).
- Persentase putaran yang diulang pemain yang sama berturut-turut.
- Jumlah kali operator harus mengkalibrasi ulang.
- Jumlah unggahan bertanda akun LOKACITA, bila F-14 dipakai.

Tujuan skala: sebaran skor tidak menumpuk di satu tingkatan. Ambang evaluasi ditetapkan pemilik setelah uji coba pertama.

## 12. Risiko dan Mitigasi

| Risiko | Dampak | Mitigasi |
|---|---|---|
| Browser menekan suara keras (AGC, noise suppression aktif) | Angka datar, semua orang dapat skor mirip | Matikan ketiganya lewat constraint, uji di Chrome pada PC booth sebelum acara |
| Mikrofon berbeda dari saat kalibrasi | Skala bergeser | Kalibrasi ulang tiap lokasi dan perangkat, simpan per `deviceId` |
| Ruangan bising (event, musik) | Lantai naik, rentang menyempit | Mikrofon terarah, kalibrasi di jam ramai, mode "tombol saja" |
| Tepukan tidak terdeteksi, atau terdeteksi dari orang lain atau dari bunyi lain | Pemain bingung, antrean macet, atau putaran dimulai oleh penonton atau musik | Ambang level dan spektrum, aturan dua tepukan lalu hening, mikrofon terarah, kalibrasi operator, tombol cadangan, umpan balik visual yang jelas (5.4) |
| Venue semi outdoor, satu area dengan permainan lain | Lantai suara tinggi dan berubah-ubah, tepukan salah terdeteksi dari bunyi lain, teriakan pemain terdengar di game sebelah | Mikrofon dekat mulut dan terarah, kalibrasi di awal tiap hari dan saat tetangga booth berubah, tombol MULAI cadangan selalu tersedia, posisi booth dijauhkan dari speaker permainan lain bila bisa |
| Angin dan semburan udara pada mikrofon | Lonjakan palsu, skor tidak adil | Windscreen busa atau pop filter, penolak tiupan di 5.4 dan 5.3, kalibrasi saat angin biasa |
| Silau matahari atau lampu pada TV | Angka tidak terbaca di layar dan di rekaman ponsel | Kecerahan TV maksimal, TV diberi peneduh atau dipasang membelakangi cahaya, kontras tinggi sesuai DESIGN.md, uji di jam paling terang |
| Suhu, debu, hujan, dan listrik di venue semi outdoor | PC atau TV mati atau restart di tengah event | PC dan kabel di tempat teduh dan tertutup, UPS atau stabilizer bila ada, game memulihkan diri otomatis setelah restart (F-20), operator memantau |
| Event 15 hari tanpa jeda | Kebocoran memori atau panas membuat game lambat di hari ke sekian | Uji berjalan 8 jam sebelum event (7), jadwalkan restart harian oleh operator, catat log galat lokal |
| Umpan balik speaker ke mikrofon | Lonjakan palsu | Tidak ada suara dari TV selama jendela teriak, speaker menjauh dari mikrofon |
| Pemain memukul atau meniup mikrofon | Skor tidak adil | Deteksi transien (5.3), pop filter |
| Gangguan telinga atau kenyamanan | Keluhan pengunjung | Imbauan jarak, batas 100, tidak ada hadiah yang mendorong teriakan berlebih |
| Anak-anak bermain tanpa pendamping | Salah arah penggunaan | Operator memantau, jarak ditandai lantai |
| Akun media sosial pengunjung ditampilkan | Isu privasi | v1 tidak menampilkan nama atau akun orang, kecuali pemilik memutuskan lain dan ada persetujuan |

## 13. Keputusan dan Pertanyaan Terbuka

**Sudah diputuskan pemilik:**
- 2026-12-17: judul BENGAKBENGOK, teriak sekeras mungkin, UGC maker adalah tamu event yang mencoba dan merekam, pose Hanoman menurut level suara.
- 2026-12-18: TV portrait dengan mikrofon tersambung ke PC, empat pita pose disetujui.
- 2026-12-18 (PC dan lokasi): PC booth Ryzen 5 dengan RAM 8 GB. Event 19 Desember 2026 sampai 2 Januari 2027 di venue semi outdoor, bercampur dengan permainan lain.
- 2026-12-18 (rilis): game harus dirilis hari ini untuk testing. **Rilis A dibuat** (folder `app`, lihat `app\BACA-DULU.txt`): tombol dan tepuk 2x, ukur 0 sampai 100, hasil, papan skor lokal, panel operator, kalibrasi. Identitas leaderboard: **tidak ada** (Penantang bernomor). Hashtag diisi pemilik nanti lewat panel operator atau `config.js`. Hadiah offline diatur panitia, tidak ada fitur hadiah di aplikasi. Teks tingkatan dan kalimat reaksi ditulis saya (draft, boleh diubah di `config.js`). Dua pose baru: prompt ada di `PROMPT-POSE-HANOMAN.md`, gambarnya belum ada.
- 2026-12-18 (lebih susah, setelah uji): tahap level permainan **dibatalkan** karena bukan itu maksud pemilik. Yang diubah adalah pembacaan intensitas suara: skala 0 sampai 100 dibuat **bertingkat** (4 pita, makin tinggi makin banyak dB yang dibutuhkan) dan lantai serta puncak efektif dinaikkan. Satu teriakan yang sama sekarang menghasilkan angka lebih rendah, dan 100 butuh suara lebih keras dari teriakan terbaik saat kalibrasi. Parameternya `bandFractions`, `floorOffsetDb`, `ceilOffsetDb` di `app\config.js`. Angkanya tebakan, perlu disetel dari uji.
- 2026-12-18 (logo): logo judul sementara "BengakBengok" dibuat saya, bisa diganti kapan saja.
- 2026-12-18 (lebih baru): kata "siap" diganti **tepuk tangan dua kali**, dideteksi dari spektrum suara. Model kata kunci dan data latih voice generation dibatalkan. Merek dan tipe mikrofon menyusul, aplikasi menyesuaikan dengan perangkat input yang ada.

Pertanyaan yang jawabannya mengubah isi dokumen ini:

1. **Hashtag atau QR unggahan**. Diisi pemilik nanti (panel operator, kolom tagar).
2. **Dua pose Hanoman baru**. Gambarnya perlu dibuat dengan generator gambar memakai `PROMPT-POSE-HANOMAN.md`. Sampai itu ada, level 0 sampai 49 memakai pose tertawa miring.
3. **Seri Ryzen 5 dan versi Windows**. Hanya perlu bila ditemukan masalah kinerja saat uji.
4. **Merek mikrofon**. Menyusul. Pilih lewat panel operator lalu kalibrasi ulang.

## 14. Rencana Pengerjaan (usulan)

| Tahap | Isi | Hasil yang bisa dicoba |
|---|---|---|
| 0 | Jawab pertanyaan 1 dan 2 di bagian 13, siapkan PC dan mikrofon apa pun yang ada untuk prototipe | PRD v0.9 |
| 1a | Prototipe pengukuran: mikrofon → RMS → angka mentah di layar, uji di PC booth dengan mikrofon sungguhan | Angka bereaksi pada suara, latensi terukur |
| 1b | Prototipe pemicu tepuk dua kali (5.4): uji pada mikrofon yang sama dengan booth, tepukan beragam, ruang ramai dan musik event | Tingkat terdeteksi dan salah deteksi terukur, ambang awal ditetapkan |
| 2 | Kalibrasi dua titik, kurva, deteksi transien | Skala adil dan stabil |
| 3 | State machine satu putaran dan layar hasil | Putaran penuh bisa dimainkan |
| 4 | Desain visual portrait, efek, suara | Tampilan siap difilmkan |
| 5 | Mode operator, leaderboard, penanganan galat | Siap dipasang di booth |
| 6 | Uji lapangan dengan kamera HP, penyesuaian skala | Rilis v1.0 |

**Soal jadwal.** Event dimulai 19 Desember 2026, dan tahap 0 sampai 6 di atas tidak mungkin selesai sebelum hari pertama. Usulan rilis bertahap, urutan bisa diubah pemilik [USULAN]:

| Rilis | Isi | Syarat |
|---|---|---|
| A (paling cepat) | Tahap 1a dan 3 saja: mulai dengan tombol, ukur, tampilkan angka 0 sampai 100, hasil dan pose Hanoman dari dua stiker yang ada | Mikrofon sungguhan di PC booth dan satu kali kalibrasi di venue |
| B | Tahap 1b: pemicu tepuk dua kali, tombol tetap sebagai cadangan | Prototipe lolos uji di venue, bukan di ruang sepi |
| C | Tahap 2, 4, 5: kalibrasi lengkap, tampilan final, mode operator, leaderboard, dua pose baru | Jalan di sela event, pasang saat booth tutup |

Ini membuat tepuk dua kali tidak menahan peluncuran. Karena venue ramai dan terbuka, justru bagian ini yang paling berisiko.

Tahap 1 lebih dulu dari desain karena dua risiko terbesar proyek ini adalah **apakah pengukuran suara terasa adil di perangkat nyata** dan **apakah tepuk dua kali dikenali andal di ruang ramai**, bukan tampilannya.

## 15. Glosarium

| Istilah | Arti |
|---|---|
| Bengak-bengok | Berteriak (bahasa Jawa) |
| RMS | Akar rata-rata kuadrat, ukuran energi sinyal pada jendela waktu pendek |
| dBFS | Desibel relatif terhadap batas maksimum digital, 0 dBFS adalah mentok (clipping) |
| Pemicu tepuk dua kali | Dua tepukan tangan berjarak 150 sampai 800 ms di layar tunggu untuk memulai putaran |
| Onset | Lonjakan energi mendadak pada sinyal, ciri awal sebuah tepukan |
| Pita level | Rentang level suara (mis. 0 sampai 24) yang menentukan pose Hanoman |
| Spektrum (FFT) | Pembagian sinyal suara menurut frekuensi, dipakai membedakan tepukan dari suara lain |
| Peak | Nilai tertinggi dari RMS selama jendela teriak, dipakai sebagai skor |
| Lantai (noise floor) | Level suara latar saat tidak ada yang berteriak |
| Jendela teriak | Rentang 5 detik (bisa diatur) saat suara dihitung |
| UGC | User-generated content, konten buatan pengguna |
| Kiosk | Mode browser layar penuh tanpa bilah alamat, untuk perangkat publik |
