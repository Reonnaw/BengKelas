<p align="center">
  <img src="app/icon.svg" width="112" alt="Logo BengKelas: huruf B dari pelat baja dengan garis ukur dan mur kuning">
</p>

<h1 align="center">BengKelas</h1>

<p align="center">Bongkar motor tanpa antre alat praktik.</p>

<p align="center">
  <a href="https://bengkelas.naithef.my.id"><strong>Buka situsnya</strong></a> ·
  <a href="#tampilan">Tampilan</a> ·
  <a href="#mencoba-dengan-akun-juri">Akun juri</a> ·
  <a href="#menjalankan-di-komputer-sendiri">Cara menjalankan</a> ·
  <a href="#cara-kerjanya">Cara kerjanya</a>
</p>

![Beranda BengKelas dengan motor matic 3D dan tombol untuk mulai kasus](docs/beranda.webp)

BengKelas adalah aplikasi web untuk latihan servis sepeda motor. Siswa SMK membongkar rem cakram dalam 3D, membaca sendiri skala alat ukurnya, membuktikan diagnosis, mengganti part yang rusak, lalu memasangnya lagi. Server mencatat dan menilai setiap langkah, jadi guru tahu di langkah mana tiap siswa salah.

Dibuat oleh Tim Puding Ngawi Barat, Universitas Negeri Surabaya, untuk lomba Web Development ITC 9.0.

## Yang bisa dilakukan

Tanpa akun:

- Mempelajari part motor matic, motor manual, dan motor kopling. Ada 8 sistem dan 67 part yang bisa diputar, diurai, dan dibaca fungsinya.
- Berlatih membongkar tiap sistem sesuai urutan, lalu menguji ingatan lewat kuis tugas part.

Siswa:

- Mengerjakan tiga kasus rem depan, satu untuk tiap jenis motor. Keluhannya mirip, jadi penyebabnya hanya ketemu dengan mengukur dan memeriksa. Angka di jangka sorong dan mikrometer dibaca sendiri oleh siswa. Kalau kasusnya diulang, penyebab dan ukurannya berganti.
- Melihat skor tiap percobaan beserta alasan nilainya. Kalau diagnosis atau part yang diganti salah, bentuk part sebelum dan sesudah diganti bisa dibandingkan dalam 3D.

Guru:

- Membuat kelas dan akun siswa. Username dan kata sandinya dibuatkan, dan kata sandi yang lupa bisa diganti. Siswa juga bisa dipindah ke kelas lain atau dihapus.
- Melihat kesalahan yang paling banyak dibuat di kelas dan skor tiap siswa.
- Memutar ulang langkah seorang siswa satu per satu, termasuk langkah yang ditolak.

Di HP yang tidak kuat memuat 3D, tombol 2D di bawah model menggantinya dengan gambar. Semua kasus tetap bisa dikerjakan sampai selesai.

## Tampilan

Nama siswa dan skor di gambar berikut adalah data contoh.

| Bongkar | Ukur |
| --- | --- |
| ![Ruang praktik saat bodi kaliper dilepas terlalu awal](docs/bongkar.webp) | ![Jangka sorong menempel di kampas luar dan skalanya tampil di panel](docs/ukur.webp) |
| Langkah yang salah urutan ditolak, dan alasannya langsung muncul. | Siswa membaca sendiri skala alat ukurnya, lalu menulis hasilnya. |

| Belajar part | Tinjau langkah siswa |
| --- | --- |
| ![Motor kopling tembus pandang dengan sistem yang bisa dipilih](docs/sistem-motor.webp) | ![Daftar langkah siswa di samping model rem](docs/tinjau.webp) |
| Bodi motor dibuat tembus pandang, jadi letak tiap sistem terlihat. | Guru memutar ulang langkah siswa, termasuk yang ditolak. |

Ringkasan kelas untuk guru:

![Halaman kelas dengan rata-rata skor untuk tiap motor](docs/kelas.webp)

Di HP:

| Daftar kasus | Praktik 3D | Praktik 2D |
| --- | --- | --- |
| <img src="docs/hp-kasus.webp" width="240" alt="Daftar kasus di HP"> | <img src="docs/hp-praktik-3d.webp" width="240" alt="Ruang praktik dengan model 3D di HP"> | <img src="docs/hp-praktik-2d.webp" width="240" alt="Ruang praktik dengan gambar 2D di HP"> |

## Alur satu kasus

1. **Bongkar.** Siswa melepas part sesuai urutan.
2. **Ukur.** Siswa memilih alat, membaca skalanya, dan memeriksa part lain dengan tangan.
3. **Diagnosis.** Siswa memilih kerusakan dan menunjuk temuan yang membuktikannya. Tanpa temuan, diagnosis tidak bisa dikirim.
4. **Ganti.** Siswa mengganti part yang rusak saja.
5. **Pasang.** Siswa memasang semuanya lagi dengan urutan terbalik, lalu skornya keluar.

| Bagian skor | Maksimal | Cara menghitung |
| --- | --- | --- |
| Diagnosis | 40 | Penyebab benar 24, bukti benar 16. Tiap bukti yang salah mengurangi 8 dari nilai bukti |
| Urutan kerja | 25 | Tiap langkah yang ditolak mengurangi 5 |
| Pengukuran | 20 | Alatnya harus tepat dan skalanya terbaca benar |
| Ketepatan part | 15 | Tiap part yang terlewat atau tidak perlu diganti mengurangi 5 |

## Mencoba dengan akun juri

Kata sandinya ada di formulir pengumpulan karya.

| Akun | Peran | Isi awal |
| --- | --- | --- |
| `juri1`, `juri2`, `juri3` | Siswa | Satu kasus selesai dua kali, satu setengah jalan, satu belum dibuka |
| `juri-guru` | Guru | Kelas contoh berisi pekerjaan siswa contoh, Kelas juri berisi pekerjaan ketiga juri |

1. Masuk sebagai `juri1`, lalu kerjakan kasus motor kopling sampai skornya keluar.
2. Keluar, lalu masuk sebagai `juri-guru`. Buka Kelas juri, dan pekerjaan tadi sudah ada di sana.
3. Tekan skor Juri 1 untuk memutar ulang langkahnya.

Siswa Contoh dan pekerjaannya adalah data contoh, bukan hasil uji coba di sekolah.

## Teknologi

| Bagian | Yang dipakai |
| --- | --- |
| Halaman dan server | Next.js 16 (App Router dan Server Actions), React 19, TypeScript |
| Tampilan | Tailwind CSS 4 |
| Model 3D | three.js dan React Three Fiber |
| Data | PostgreSQL dan Prisma 7 |
| Login | Auth.js (`next-auth`) dengan kata sandi yang di-hash |
| Hosting | Vercel untuk situs, Supabase untuk basis data. Keduanya di Singapura, supaya langkah siswa cepat tersimpan |

## Menjalankan di komputer sendiri

Yang diperlukan: Node.js 24, pnpm 10, dan PostgreSQL.

```bash
git clone https://github.com/Reonnaw/BengKelas.git
cd BengKelas
pnpm install
cp .env.example .env
```

Isi `.env` sesuai keterangan di dalamnya, lalu:

```bash
pnpm exec prisma migrate deploy   # membuat tabel
pnpm db:seed                      # mengisi kasus, akun, dan pekerjaan contoh
pnpm dev
```

Buka <http://localhost:3000>, lalu masuk sebagai `siswa1` atau `guru1` dengan kata sandi dari `SEED_PASSWORD`.

| Perintah | Kegunaan |
| --- | --- |
| `pnpm test` | Menguji aturan bongkar pasang, penilaian, kasus, dan data contoh |
| `pnpm lint` | Memeriksa gaya penulisan kode |
| `pnpm typecheck` | Memeriksa tipe TypeScript |
| `pnpm build` lalu `pnpm start` | Menjalankan versi produksi |

## Susunan kode

```text
app/
  _landing/    cerita bongkar rem di beranda
  belajar/     materi part per motor dan sistem
  kasus/       daftar kasus siswa
  praktik/     ruang praktik
  hasil/       skor siswa
  guru/        ringkasan kelas, akun siswa
  tinjau/      putar ulang langkah siswa
components/
  models/      bentuk 3D tiap sistem dan motor
  viewer/      kanvas 3D, kamera, dan gambar 2D
lib/           aturan servis, penilaian, materi, akses data, dan tesnya
prisma/        skema, migrasi, kasus, dan data contoh
public/        gambar motor dan gambar 2D tiap sistem
docs/          tangkapan layar untuk README ini
```

## Cara kerjanya

- **Penilaian terjadi di server.** Browser hanya mengirim langkah yang dicoba siswa. Aturan urutannya ada di `lib/brake.ts` dan `lib/practice.ts`, penilaiannya di `lib/scoring.ts`. Posisi skala dikirim setelah alat ukurnya menempel, dan bacaan siswa boleh meleset satu garis. Tebal kampas di model 3D dibulatkan per 0,5 mm, jadi angka persisnya tetap harus diukur. Jawaban kasus dikirim setelah kasusnya selesai.
- **Keadaan rem dihitung dari catatan langkah.** Ruang praktik, penilaian, dan halaman tinjau memakai fungsi yang sama, `replaySteps`. Trigger di basis data menolak perubahan pada langkah yang sudah tercatat.
- **Kasus adalah data.** Kasus baru ditulis di `prisma/cases.ts`. Tesnya memastikan kasus itu bisa mencapai skor penuh. Tiap motor punya empat kasus dengan keluhan yang sama dan penyebab berbeda. `lib/pick-case.ts` memilih salah satunya setiap kali siswa memulai.
- **Guru hanya melihat kelasnya sendiri.** Halaman kelas, halaman tinjau, dan aksi mengelola siswa menyaring data menurut guru yang masuk. Aturannya ada di `lib/classrooms.ts` dan `lib/attempts.ts`.
- **Percobaan login dibatasi.** Setelah 10 kali gagal dalam 10 menit, username itu ditolak dari alamat IP yang sama. Dari alamat lain, username itu tetap bisa masuk. Aturannya ada di `lib/login-limit.ts`.
- **Model 3D disusun lewat kode.** Bentuknya ada di `components/models`, tanpa aset unduhan. Gambar 2D dirender dari model yang sama.

## Memperbarui situs

Isi `DATABASE_URL` dengan alamat basis data situs, lalu kerjakan berurutan:

1. `pnpm exec prisma migrate deploy`. Kode baru membaca tabel dan kolom baru. Kalau migrasinya belum jalan, tidak ada yang bisa login.
2. Terbitkan kode barunya, lalu tunggu sampai tayang.
3. `pnpm db:seed`. Kode lama belum mengenal kasus baru, jadi isinya menyusul setelah kode baru tayang.

`pnpm db:seed` aman diulang. Kasus dan akun contoh diperbarui, sedangkan pekerjaan yang sudah tercatat dibiarkan. Akun juri hanya dibuat kalau `JUDGE_PASSWORD` diisi.

## Menjaga basis data tetap menyala

Supabase paket gratis menghentikan basis data yang sepi selama seminggu. Supaya itu tidak terjadi, <https://cron-job.org> memanggil `/api/cron` sekali sehari, dan alamat itu membaca satu tabel.

1. Isi `CRON_SECRET` di Vercel, lalu terbitkan ulang situsnya.
2. Di cron-job.org, buat cronjob ke `https://bengkelas.naithef.my.id/api/cron` dengan metode GET, sekali sehari.
3. Di tab Advanced, tambahkan header `Authorization` berisi `Bearer ` diikuti nilai `CRON_SECRET`.

Jawaban 200 berarti basis data terbaca, 401 berarti kuncinya salah, dan 500 berarti basis data tidak bisa dibuka.

## Batasan

- Ukuran, batas servis, dan urutan bongkar yang ditandai `BELUM DIVERIFIKASI` belum dicek ke buku servis. Jangan dipakai untuk menyervis motor asli.
- Akun guru masih dibuat oleh pengelola.
- Selama praktik, hanya kampas yang terlihat aus, dan hanya di model 3D. Kerusakan part lain baru digambar di halaman hasil. Gambar 2D sama di semua kasus.
- Aplikasi memerlukan internet.
