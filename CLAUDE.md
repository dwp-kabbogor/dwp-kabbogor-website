# CLAUDE.md — Website Dharma Wanita Persatuan (DWP) Kabupaten Bogor

> Dokumen ini adalah sumber kebenaran proyek. Semua keputusan arsitektur dibuat oleh pemilik proyek (Codes).
> Claude Code mengeksekusi implementasi sesuai dokumen ini. **Jangan mengubah keputusan di sini tanpa bertanya.**
> Jika ada yang ambigu, bertentangan, atau perlu diverifikasi, **berhenti dan tanyakan dulu**.
>
> Tanggal keputusan: 13 Desember 2026. Bahasa komunikasi: Bahasa Indonesia formal.
> Penanda `[VERIFIKASI]` = asumsi yang belum dipastikan; wajib dicek dan dilaporkan sebelum dipakai.

---

## 1. Ringkasan Proyek

| Aspek | Keputusan |
|---|---|
| Tujuan | Menampilkan kegiatan dan aktivitas harian DWP Kabupaten Bogor |
| Sifat proyek | Sukarela, biaya hosting **Rp0** |
| Arsitektur | **Situs statis + CMS berbasis Git** |
| Framework | **Astro** |
| Styling | **Tailwind CSS** |
| CMS | **Decap CMS**, backend `github`, bundle versi terkunci dan disimpan di repo (tidak dipasang lewat npm) |
| Login admin | Akun GitHub masing-masing admin, lewat OAuth Worker buatan sendiri di Cloudflare |
| Hosting situs | **Cloudflare Pages** (paket Free) |
| Subdomain | `dwp-kabbogor` → target URL `https://dwp-kabbogor.pages.dev` (lihat catatan §1.1) |
| Package manager | **npm** (≥ 11.10) dengan `.npmrc` yang dikeraskan (§6) |
| Peran pengguna | Hanya **admin** (semua admin setara, publish langsung) |
| Repo GitHub | Publik, di bawah GitHub Organization (§9) |

### 1.1 Catatan nama
- Nama yang diminta adalah `dwp_kabbogor`. Underscore (`_`) **tidak valid** untuk hostname, nama project Cloudflare, maupun nama organisasi GitHub, jadi semua nama memakai tanda hubung: **`dwp-kabbogor`**.
- Jika `dwp-kabbogor.pages.dev` sudah dipakai orang lain, Cloudflare akan menambahkan akhiran acak. Laporkan URL final ke Codes.

### 1.2 Alasan memilih Cloudflare Pages, bukan Netlify, Render, atau Railway
- Netlify Free: 300 kredit per bulan, dengan 15 kredit per production deploy, sehingga hanya ±20 deploy per bulan. Setiap simpan di CMS = 1 commit = 1 deploy.
- Render Free: filesystem sementara (foto hilang), server tidur setelah 15 menit, Postgres kedaluwarsa dalam 30 hari.
- Railway Free: layanan tidur saat idle dan tidak mendukung custom domain.
- Cloudflare Pages Free: 500 build per bulan, request aset statis tidak dibatasi, perlindungan DDoS bawaan.
- Cloudflare kini menyarankan Workers Static Assets untuk proyek baru. Pages tetap dipilih karena menghasilkan URL `*.pages.dev` yang bersih. Workers menghasilkan `<nama>.<akun>.workers.dev`.

---

## 2. Halaman dan Fitur

### 2.1 Halaman utama (navigasi)
1. **Beranda**: hero/slider foto (upload via CMS), sambutan singkat, berita terbaru, prestasi terbaru, agenda terdekat.
2. **Berita**: daftar berita dengan filter kategori, pagination, dan halaman detail. Foto bisa diupload.
3. **Prestasi**: daftar prestasi dan halaman detail. Foto bisa diupload.
4. **Profil**: visi-misi, struktur organisasi, sambutan ketua. Isinya **bisa berubah**, jadi semua bagian diedit lewat CMS.
5. **Foto Kegiatan**: galeri per kegiatan (±5 foto per kegiatan).

### 2.2 Fitur tambahan
- **Kategori berita**: bebas ditambah admin lewat CMS (koleksi tersendiri, direlasikan ke berita).
- **Pencarian**: **dibuat sendiri tanpa dependency**. Saat build dibuat file `/search-index.json` berisi judul, ringkasan, kategori, tanggal, dan URL. Penyaringan dilakukan dengan vanilla JS di browser.
- **Agenda kegiatan**: berbentuk **daftar** (bukan kalender). Dipisah antara "Akan Datang" dan "Sudah Lewat".
  - ⚠️ Status "akan datang/lewat" **harus dihitung di browser** (skrip kecil inline yang membandingkan tanggal dengan waktu sekarang), bukan saat build. Situs hanya di-build ulang ketika admin publish, sehingga status hasil build bisa basi.
- **Unduhan dokumen**: hanya **PDF**, maksimal **2 MB** per file.
- **Sitemap**: dibuat sendiri sebagai endpoint Astro (`src/pages/sitemap.xml.ts`), **tanpa** `@astrojs/sitemap`.

### 2.3 Logo
- Gunakan **placeholder** di `src/assets/logo/logo-placeholder.svg` (lingkaran atau perisai sederhana bertuliskan "LOGO DWP").
- Semua referensi logo melalui **satu** komponen `src/components/Logo.astro`, sehingga penggantian cukup di satu tempat.
- Codes akan memasukkan file logo resmi sendiri. Sediakan komentar di `Logo.astro` yang menjelaskan cara menggantinya (nama file yang diharapkan: `logo-dwp.svg` atau `logo-dwp.png`).
- Area logo tampil di header (kiri) dan footer.

---

## 3. Desain Visual

### 3.1 Palet warna (disetujui)

| Token | Hex | Penggunaan |
|---|---|---|
| `peach` | `#F6B89E` | Warna utama: latar section, aksen lembut, badge |
| `terracotta` | `#D97A54` | Latar tombol dan elemen UI besar. **Jangan** dipakai untuk teks di atas ivory |
| `terracotta-dark` | `#BC532A` | **Teks** judul atau tautan berwarna di atas ivory; latar tombol dengan teks putih |
| `gold` | `#C59B27` | **Dekorasi saja**: garis, ornamen, ikon berlabel. **Jangan** untuk teks |
| `gold-dark` | `#8C6E1C` | Teks aksen emas di atas ivory |
| `espresso` | `#2C2623` | Teks utama |
| `ivory` | `#FDF8F5` | Latar belakang utama |

### 3.2 Aturan kontras (WCAG AA: 4,5:1 untuk teks biasa, 3:1 untuk teks besar/UI)
Hasil hitung:

| Kombinasi | Rasio | Status |
|---|---|---|
| espresso / ivory | 14,14 | ✅ |
| espresso / peach | 8,71 | ✅ |
| espresso / terracotta | 4,87 | ✅ |
| espresso / gold | 5,74 | ✅ |
| terracotta-dark / ivory | 4,52 | ✅ |
| putih / terracotta-dark | 4,76 | ✅ |
| gold-dark / ivory | 4,57 | ✅ |
| putih / terracotta | 3,06 | ⚠️ hanya untuk teks besar/tebal |
| terracotta / ivory | 2,90 | ❌ dilarang untuk teks |
| gold / ivory | 2,46 | ❌ dilarang untuk teks |
| terracotta / peach | 1,79 | ❌ dilarang |

- Definisikan token di Tailwind (v4: blok `@theme` di CSS utama) dengan nama di atas.
- Setiap kombinasi warna baru wajib dicek kontrasnya dan dilaporkan.

### 3.3 Prinsip umum
- Mobile-first. Mayoritas pengunjung diperkirakan membuka dari HP; ini asumsi, belum diverifikasi.
- Bahasa antarmuka: Bahasa Indonesia.
- Font: gunakan font sistem atau font yang di-self-host. **Jangan** memuat dari Google Fonts CDN, agar tidak ada request pihak ketiga dan CSP tetap ketat.
- Gambar wajib punya `alt`. CMS menyediakan field `alt` untuk setiap foto.

---

## 4. Model Konten (Astro Content Collections + Decap)

Semua konten disimpan sebagai Markdown/YAML di repo. Skema didefinisikan dengan Zod di `src/content.config.ts` [VERIFIKASI: lokasi file config content collections pada versi Astro yang terpasang].

| Koleksi | Tipe Decap | Field |
|---|---|---|
| `berita` | folder | `title`, `date`, `kategori` (relation → `kategori`), `cover` (image + alt), `galeri` (list image + alt, opsional), `ringkasan`, `body` |
| `kategori` | folder | `nama`, `slug` |
| `prestasi` | folder | `title`, `date`, `tingkat` (opsional, teks bebas), `foto` (list image + alt), `ringkasan`, `body` |
| `kegiatan` (Foto Kegiatan) | folder | `title`, `date`, `lokasi`, `foto` (list image + alt, ±5), `keterangan` |
| `agenda` | folder | `title`, `tanggal`, `waktu` (opsional), `tempat`, `keterangan` |
| `dokumen` | folder | `title`, `tanggal`, `file` (PDF ≤ 2 MB), `deskripsi` |
| `beranda` | file | `hero` (list: image + alt + caption), `sambutan_singkat` |
| `profil` | file | `visi`, `misi` (list), `struktur` (gambar bagan + list jabatan/nama), `sambutan_ketua` (foto, nama, jabatan, teks) |
| `pengaturan` | file | `nama_situs`, `alamat`, `email`, `telepon`, `media_sosial` (list) |

### 4.1 Penyimpanan media
- Foto disimpan **bersebelahan dengan entri** agar bisa dioptimasi oleh Astro (`image()` helper). Pola yang disarankan: folder collection dengan path `{{slug}}/index` serta `media_folder: ''` dan `public_folder: ''` per koleksi [VERIFIKASI: kompatibilitas pola ini dengan Decap 3.x dan helper `image()` Astro; jika bermasalah, laporkan alternatifnya sebelum mengubah].
- PDF disimpan di `public/dokumen/`.

---

## 5. Aturan Upload Foto dan File (keputusan: opsi A)

- Decap **tidak** mengompres foto. Kompresi harus terjadi **sebelum commit**, karena file mentah yang sudah masuk riwayat Git tersimpan selamanya.
- Tegakkan batas ukuran di field `image`/`file` Decap:
  ```yaml
  media_library:
    config:
      max_file_size: 1048576   # 1 MB untuk foto (satuan byte, hanya media library bawaan)
  ```
  ```yaml
  media_library:
    config:
      max_file_size: 2097152   # 2 MB untuk PDF
  ```
  [VERIFIKASI: perilaku `max_file_size` di versi Decap yang dikunci; uji dengan file 1,5 MB dan pastikan ditolak.]
- Batasi tipe file dengan `pattern`: foto `\.(jpe?g|png|webp)$`, dokumen `\.pdf$`.
- Admin mengompres foto lewat **squoosh.app** sebelum upload. Cara ini dimuat di panduan admin (§11).
- Saat build, Astro membuat versi responsif/WebP untuk pengunjung (via `sharp`).

---

## 6. Kebijakan Keamanan Supply Chain (WAJIB)

### 6.1 Latar belakang (2026)
- 31 Mar 2026: `axios` disusupi backdoor.
- 11 Mei 2026: serangan lintas npm dan PyPI lewat CI TanStack. Muncul paket berbahaya pertama yang punya **provenance SLSA valid**, jadi badge provenance **bukan bukti aman**.
- Jun–Agu 2026: gelombang worm Miasma/Mini Shai-Hulud; >400 paket kena lewat token curian.
- npm 12 mematikan install script secara default. npm ≥ 11.10 mendukung `min-release-age`.

### 6.2 Prinsip
**Tidak ada jaminan 100% aman.** Strateginya adalah menekan risiko berlapis dan meminimalkan jumlah dependency langsung.

### 6.3 Allowlist dependency langsung
Hanya paket berikut yang boleh ada di `package.json`:

| Paket | Peran | Catatan |
|---|---|---|
| `astro` | Framework | Versi exact |
| `tailwindcss` | Styling | Versi exact |
| `@tailwindcss/vite` | Integrasi Tailwind v4 ke Vite/Astro | Versi exact |

Dependency turunan yang diketahui akan ikut: `sharp` (optimasi gambar), `vite` + `rolldown` (`@rolldown/binding`), `@astrojs/compiler-binding` (kompiler `.astro`), `satteri` (Markdown), binary native Tailwind (`@tailwindcss/oxide`, `lightningcss`). Vite 8 memakai rolldown; esbuild tidak terpasang (dicek dengan `npm ls`, 14 Desember 2026).
**[VERIFIKASI]**: pastikan semuanya berfungsi dengan `ignore-scripts=true`. Jika ada yang gagal, **laporkan**. **Jangan** mematikan `ignore-scripts` secara global tanpa izin.

### 6.4 Prosedur menambah dependency apa pun (termasuk devDependency)
**Wajib bertanya dulu.** Laporkan:
1. Nama paket, versi target, tanggal publikasi versi tersebut.
2. Maintainer/publisher dan repo sumbernya.
3. Unduhan mingguan dan umur proyek.
4. Ada atau tidaknya script `preinstall`/`install`/`postinstall`.
5. Jumlah dependency turunan yang akan ikut.
6. Hasil inspeksi isi tarball: `npm pack <paket>@<versi>` (mengunduh tanpa menjalankan script), lalu periksa isinya. Tandai kode yang ter-obfuscate, akses jaringan, akses `process.env`, atau `child_process`.
7. Apakah ada alternatif tanpa dependency.

Paket yang **asing** (tidak dikenal luas) wajib dibahas lebih dalam sebelum dipasang.

### 6.5 `.npmrc` proyek
```ini
min-release-age=7
ignore-scripts=true
save-exact=true
fund=false
```
- `min-release-age` hanya berpengaruh saat resolusi versi (install/update). `npm ci` memakai versi persis dari lockfile.
- Butuh npm ≥ 11.10. Cek dengan `npm -v`; jika lebih rendah, laporkan.

### 6.6 Aturan kerja
- **Jangan** memakai `npm create astro`, `npm init <initializer>`, `npx`, atau `npm exec`, karena semuanya mengunduh dan menjalankan kode. Scaffold proyek **secara manual**.
- `package-lock.json` wajib di-commit. Build di Cloudflare memakai `npm ci`.
- Setelah setiap perubahan dependency, jalankan `npm audit` dan laporkan hasilnya beserta jumlah total paket (`npm ls --all`).
- Cari paket yang punya install script: `npm query ":attr(scripts, [postinstall])"` [VERIFIKASI: sintaks `npm query` di versi npm terpasang].
- Update dependency hanya atas permintaan Codes, dengan review diff lockfile.
- GitHub: aktifkan **Dependabot security alerts** saja. Version update otomatis tidak diaktifkan.

### 6.7 Decap CMS: bundle terkunci, bukan lewat npm install
1. Pilih versi Decap 3.x ≥ 3.17.0 yang **sudah dipublikasikan ≥ 7 hari**.
2. `npm pack decap-cms@<versi>` → bandingkan hash tarball dengan `npm view decap-cms@<versi> dist.integrity`.
3. Ekstrak `dist/decap-cms.js` dari tarball ke `public/admin/decap-cms.js`.
4. Catat versi dan SHA-256 file di `public/admin/VERSION.md`.
5. `public/admin/index.html` memuat file lokal tersebut, **bukan** dari unpkg/CDN.
6. [VERIFIKASI] Periksa apakah bundle memuat resource eksternal saat runtime. Laporkan domain apa saja yang diakses agar CSP bisa disusun.

### 6.8 Pengaturan Claude Code: `.claude/settings.json`
Buat file ini di awal proyek:
```json
{
  "permissions": {
    "ask": [
      "Bash(npm install *)",
      "Bash(npm i *)",
      "Bash(npm add *)",
      "Bash(npm update *)",
      "Bash(npm ci *)",
      "Bash(npm exec *)",
      "Bash(npm create *)",
      "Bash(npm init *)",
      "Bash(npm pack *)",
      "Bash(npx *)",
      "Bash(pnpm *)",
      "Bash(yarn *)",
      "Bash(bun *)",
      "Bash(bunx *)",
      "Bash(pip *)",
      "Bash(pip3 *)",
      "Bash(git push *)"
    ],
    "deny": [
      "Bash(curl * | *sh*)",
      "Bash(wget * | *sh*)",
      "Bash(sudo npm *)"
    ]
  }
}
```
Catatan: rule `ask` tetap memunculkan prompt meski ada rule `allow` yang lebih spesifik. Rule Bash tidak mencocokkan perintah yang dipanggil lewat path absolut atau `sh -c`, jadi aturan ini **bukan** pagar mutlak. Disiplin di §6.4 tetap berlaku.

---

## 7. Autentikasi Admin: OAuth Worker Buatan Sendiri

- Lokasi kode: `worker/oauth.js`. **Tanpa dependency**, hanya Web API (`fetch`, `crypto`).
- Deploy: **ditempel manual** oleh Codes di editor dashboard Cloudflare Workers, **tanpa `wrangler`**.
- Nama Worker: `dwp-kabbogor-oauth`.
- Endpoint:
  - `GET /auth`: redirect ke `https://github.com/login/oauth/authorize` dengan `client_id`, `scope`, dan `state` acak. Simpan `state` di cookie `HttpOnly; Secure; SameSite=Lax`.
  - `GET /callback`: validasi `state` (tolak jika tidak cocok), tukar `code` dengan token di `https://github.com/login/oauth/access_token`, lalu kembalikan HTML yang mengirim pesan protokol Decap `authorization:github:success:{...}` lewat `postMessage` ke **origin situs yang ditentukan secara eksplisit** (bukan `*`).
- Secret di Cloudflare (diisi Codes): `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, `ALLOWED_ORIGIN` (= URL Pages final).
- Scope: **`public_repo`**, karena repo publik. Ini lebih sempit daripada `repo`.
- [VERIFIKASI] Format pesan `postMessage` yang diharapkan versi Decap terkunci, termasuk handshake `authorizing:github`.
- Config Decap:
  ```yaml
  backend:
    name: github
    repo: dwp-kabbogor/dwp-kabbogor-website
    branch: main
    base_url: https://dwp-kabbogor-oauth.<akun>.workers.dev
    auth_endpoint: auth
  publish_mode: simple   # publish langsung (hanya admin)
  locale: id             # [VERIFIKASI] ketersediaan locale Indonesia di bundle; jika tidak ada, pakai 'en' dan laporkan
  ```

---

## 8. Header Keamanan (`public/_headers` untuk Cloudflare Pages)

- Situs publik: `Content-Security-Policy` ketat (`default-src 'self'`; `img-src 'self' data:`; tanpa skrip pihak ketiga), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimal, `X-Frame-Options: DENY`.
- `/admin/*`: CSP terpisah yang mengizinkan `connect-src` ke `https://api.github.com` dan origin OAuth Worker. [VERIFIKASI] Apakah bundle Decap butuh `'unsafe-eval'` atau `'unsafe-inline'`; laporkan sebelum melonggarkan.
- Tambahkan `<meta name="robots" content="noindex">` di `/admin/`.

---

## 9. Akun dan Kepemilikan (dikerjakan manual oleh Codes, BUKAN Claude Code)

- **GitHub Organization** `dwp-kabbogor`: owner memakai email pribadi pengurus. **Minimal 2 owner**: pengurus tersebut ditambah satu pengurus lain atau Codes.
  - Aktifkan **Require two-factor authentication** untuk semua member.
  - Repo `dwp-kabbogor-website` (publik). Proteksi branch `main`: tolak force-push dan penghapusan branch.
  - Admin konten: disarankan memakai akun GitHub **khusus** untuk keperluan ini, agar dampak token OAuth terbatas.
- **GitHub OAuth App**: callback URL `https://dwp-kabbogor-oauth.<akun>.workers.dev/callback`.
- **Cloudflare**: akun atas email pengurus (minimal 2 member). Project Pages `dwp-kabbogor` terhubung ke repo. Worker `dwp-kabbogor-oauth`.
- Env Pages: `NODE_VERSION` = versi LTS yang sama dengan lokal [VERIFIKASI: versi LTS Node terbaru saat setup; npm bawaannya harus ≥ 11.10 bila dipakai untuk resolusi].
- Build command: `npm ci && npm run build`. Output: `dist`.

---

## 10. Environment Pengembangan (WSL2 + VS Code + Claude Code)

- Windows: VS Code dan ekstensi **WSL** (Microsoft).
- WSL2 Ubuntu: `git`, Node.js LTS via `nvm`, npm ≥ 11.10.
- Proyek di filesystem Linux: `~/projects/dwp-kabbogor-website`. **Jangan** di `/mnt/c/...`, karena lambat dan file watcher tidak andal.
- Buka dengan `code .` dari terminal WSL. Ekstensi Claude Code dipasang di sisi WSL.
- Claude Code dipasang di dalam WSL: `curl -fsSL https://claude.ai/install.sh | bash`. Cek dengan `claude --version` dan `claude doctor`.
- `git init` sebelum mulai. Commit kecil per tahap.

---

## 11. Urutan Pengerjaan

Selesaikan satu tahap, laporkan, lalu tunggu konfirmasi sebelum lanjut.

0. **Cek environment**: versi node, npm, git; lokasi proyek di filesystem Linux. Laporkan.
1. **Scaffold manual**: `package.json` (`"type": "module"`, script `dev`/`build`/`preview`), `.npmrc` (§6.5), `.gitignore`, `.claude/settings.json` (§6.8), `astro.config.mjs`, `tsconfig.json`.
2. **Instal dependency allowlist** (§6.3) dengan prosedur §6.4. Uji `ignore-scripts=true`. Laporkan `npm audit` dan jumlah paket.
3. **Fondasi desain**: token warna Tailwind (§3.1), layout dasar, header dengan `Logo.astro` + placeholder, footer, navigasi responsif.
4. **Content collections**: skema (§4) dan 2–3 contoh konten per koleksi (foto contoh kecil, < 200 KB).
5. **Halaman**: Beranda, Berita (list + detail + filter kategori + pagination), Prestasi, Profil, Foto Kegiatan, Agenda (status dihitung di browser), Dokumen, pencarian (§2.2), sitemap.
6. **Decap CMS**: bundle terkunci (§6.7), `public/admin/config.yml` sesuai §4–§5 dan §7, batas ukuran file.
7. **OAuth Worker**: tulis `worker/oauth.js` (§7) beserta komentar penjelasan per bagian agar mudah direview Codes.
8. **Header keamanan**: `public/_headers` (§8).
9. **Deploy dan uji**: ukur waktu dari klik publish di CMS sampai perubahan tampil (perkiraan awal 1–3 menit, **belum diukur**). Uji penolakan file > 1 MB dan PDF > 2 MB. Uji login dua akun admin.
10. **Panduan admin** (`docs/PANDUAN-ADMIN.md`, Bahasa Indonesia, untuk pengurus non-teknis): cara login, membuat berita/prestasi/kegiatan/agenda, mengompres foto di squoosh.app, batas ukuran, info "tunggu 2–3 menit setelah publish lalu refresh", serta cara menambah kategori.

---

## 12. Daftar `[VERIFIKASI]` (wajib dilaporkan)

1. Lokasi file config content collections di versi Astro terpasang.
2. `sharp`, `esbuild`, dan binary native Tailwind berfungsi dengan `ignore-scripts=true`.
3. Sintaks `npm query` untuk mendeteksi install script.
4. Pola penyimpanan media bersebelahan dengan entri (Decap 3.x + `image()` Astro).
5. Perilaku `max_file_size` di versi Decap terkunci.
6. Resource eksternal yang dimuat bundle Decap saat runtime, dan kebutuhan CSP-nya.
7. Format `postMessage` OAuth yang diharapkan Decap.
8. Ketersediaan locale `id` di Decap.
9. Versi Node LTS dan npm di Cloudflare Pages.
10. URL final `*.pages.dev`.
11. Waktu publish aktual (CMS → situs tampil).

---

## 13. Di Luar Cakupan (saat ini)

- Peran editor terpisah atau alur review (editorial workflow).
- Tampilan kalender untuk agenda (cukup daftar; bisa diubah nanti).
- Domain kustom atau go.id (memakai subdomain gratis Cloudflare).
- Komentar, formulir kontak dengan backend, analitik pihak ketiga.

---

## 14. Status Proyek dan Catatan Sesi (diperbarui 14 Desember 2026)

> Bagian ini mencatat progres, hasil `[VERIFIKASI]`, keputusan Codes sesudah dokumen ini ditulis, dan pekerjaan yang tertunda.
> Bagian ini **tidak mengubah** keputusan di §1–§13. Jika ada yang tampak bertentangan, tanyakan dulu ke Codes.
> File ini ada di **repo publik**: jangan menulis email, secret, token, atau nama akun pribadi di sini.

### 14.1 Status tahap (§11)
- **Tahap 0–10 selesai.** Situs live di **https://dwp-kabbogor.pages.dev**. Login admin di `/admin/` (dua akun admin) dan upload foto lewat CMS sudah berhasil.
- **Tahap 10:** panduan admin sudah dibuat (nama tombol dicocokkan dengan teks locale `en` di bundle Decap 3.19.0), lalu **dihapus dari repo atas permintaan Codes** karena repo publik. Codes menyimpannya sendiri (termasuk versi PDF).
  - **Jangan menambahkan panduan atau dokumen internal ke repo lagi.**
  - Bila field CMS berubah, beri tahu Codes bahwa panduannya perlu diperbarui.
  - Isi lamanya masih ada di riwayat Git publik (commit `1a2f936`). Isinya tidak memuat rahasia.
  - **Keputusan Codes (14 Des 2026): riwayat TIDAK ditulis ulang.** Alasannya: isinya tidak rahasia; penulisan ulang butuh force-push (diblokir ruleset) dan mengubah hash 13+ commit, termasuk commit CMS; GitHub tetap menyimpan commit lama sampai diminta lewat Support. Jangan menawarkan `filter-branch`/`filter-repo` untuk hal ini lagi.
- Perubahan sesudah Tahap 9 atas permintaan Codes:
  - logo resmi dan favicon;
  - visi-misi resmi;
  - alamat sekretariat;
  - panel bertint di section Beranda;
  - carousel hero otomatis 5 detik;
  - batas jumlah foto per bagian;
  - "Kabupaten Bogor" tidak terpisah baris di footer;
  - pengaman build untuk PDF yatim (§14.5);
  - foto hero bisa diklik (field opsional `tautan`);
  - panel bertint juga di halaman daftar Berita, Prestasi, dan Foto Kegiatan (kelas bersama di `src/lib/gaya.ts`).
- **Push:** dilakukan Codes sendiri. Terminal Claude Code tidak punya kredensial GitHub, jadi `git push` dari Claude gagal.

### 14.2 Infrastruktur terpasang
| Komponen | Nilai |
|---|---|
| Repo | `github.com/dwp-kabbogor/dwp-kabbogor-website` (publik, paket GitHub Free). Ruleset `main`: Restrict deletions + Block force pushes, tanpa wajib PR |
| Pages | Project `dwp-kabbogor`. Build command `npm ci && npm run build`, output `dist`, framework preset None |
| Env Pages | `NODE_VERSION=26.15.0`, `ASTRO_TELEMETRY_DISABLED=1`, `SKIP_DEPENDENCY_INSTALL=1` |
| Worker OAuth | `https://dwp-kabbogor-oauth.dwp-kabbogor.workers.dev`. Tiga secret terisi. `/auth` → 302 ke GitHub dengan `scope=public_repo` |
| OAuth App | Milik organisasi. Satu redirect URI ke `/callback` Worker, tanpa wildcard, tanpa device flow. **Expire user access tokens: aktif**, sehingga admin perlu login ulang sekitar 8 jam sekali |
| Versi | Node 26.15.0 (`.nvmrc`), npm lokal 11.21.3, astro 7.4.14, tailwindcss dan @tailwindcss/vite 4.3.5, Decap CMS 3.19.0 (bundle terkunci, SHA-256 di `public/admin/VERSION.md`) |

### 14.3 Keputusan Codes (tambahan)
- Node 26 LTS menggantikan Node 20 (EOL). Lokasi proyek tetap `~/workspace/outside_projects/web_dwp`, karena path di §10 hanya contoh.
- 4 temuan audit *moderate* (`css-what` < 8.1.0 lewat astro → svgo 4.1.0) **diterima sementara**. Jangan pernah menjalankan `npm audit fix --force`, karena itu menurunkan astro ke 5.x. `svgo` hanya dipakai bila `svgOptimizer` diaktifkan, dan opsi itu tidak aktif.
- Telemetry Astro dimatikan (`ASTRO_TELEMETRY_DISABLED=1` di script npm dan env Pages).
- `.nvmrc` = `26.15.0` dan `SKIP_DEPENDENCY_INSTALL=1` disetujui.
- GitHub Organization cukup paket **Free**.
- Batas foto disetujui, dan dipasang di `config.yml` maupun `content.config.ts`:

| Bagian | Batas |
|---|---|
| Hero Beranda | 1–5 |
| Berita | 1 sampul + galeri maks. 6 |
| Prestasi | 1–3 |
| Foto Kegiatan | 1–10 |

- Carousel hero Beranda: berganti otomatis **tiap 5 detik**, dengan tombol panah, titik, dan Jeda/Putar, tanpa geser. Ditulis di `src/scripts/hero.ts`.
- Panel bertint `bg-peach/35` (konstanta `panelBertint` di `src/lib/gaya.ts`), dipakai di section Beranda dan halaman daftar Berita, Prestasi, Foto Kegiatan. Kontras di atasnya:
  - judul terracotta-dark 3,85 (lulus hanya untuk teks besar);
  - teks dan tautan biasa **wajib espresso** (12,04).
- File yatim: dipilih **opsi pengaman build** saja. Foto dan PDF yatim **tidak** dihapus dari repo.
- Foto hero bisa diklik: field opsional `tautan`, hanya menerima `/…` (bukan `//`) atau `https://…`. Divalidasi di `config.yml` (pattern) dan `content.config.ts` (regex).
- Tombol "Cari" di header, `robots.txt`, dan halaman 404 dikonfirmasi dan dipertahankan.
- **Agenda masuk menu utama** (urutan terakhir) dan tidak lagi ada di kolom "Lainnya" footer. Menu desktop kini tampil mulai `lg` (1024 px), karena di 768 px enam menu + Cari tidak muat satu baris. Di bawah 1024 px dipakai tombol Menu.
- Waktu publish CMS → situs tampil **tidak perlu diukur**.
- Pengaturan repo (Wiki/Issues, Dependabot alerts) sudah dikerjakan Codes.
- **Desain modern** (diminta Codes, 14 Des 2026):
  - Font **Roboto** di-host sendiri di `src/assets/fonts/` (variable font latin, OFL; sumber dan SHA-256 di README-nya). Bukan paket npm.
  - Animasi CSS murni di `global.css`, aktif hanya bila `prefers-reduced-motion: no-preference`: View Transitions antarhalaman, `.muncul` (scroll), `.masuk`, `.garis-judul`, `.header-gulir`, `.menu-turun`.
  - Kartu: `kartu` (bertautan, terangkat saat hover) dan `kartuStatis` (informasi) di `src/lib/gaya.ts`, ditambah `tombolUtama` dan `tombolSekunder`.
  - Header sticky + blur; footer espresso; pengurus Profil berupa kartu dengan inisial (bukan tabel).
  - **Sudut:** seluruh situs memakai satu kelas `rounded-dwp` (token `--radius-dwp: 0.5rem` di `global.css`). Sempat dibuat siku penuh, lalu 0,2rem, kemudian Codes memilih 0,5rem. Jangan memakai `rounded-lg`, `rounded-full`, dan sejenisnya.
  - Kontras baru: ivory 80%/espresso 9,56; ivory 70%/espresso 7,68; espresso 80%/putih 7,78; placeholder espresso 70%/putih 5,58; gold-dark/putih 4,81; terracotta-dark/putih 4,76.

### 14.4 Hasil `[VERIFIKASI]` (§12)
1. Config content collections ada di `src/content.config.ts`. Zod diimpor dari `astro/zod`.
2. Semua binary native berjalan dengan `ignore-scripts=true`: sharp, `@tailwindcss/oxide`, lightningcss, `@rolldown/binding`, `@astrojs/compiler-binding`, satteri. **Vite 8 memakai rolldown, bukan esbuild.**
3. `npm query ":attr(scripts, [postinstall])"` berfungsi.
4. Media bersebelahan dengan entri sudah terbukti di produksi. Polanya: `path: '{{slug}}/index'` dengan `media_folder: ''`, dan foto terbaca oleh `image()`.
5. `max_file_size` berfungsi:
   - Foto di atas 1.048.576 B dan PDF di atas 2.097.152 B ditolak lewat `window.alert` berbahasa Inggris. File yang tepat di batas diterima.
   - GIF dan DOCX lolos saat diunggah, tetapi **ditahan `pattern` saat Publish**.
6. CSP admin:
   - **TIDAK butuh `'unsafe-eval'`.** Decap melewati validasi skema bila eval dilarang. Laporan Tahap 6 yang menyatakan sebaliknya keliru dan sudah dikoreksi.
   - Butuh `style-src 'unsafe-inline'` (Emotion), `img-src blob:` dan `avatars.githubusercontent.com`, serta `connect-src` ke `api.github.com`, `www.githubstatus.com`, dan Worker.
   - Juga **wajib `connect-src blob:`**, karena `uploadBlob` membaca file draft dengan `fetch(blob:)`. Tanpa itu, Publish entri berfoto gagal.
7. Format pesan OAuth:
   - popup mengirim `authorizing:github`;
   - opener memeriksa origin == `base_url` lalu membalas;
   - popup mengirim `authorization:github:success:{json}`.
8. Locale `id` tidak tersedia di Decap, jadi dipakai `en`.
9. Pages build image v3:
   - Default Node 22 dan npm 10. `NODE_VERSION` wajib diisi versi lengkap; `engines` dan nama sandi diabaikan.
   - Node 26.15.0 terpasang. Versi npm yang menjalankan `npm ci` **belum pasti**, karena log hanya menyebut npm 10.9.9 bawaan image.
   - Ini tidak berbahaya, karena `npm ci` tidak meresolusi versi.
   - Opsional: ubah build command menjadi `node -v && npm -v && npm ci && npm run build`.
10. URL final: `https://dwp-kabbogor.pages.dev`, sesuai rencana.
11. Waktu publish dari CMS sampai situs tampil: tidak diukur (keputusan Codes). Build Pages pertama dari clone sampai deploy sekitar 26 detik.
- Uji login dengan **akun admin kedua**: berhasil. Avatar admin tampil di kanan atas.

### 14.5 Temuan teknis penting
- **Cloudflare `_headers`:** header yang sama dari beberapa aturan digabung dengan koma. Karena itu aturan admin melepas dulu header lama (`! Content-Security-Policy`), baru memasang yang baru. Blok `/admin/` ditulis terpisah dari `/admin/*`. COOP sengaja tidak dipasang di admin, karena memutus `window.opener` popup login.
- **CSP situs publik:** `build.inlineStylesheets: 'never'` dan `vite.build.assetsInlineLimit: 0`, sehingga tidak ada `<script>` atau `<style>` inline.
- **Hapus entri lewat Decap hanya menghapus file teksnya.** Foto dan PDF tertinggal di repo.
  - **Pengaman build** (`pengamanDokumen()` di `astro.config.mjs`, hook `astro:build:done`): file dari `public/dokumen/` yang namanya tidak dirujuk satu pun file `.md`/`.yml` di `src/content/` dibuang dari `dist/dokumen/`, sehingga tidak terbit. Daftar diambil dari `public/dokumen/`, bukan `dist/dokumen/`, supaya halaman `/dokumen/index.html` tidak ikut terhapus. File di repo tidak disentuh.
  - Sisa yatim per 14 Desember 2026: 17 foto contoh (entri kegiatan, prestasi, dan berita yang dihapus admin, ditambah `cover.jpg`, `galeri-1.jpg`, `galeri-2.jpg` di berita "bakti-sosial"), serta 2 PDF contoh. Kedua PDF itu kemudian dihapus admin lewat menu Media (commit CMS `89e28bd`, `9efc4ab`).
- **Animasi scroll vs minifier:** lightningcss menggabung `animation-timeline` ke shorthand `animation: … view()`, bentuk yang **diabaikan Chromium** (diuji di Edge 159). Karena itu `animation-timeline`/`-range` ditulis di aturan terpisah `[class~="…"]`. Jangan digabung kembali.
- **`AgendaItem` tidak boleh berisi `<li>`:** `agenda.ts` memakai `li:not([hidden])` untuk pesan "Belum ada agenda".
- **Cache tepi Cloudflare menyimpan file yang sudah dihapus.** Setelah pengaman build aktif, `contoh-program-kerja-2027.pdf` masih 200 (`cf-cache-status: HIT`, age ±30 jam), padahal deploy-nya sudah 404 (dicek dengan `?query` acak). Salinan cache hilang sendiri saat kedaluwarsa. Bila suatu saat ada file sensitif yang harus segera hilang, perhitungkan jeda ini.
- **Rujukan kategori yang hilang tidak menggagalkan build.** Astro mencetak `[ERROR] Invalid content reference`, tetapi exit 0. Akibatnya berita tampil tanpa label kategori dan tidak muncul di filter kategori mana pun.
- **Batas `max` daftar di Decap** baru dicek saat Publish; tombol Add tidak dikunci.
- **Decap tidak menghapus media lama** saat foto diganti. File yang pernah di-commit tetap ada di riwayat Git (§5).
- **Pages Free:** 500 build per bulan, dipakai bersama oleh push dan Publish CMS. Build gagal tidak mengganti situs yang sedang tayang.
- **Alur kerja kode:**
  - selalu `git pull` sebelum mengedit, karena CMS juga membuat commit ke `main`;
  - `git pull --rebase` sebelum push;
  - force-push diblokir.
- **Pengujian dengan Edge headless dari WSL:** lebar jendela minimum sekitar 500 px, jadi tangkapan yang lebih sempit terpotong. Ini bukan bug situs.
- **Logo resmi** (`src/assets/logo/logo-dwp.png`) dibuat dari PNG kiriman Codes, yang latar kotak-kotaknya palsu (tanpa kanal alfa) dan bentuknya tergencet 3%. Latar dibuang dengan masker elips, lalu bentuknya dibulatkan kembali. Favicon `public/favicon.ico` (16/32/48) dan `public/apple-touch-icon.png` dibuat dari file yang sama. File vektor resmi akan lebih tajam bila tersedia.
- **Fungsi `satuBaris()`** di `src/lib/situs.ts` menjaga "Kabupaten/Kab./Kota/Jawa + kata berikutnya" tetap satu baris.

### 14.6 Aturan kerja tambahan
- **Jangan memakai `npx` sama sekali**, termasuk `npx --no-install`. Gunakan `npm run <script>` atau `node_modules/.bin/<bin>`.
- Jika `node -v` masih v20, awali perintah dengan `. ~/.nvm/nvm.sh && nvm use >/dev/null &&`.
- Matikan hanya proses yang dijalankan Claude sendiri. Port 4321–4322 bisa sedang dipakai `npm run dev` milik Codes.
- Satu commit per perubahan, ditutup trailer `Co-Authored-By`. Push hanya oleh Codes atau atas izinnya.
- **Batas peran:** Claude hanya mengubah desain dan logika situs. Konten yang diisi admin lewat CMS (`src/content/`) diperbaiki admin sendiri; Claude cukup melaporkan masalah konten yang ditemukan.

### 14.7 Tertunda dan menunggu keputusan Codes
1. **`media_processing` Decap** (resize dan hapus EXIF/GPS sebelum upload): **JANGAN diaktifkan** tanpa persetujuan eksplisit.
2. **Data kontak asli** masih contoh: email, telepon, dan Instagram di `pengaturan.yml`. Akan diisi nanti.
3. **Konten berita kabaret:** sisa perbaikan (spasi judul, alt sampul, slug, sumber artikel) **diurus admin**, bukan Claude (§14.6).
4. **Build command yang mencetak versi npm** (§14.4 #9) disetujui. Perubahannya dilakukan Codes di dashboard Pages: `node -v && npm -v && npm ci && npm run build`.
