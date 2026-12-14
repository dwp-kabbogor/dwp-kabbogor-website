# Panduan Admin Website DWP Kabupaten Bogor

Panduan ini untuk pengurus yang mengisi konten situs **https://dwp-kabbogor.pages.dev**. Anda tidak perlu keahlian teknis.

Halaman admin (CMS) memakai **bahasa Inggris**, karena aplikasinya belum tersedia dalam bahasa Indonesia. Nama tombol di panduan ini ditulis persis seperti yang tampil di layar, misalnya **Publish**. Arti pesan-pesan berbahasa Inggris dijelaskan di [bagian 9](#9-arti-pesan-error-berbahasa-inggris).

## Daftar isi
1. [Hal penting sebelum mulai](#1-hal-penting-sebelum-mulai)
2. [Masuk (login) dan keluar](#2-masuk-login-dan-keluar)
3. [Menyiapkan foto: kompres di Squoosh](#3-menyiapkan-foto-kompres-di-squoosh)
4. [Cara umum: membuat, mengubah, dan menerbitkan](#4-cara-umum-membuat-mengubah-dan-menerbitkan)
5. [Mengisi tiap menu](#5-mengisi-tiap-menu)
6. [Mengganti dan menghapus foto](#6-mengganti-dan-menghapus-foto)
7. [Dokumen PDF: mengunggah dan menghapus](#7-dokumen-pdf-mengunggah-dan-menghapus)
8. [Setelah Publish: kapan perubahan tampil?](#8-setelah-publish-kapan-perubahan-tampil)
9. [Arti pesan error berbahasa Inggris](#9-arti-pesan-error-berbahasa-inggris)
10. [Ringkasan batas](#10-ringkasan-batas)

---

## 1. Hal penting sebelum mulai

- **Semua yang diunggah bersifat publik dan tersimpan permanen.** Foto dan PDF yang pernah diunggah tetap tersimpan di arsip situs, **walaupun nanti dihapus**. Karena itu, jangan mengunggah:
  - KTP, KK, atau dokumen pribadi;
  - nomor HP pribadi atau alamat rumah;
  - foto yang belum boleh disebarluaskan.
- **Kompres foto dulu** sebelum diunggah (maks. **1 MB** per foto). Caranya ada di [bagian 3](#3-menyiapkan-foto-kompres-di-squoosh).
- **Setiap foto wajib diberi keterangan** di kolom *Keterangan foto (untuk pembaca layar)*. Teks ini dibacakan untuk pengunjung tunanetra dan tampil bila foto gagal dimuat.
- **Satu tulisan, satu kali Publish.** Selesaikan tulisan dulu, baru tekan **Publish**. Setiap Publish membuat situs diperbarui ulang, dan jatahnya terbatas (500 kali per bulan untuk semua admin), jadi hindari menekan Publish berulang-ulang untuk perubahan kecil.
- **Hindari mengedit entri yang sama bersamaan** dengan admin lain. Beri tahu admin lain bila sedang mengubah sesuatu.
- **Mengutip berita dari media lain?** Cantumkan sumbernya di bagian akhir isi, misalnya "Sumber: nama media, tanggal". Lebih baik lagi bila sudah ada izin.

## 2. Masuk (login) dan keluar

**Yang diperlukan:** akun GitHub yang sudah didaftarkan pengelola teknis sebagai admin, dengan verifikasi dua langkah (2FA) aktif.

### Masuk
1. Buka **https://dwp-kabbogor.pages.dev/admin/** di komputer atau laptop. Layar HP bisa dipakai, tetapi sempit.
2. Klik **Login with GitHub**.
3. Jendela kecil (pop-up) GitHub akan terbuka. Masuk ke GitHub, lalu masukkan kode 2FA.
   - Saat login pertama kali, GitHub meminta persetujuan. Klik tombol hijau **Authorize**.
   - Bila pop-up tidak muncul, browser mungkin memblokirnya. Izinkan pop-up untuk situs ini (biasanya lewat ikon di ujung kanan kolom alamat), lalu klik **Login with GitHub** lagi.
4. Setelah berhasil, muncul daftar menu (Berita, Prestasi, dan lainnya). Foto profil GitHub Anda tampil di kanan atas.

### Login ulang sekitar 8 jam sekali
Demi keamanan, izin login berakhir **sekitar 8 jam** setelah masuk. Saat izin berakhir, mungkin muncul pesan *You have been logged out…* atau penyimpanan gagal. Bila begitu:
1. **Jangan tutup halaman yang sedang diedit.** Salin dulu teks panjang yang belum tersimpan ke Notepad atau WhatsApp diri sendiri.
2. Klik foto profil di kanan atas, pilih **Log Out**, lalu login lagi.
3. Buka kembali entri tadi dan tempel ulang teksnya bila hilang.

### Keluar
Klik foto profil di kanan atas, lalu pilih **Log Out**. Ini **wajib** bila memakai komputer bersama.

## 3. Menyiapkan foto: kompres di Squoosh

Foto dari HP biasanya berukuran 3–8 MB, padahal batasnya 1 MB. Kecilkan dulu dengan situs gratis **https://squoosh.app**. Foto diproses di browser Anda sendiri dan tidak diunggah ke mana-mana.

1. Buka **squoosh.app**, lalu seret foto ke halaman itu (atau klik untuk memilih file).
2. Di panel kanan:
   - **Resize**: aktifkan, lalu isi **Width** (lebar) **1600**. Tinggi menyesuaikan otomatis.
   - **Compress**: pilih **MozJPEG** (atau **WebP**), dengan **Quality** sekitar **75**.
3. Lihat ukuran hasil di pojok kanan bawah. Pastikan **di bawah 1 MB** (biasanya 150–400 KB).
4. Klik tombol unduh (ikon panah ke bawah) di pojok kanan bawah.
5. Beri nama file yang jelas **tanpa spasi**, misalnya `rapat-kerja-2027-1.jpg`.

Hasil Squoosh juga tidak lagi menyimpan data tersembunyi dari HP, seperti lokasi GPS tempat foto diambil.

**Format yang diterima:** JPG, PNG, atau WebP. Format lain seperti GIF atau HEIC dari iPhone akan ditolak; ubah dulu lewat Squoosh.

## 4. Cara umum: membuat, mengubah, dan menerbitkan

### Membuat entri baru
1. Pilih menu di sebelah kiri, misalnya **Berita**.
2. Klik tombol **＋ Berita** (namanya mengikuti menu, misalnya **＋ Prestasi**).
3. Isi semua kolom. Kolom bertanda *optional* boleh dikosongkan.
4. Klik **Publish** di atas, lalu pilih **Publish now**.
   - Pilihan *Publish and create new* langsung membuka formulir baru setelah menyimpan.
5. Tunggu sampai muncul tulisan *Entry published* atau *Published*. Situs akan tampil berubah **1–3 menit kemudian** (lihat [bagian 8](#8-setelah-publish-kapan-perubahan-tampil)).

### Mengubah entri
Klik entri di daftar, ubah isinya, lalu **Publish** → **Publish now**.

> **Alamat halaman tidak ikut berubah.** Alamat (misalnya `/berita/rapat-kerja-pengurus/`) dibuat dari **judul pertama** saat entri dibuat. Bila judul diubah kemudian, alamatnya tetap yang lama. Jadi pastikan judul sudah benar sejak awal.

### Menghapus entri
Buka entri, klik **Delete entry** (atau **Delete published entry**), lalu konfirmasi.

Yang terhapus hanya **tulisannya**. Foto dan PDF-nya tidak ikut terhapus (lihat [bagian 6](#6-mengganti-dan-menghapus-foto) dan [bagian 7](#7-dokumen-pdf-mengunggah-dan-menghapus)).

### Mengunggah foto pada kolom foto
1. Klik **Choose an image**.
2. Di jendela yang muncul, klik **Upload** lalu pilih foto yang sudah dikompres.
3. Klik **Choose selected** untuk memakainya.
4. Isi **Keterangan foto (untuk pembaca layar)** dengan satu kalimat yang menjelaskan isi foto, misalnya *"Ketua DWP menyerahkan piala kepada pemenang lomba"*.

Untuk menambah foto di daftar (misalnya galeri), klik **Add Foto**, lalu ulangi langkah di atas.

## 5. Mengisi tiap menu

### Berita
| Kolom | Isi |
|---|---|
| Judul | Judul berita. Tentukan dengan benar sejak awal, karena alamat halaman dibuat dari judul ini. |
| Tanggal | Tanggal kegiatan atau berita. |
| Kategori | Pilih dari daftar. Kategori baru ditambahkan di menu **Kategori Berita**. |
| Foto Sampul | **Wajib 1 foto**, beserta keterangannya. |
| Galeri Foto | Opsional, **maksimal 6 foto**. Dokumentasi lengkap taruh di menu **Foto Kegiatan**. |
| Ringkasan | 1–2 kalimat. Tampil di daftar berita dan hasil pencarian. |
| Isi | Teks berita. Bisa ditebalkan, dimiringkan, diberi tautan, subjudul, atau daftar. Foto tidak bisa disisipkan di sini; pakai Galeri Foto. |

### Kategori Berita
1. Klik **＋ Kategori**.
2. Isi **Nama kategori**, misalnya *Kegiatan Sosial*.
3. Isi **Slug**: huruf kecil, angka, dan tanda hubung saja, misalnya `kegiatan-sosial`. Slug menjadi bagian alamat web.
4. Klik **Publish** → **Publish now**.

> ⚠️ **Jangan mengubah slug atau menghapus kategori yang masih dipakai berita.** Berita yang memakai kategori itu akan kehilangan label kategorinya dan tidak muncul lagi di filter kategori mana pun (hanya di "Semua"). Pindahkan dulu semua berita ke kategori lain, baru hapus kategorinya.

### Prestasi
Isi Judul, Tanggal, dan **Tingkat** (opsional, misalnya *Kabupaten*, *Provinsi*, *Nasional*), lalu **Foto 1–3** dan Ringkasan, serta Isi. Foto pertama menjadi foto utama, misalnya foto penyerahan, piala, atau sertifikat.

### Foto Kegiatan
Isi Judul kegiatan, Tanggal, **Lokasi**, **Foto 1–10** (idealnya sekitar 5), dan Keterangan (opsional). Foto pertama menjadi sampul.

### Agenda
| Kolom | Isi |
|---|---|
| Nama acara | Nama kegiatan yang akan datang. |
| Tanggal | Tanggal acara. |
| Waktu | Opsional, misalnya *09.00–12.00 WIB*. |
| Tempat | Lokasi acara. |
| Keterangan | Opsional. |

Status **Akan Datang** atau **Sudah Lewat** berganti **otomatis** sesuai tanggal, jadi agenda tidak perlu dihapus setelah acaranya lewat. Agenda terdekat juga tampil di Beranda.

### Dokumen (PDF)
Lihat [bagian 7](#7-dokumen-pdf-mengunggah-dan-menghapus).

### Halaman & Pengaturan
Menu ini berisi tiga halaman tetap. Halaman-halaman ini tidak bisa dihapus, hanya diubah.

**Beranda**
- **Foto Hero (carousel):** foto besar di bagian atas Beranda.
  - Jumlahnya **1–5 foto** (ideal 3). Foto berganti otomatis tiap 5 detik, dan urutan di CMS = urutan tampil.
  - Pakai **foto mendatar (landscape)**. Foto dipotong menjadi bentuk lebar (sekitar 16:7), sehingga bagian atas dan bawah foto terpotong. **Letakkan objek penting, seperti wajah, di tengah foto.**
  - **Keterangan di bawah foto** (opsional) tampil di bar gelap di bawah foto.
  - **Tautan saat foto diklik** (opsional) membuat foto bisa diklik menuju halaman tertentu.
    - Caranya: buka halaman tujuan di situs, salin alamat dari kolom alamat browser, lalu tempel di sini, misalnya `https://dwp-kabbogor.pages.dev/berita/nama-berita/`.
    - Kosongkan bila foto tidak perlu bisa diklik.
    - Alamat harus diawali `https://` atau `/`.
- **Sambutan singkat:** teks sapaan di Beranda.

**Profil**
- Visi dan Misi. Tiap butir misi diisi terpisah; klik **Add Butir misi** untuk menambah.
- Struktur Organisasi: gambar bagan (opsional) dan daftar pengurus (jabatan dan nama).
- Sambutan Ketua: foto, nama, jabatan, dan teks sambutan.

**Pengaturan Situs**
Nama situs, alamat sekretariat, email, telepon, dan akun media sosial. Data ini tampil di bagian bawah setiap halaman.
- URL media sosial harus diawali `https://`.
- Jangan memakai nomor HP pribadi; gunakan nomor resmi sekretariat.

## 6. Mengganti dan menghapus foto

- **Saat mengganti foto, ganti juga keterangannya.** Keterangan lama tidak ikut berubah otomatis, sehingga bisa tidak cocok lagi dengan foto baru.
- **Foto lama tidak terhapus otomatis.** Foto yang diganti, atau foto milik entri yang dihapus, tetap tersimpan di arsip situs, tetapi tidak tampil di halaman mana pun. Anda tidak perlu menghapusnya sendiri. Bila perlu dibersihkan, hubungi pengelola teknis.
- Ingat [bagian 1](#1-hal-penting-sebelum-mulai): foto yang **pernah** diunggah tetap ada di riwayat arsip, walaupun sudah dihapus atau diganti.

## 7. Dokumen PDF: mengunggah dan menghapus

### Mengunggah
1. Menu **Dokumen (PDF)** → **＋ Dokumen**.
2. Isi **Judul dokumen** dan **Tanggal**.
3. Pada **File PDF**, klik **Choose a file** → **Upload** → pilih file → **Choose selected**.
   - Hanya **PDF**, maksimal **2 MB**.
   - Beri nama file **tanpa spasi**, misalnya `program-kerja-2027.pdf`.
   - PDF yang terlalu besar bisa dikecilkan lewat fitur *Compress PDF* di aplikasi PDF yang biasa dipakai.
4. Isi **Deskripsi** (opsional), lalu **Publish** → **Publish now**.

### Menghapus (dua langkah)
1. Buka entri dokumennya, lalu klik **Delete entry** dan konfirmasi.
2. Klik menu **Media** di bagian atas, pilih file PDF yang sama, klik **Delete selected**, lalu konfirmasi.

PDF yang tidak lagi dipakai entri mana pun otomatis **tidak ikut tampil** di situs, jadi tidak bisa diunduh pengunjung. Langkah kedua tetap disarankan supaya file tidak menumpuk. Seperti foto, PDF yang pernah diunggah tetap ada di riwayat arsip.

> Menu **Media** hanya berisi file PDF. Foto disimpan bersama entrinya masing-masing, jadi tidak tampil di menu ini.

## 8. Setelah Publish: kapan perubahan tampil?

1. Setelah **Publish**, situs diperbarui otomatis dalam **1–3 menit**.
2. Tunggu, lalu **refresh** halaman situs (tarik layar ke bawah di HP, atau tekan **F5** / **Ctrl+F5** di komputer).
3. **Belum berubah setelah 5 menit?**
   - Refresh sekali lagi.
   - Bila masih sama, kemungkinan pembaruan situs gagal. Situs tetap menampilkan versi sebelumnya, sehingga tidak ada yang rusak di mata pengunjung.
   - Hubungi pengelola teknis, dan sebutkan apa yang terakhir Anda ubah.

## 9. Arti pesan error berbahasa Inggris

| Pesan yang muncul | Artinya | Yang perlu dilakukan |
|---|---|---|
| *File too large. Configured to not allow files greater than 1024 kB.* | Foto lebih dari 1 MB. | Kompres dulu di Squoosh ([bagian 3](#3-menyiapkan-foto-kompres-di-squoosh)). |
| *File too large. … greater than 2048 kB.* | PDF lebih dari 2 MB. | Kecilkan PDF-nya, atau pecah menjadi beberapa file. |
| *Format foto harus JPG, PNG, atau WebP* / *File harus berformat PDF* | Jenis file tidak diterima. Pesan ini baru muncul saat Publish. | Hapus file itu dari kolom, ubah formatnya, lalu unggah ulang. |
| *… must be 6 or less item(s).* | Jumlah foto melebihi batas (contoh: galeri berita maks. 6). | Hapus foto yang berlebih. Lihat [batas](#10-ringkasan-batas). |
| *… must have between 1 and 3 item(s).* | Jumlah foto harus di antara batas bawah dan atas (contoh: prestasi 1–3). | Tambah atau kurangi foto. |
| *… must be at least 1 item(s).* | Minimal harus ada sekian foto atau butir. | Tambahkan isinya. |
| *… is required.* / *Oops, you've missed a required field…* | Ada kolom wajib yang kosong. | Cari kolom bertanda merah, lalu isi. |
| *… didn't match the pattern …* atau pesan berbahasa Indonesia seperti *Harus diawali "/" … atau "https://"* | Format isian salah (alamat web, slug, email). | Perbaiki sesuai contoh di bawah kolomnya. |
| *You have been logged out, please back up any data and login again* | Izin login berakhir (sekitar 8 jam). | Salin teks yang belum tersimpan, lalu login ulang ([bagian 2](#2-masuk-login-dan-keluar)). |
| *Failed to persist entry: …* | Penyimpanan gagal. Biasanya karena login kedaluwarsa atau internet putus. | Periksa internet, login ulang, lalu Publish lagi. |
| *The backend service is experiencing an outage…* | Layanan GitHub sedang gangguan. | Coba lagi nanti. |
| *Are you sure you want to leave this page?* | Ada perubahan yang belum di-Publish. | Pilih **Cancel** bila ingin menyimpan dulu. |

> Catatan: batas jumlah foto baru diperiksa saat **Publish**. Tombol tambah foto tidak terkunci walaupun batas sudah tercapai.

## 10. Ringkasan batas

| Bagian | Batas jumlah foto |
|---|---|
| Foto Hero Beranda | 1–5 foto |
| Berita | 1 foto sampul + galeri maks. 6 foto |
| Prestasi | 1–3 foto |
| Foto Kegiatan | 1–10 foto (ideal ±5) |

| Jenis file | Format | Ukuran maks. |
|---|---|---|
| Foto | JPG, PNG, WebP | 1 MB per foto |
| Dokumen | PDF | 2 MB per file |
