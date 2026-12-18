# BENGAKBENGOK

Game web berbasis suara dari seri LOKACITA GAMES. Pemain berteriak ke mikrofon, TV portrait (1080 x 1920) menampilkan angka 0 sampai 100 yang menunjukkan seberapa keras teriakannya. Putaran dimulai dengan tepuk tangan dua kali.

Angka adalah indeks relatif hasil kalibrasi operator, bukan dB SPL.

## Menjalankan

Butuh Node.js atau Python di PC, dan Chrome.

```
app\MULAI-BOOTH.bat
```

Petunjuk operator (kalibrasi, panel, tombol) ada di [app/BACA-DULU.txt](app/BACA-DULU.txt). Semua angka yang bisa disetel ada di [app/config.js](app/config.js).

## Isi

- `app/` game (HTML, JavaScript tanpa build, Canvas 2D, Web Audio)
- `PRD.md` dokumen kebutuhan produk
- `DESIGN.md` arah desain visual
- `PROMPT-POSE-HANOMAN.md` prompt untuk dua pose maskot yang belum dibuat
- `assets/logo/` logo judul sementara

## Status

Rilis awal, baru diuji di mikrofon palsu dan data sintetis. Keandalan deteksi tepukan dan kalibrasi skala di venue nyata belum terbukti.

## Lisensi dan aset

Font Fredoka dan Nunito memakai lisensi SIL Open Font License. Maskot dan logo LOKACITA adalah milik LOKACITA, tidak ikut dilisensikan untuk dipakai ulang. Kode belum diberi lisensi.
