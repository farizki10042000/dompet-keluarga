# Dompet Keluarga

Aplikasi web keuangan keluarga: bagi gaji ke pos-pos, skor kesehatan dan saran otomatis, tagihan, tabungan, investasi, simulasi, dan struktur rekening. Bisa dipasang seperti aplikasi di HP.

Semua gratis:
- **GitHub Pages** untuk menaruh aplikasinya.
- **Firebase** (Google) untuk login dan database yang sinkron di HP dan laptop.
- **GitHub Actions** untuk memperbarui harga saham, IHSG, kripto, dan kurs tiap pagi.

## Struktur folder

```
index.html                 kerangka halaman
config.js                  ISI INI: konfigurasi Firebase
css/style.css              tampilan
js/util.js                 fungsi bantu (format rupiah, tanggal)
js/store.js                penyimpanan, cache perangkat, sinkron Firestore
js/engine.js               hitung pembagian gaji, skor, saran, misi
js/engine-invest.js        penasihat, uang tambahan, portofolio, pasar, simulasi
js/metro.js                gambar peta jalur uang
js/pages/*.js              satu file per halaman
js/app.js                  router halaman
js/actions.js              tombol, isian, impor/ekspor, login
js/main.js                 start aplikasi (Firebase)
data/market.json           data pasar (diperbarui otomatis)
scripts/update_market.py   pengambil data pasar
jadwal-update-pasar.yml    isi untuk .github/workflows/update-market.yml (jadwal GitHub Actions)
firestore.rules            aturan keamanan database
manifest.webmanifest, sw.js, assets/   supaya bisa dipasang di HP dan jalan offline
```

## Cara pasang (sekali saja, ±30 menit)

### 1. Buat proyek Firebase
Panduan lengkap langkah demi langkah ada di file **TUTORIAL-FIREBASE.html** (buka dengan browser). Ringkasnya:
1. Buka https://console.firebase.google.com, masuk dengan **akun Google pribadi**, lalu klik **Create a project**. Beri nama, misalnya `dompet-keluarga`. Google Analytics boleh dimatikan.
2. Di halaman proyek, klik ikon **Web (</>)** untuk menambah aplikasi web. Beri nama, lalu **Register app**. Fitur Firebase Hosting tidak perlu dicentang.
3. Firebase menampilkan `firebaseConfig`. Salin nilai `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId` ke file **config.js**.

### 2. Aktifkan login Google
1. Menu kiri **Build → Authentication → Get started**.
2. Tab **Sign-in method → Google → Enable**, pilih email dukungan, lalu **Save**.

### 3. Buat database Firestore
1. Menu **Build → Firestore Database → Create database**. Pilih lokasi `asia-southeast2 (Jakarta)` dan mode **production**.
2. Tab **Rules**: hapus isinya, tempel isi file **firestore.rules**, lalu ganti `emailkamu@gmail.com` dan `emailpasangan@gmail.com` dengan email Google yang boleh membuka data. **Publish**.

### 4. Unggah ke GitHub
1. Buat akun di https://github.com kalau belum punya.
2. Klik **New repository**. Nama misalnya `dompet-keluarga`, pilih **Public** (GitHub Pages gratis untuk repo publik; data keuangan tidak ikut karena tersimpan di Firebase), lalu **Create repository**.
3. Klik **uploading an existing file**, lalu seret semua isi folder ini **kecuali file `jadwal-update-pasar.yml`**. Klik **Commit changes**.
4. Buat file jadwal: **Add file → Create new file**, nama file ketik persis `.github/workflows/update-market.yml`, lalu tempel seluruh isi file `jadwal-update-pasar.yml`. **Commit changes**.
5. Aktifkan situs: **Settings → Pages → Branch: main, folder / (root) → Save**. Tunggu 1 sampai 2 menit. Alamatnya akan seperti `https://namakamu.github.io/dompet-keluarga/`.

### 5. Izinkan alamat situs di Firebase
Di Firebase: **Authentication → Settings → Authorized domains → Add domain**, isi `namakamu.github.io`.

### 6. Mulai pakai
1. Buka alamat situs, lalu klik **Masuk dengan Google**.
2. Klik ikon roda gigi → **Impor data**, lalu pilih file `data-awal-keluarga.json`. File ini sengaja ada di luar folder repo dan **jangan diunggah ke GitHub**.
3. Di HP: buka alamat yang sama di Chrome, menu titik tiga → **Instal aplikasi** atau **Tambahkan ke layar utama**, lalu login dengan akun yang sama.

### 7. Jalankan pembaruan data pasar pertama
Di GitHub: tab **Actions → Update data pasar → Run workflow**. Setelah itu jalan otomatis tiap hari pukul 07.30 WIB.

## Catatan
- Batas gratis Firebase (1 GB data, 50.000 pembacaan per hari) jauh di atas kebutuhan keluarga.
- Suku bunga (BI-Rate, LPS, deposito, SBN) dan harga emas Antam diisi manual di Pengaturan karena tidak ada sumber gratis yang stabil. Nilainya jarang berubah.
- Cadangan: Pengaturan → **Ekspor data** menyimpan file .json. Simpan di laptop, jangan di GitHub.
- Kalau mengubah file aplikasi, naikkan versi `CACHE` di `sw.js` (misalnya `dompet-v2`) supaya HP mengambil versi terbaru.
- Isi aplikasi adalah alat bantu edukasi, bukan nasihat investasi berlisensi.
