// Semua angka yang boleh disetel ada di sini. Nilai awal adalah tebakan, tetapkan setelah uji di venue.
window.CONFIG = {
  shoutSeconds: 5,        // jendela teriak
  countdownSeconds: 3,    // hitung mundur 3-2-1
  lockSeconds: 0.6,       // jeda saat angka dikunci
  resultSeconds: 8,       // layar hasil (cukup lama agar sempat direkam)
  resultLockout: 2.5,     // detik pertama hasil: tepukan belum memulai putaran baru

  // pemetaan level: dBFS -> 0..100. Disetel ulang lewat kalibrasi operator (tombol O)
  defaultFloorDb: -55,
  defaultCeilDb: -10,
  // Skala bertingkat (lebih susah dari linear). Angka 0..100 dibagi 4 pita (0-25, 25-50, 50-75, 75-100).
  // bandFractions = berapa bagian rentang dB (lantai ke puncak) yang harus dicapai untuk menembus 0, 25, 50, 75, 100.
  // Linear murni = [0, .25, .5, .75, 1]. Makin besar angkanya, makin keras suara yang dibutuhkan.
  bandFractions: [0, 0.30, 0.55, 0.78, 1.0],
  floorOffsetDb: 3,       // lantai efektif dinaikkan: suara pelan tidak dihitung
  ceilOffsetDb: 4,        // puncak efektif dinaikkan: teriakan terbaik saat kalibrasi baru sekitar 90, bukan 100
  attackMs: 40,
  releaseMs: 400,

  // pita pose Hanoman (batas bawah tiap pita) + histeresis
  poseBands: [0, 25, 50, 75],
  poseHysteresis: 3,
  poseMinDwellMs: 250,

  // pemicu tepuk dua kali (5.4)
  clap: {
    enabled: true,
    minAbsDb: -38,        // ledakan harus lebih keras dari ini
    bgRatio: 3.5,         // dan sekian kali lebih keras dari latar
    jumpRatio: 1.8,       // lonjakan dibanding frame sebelumnya
    minHF: 0.30,          // rasio energi frekuensi tinggi (0..1), ciri tepukan
    decayCheckMs: 120,    // setelah ini energi harus turun
    decayRatio: 0.5,
    gapMinMs: 150,
    gapMaxMs: 800,
    quietAfterMs: 300,    // hening setelah tepukan kedua (tolak tepuk tangan ramai)
    refractoryMs: 1500
  },

  hashtag: '',            // isi nanti, contoh '#BengakBengok'. Kosong = tidak tampil. Bisa juga diisi di panel operator
  tiers: [
    { from: 0,   name: 'Bisik-bisik tetangga',  line: 'Baru pemanasan. Coba lagi, Hanoman belum dengar!' },
    { from: 20,  name: 'Suara arisan',          line: 'Mulai terdengar sampai teras. Naikkan lagi!' },
    { from: 40,  name: 'Penjual cilok',         line: 'Cilok, cilok! Kedengaran sampai ujung gang.' },
    { from: 60,  name: 'Tukang parkir',         line: 'Kiri, kiri, terus! Kedengaran sampai seberang jalan.' },
    { from: 80,  name: 'Bengak-bengok sejati',  line: 'Sejati! Satu RT pasti nengok.' },
    { from: 100, name: 'Satu kampung nengok',   line: 'TARGET TERCAPAI! Satu kampung nengok.' }
  ]
};
