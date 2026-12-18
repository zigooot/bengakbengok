# Prompt pose Hanoman (2 pose yang belum ada)

Dibutuhkan dua pose agar empat pita level lengkap (PRD 10.2). Saya tidak punya alat pembuat gambar yang bisa menjaga wajah karakter tetap sama dengan stiker yang ada, jadi pose ini dibuat lewat generator gambar pilihan Anda dengan **gambar acuan** dari `asset-all\logo`.

Cara pakai: unggah **kedua stiker** sebagai acuan, tempel prompt, minta PNG transparan. Hasilnya simpan sebagai:

| Pita level | Nama file (taruh di `app\img\`) |
|---|---|
| 0 sampai 24 | `pose-0.webp` |
| 25 sampai 49 | `pose-1.webp` |

Konversi PNG ke WebP: `python -c "from PIL import Image; im=Image.open('x.png').convert('RGBA'); im.thumbnail((700,700)); im.save('pose-0.webp',quality=88)"`. Game memuat file itu otomatis. Selama belum ada, game memakai pose tertawa miring sebagai pengganti.

## Gaya (sama untuk keduanya)
Kepala monyet putih berjanggut tebal, mahkota emas dengan permata merah, topi pesta bergaris merah kuning, telinga merah muda, konfeti kecil. Gaya stiker kartun bersih, garis luar tebal warna cokelat tua, warna cerah dan datar dengan sedikit gradasi, persis stiker acuan. Kepala dan bahu atas saja. Latar transparan, tanpa matte hitam, tanpa teks. Kanvas persegi 1254 x 1254, kepala di tengah dengan ruang kosong di tepi.

## Pose 0 (level 0 sampai 24): tenang
Wajah sama dengan stiker acuan. Menghadap depan, tersenyum kecil dengan mulut tertutup, mata terbuka ramah dan sedikit mengantuk, alis santai. Konfeti lebih sedikit dari stiker acuan. Kesan: menunggu, santai.

## Pose 1 (level 25 sampai 49): penasaran
Wajah sama dengan stiker acuan. Kepala sedikit miring, satu tangan menangkup telinga (seolah memasang telinga), mata membesar, mulut terbuka kecil membentuk huruf "o". Alis terangkat. Kesan: mulai tertarik, "kok pelan?".

## Larangan
Jangan mengubah mahkota, topi, atau warna bulu. Jangan menambah tulisan. Jangan memakai latar. Jangan menambah anggota tubuh selain satu tangan pada pose 1.
