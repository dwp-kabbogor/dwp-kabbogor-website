// @ts-check
// Konfigurasi Astro untuk website DWP Kabupaten Bogor.
// Catatan: paket `astro` dan `@tailwindcss/vite` baru dipasang di Tahap 2,
// jadi file ini belum bisa dijalankan sebelum tahap tersebut selesai.
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import { readdir, readFile, rm } from 'node:fs/promises';

/**
 * Pengaman build: hanya file /dokumen/ yang dirujuk konten yang ikut terbit.
 *
 * Masalahnya (CLAUDE.md §14.5): menghapus entri Dokumen lewat Decap hanya
 * menghapus file .yml-nya. PDF-nya tetap ada di public/dokumen/, ikut tersalin
 * ke dist/dokumen/, dan masih bisa diunduh publik bila alamatnya diketahui.
 *
 * Setelah build selesai, integrasi ini:
 *   1. membaca semua file teks di src/content/ (.md, .yml) dan mengumpulkan
 *      nama file yang dirujuk sebagai `/dokumen/<nama-file>`;
 *   2. menghapus dari dist/dokumen/ setiap file yang berasal dari public/dokumen/
 *      tetapi namanya TIDAK ada di daftar itu. Halaman hasil build seperti
 *      dist/dokumen/index.html (daftar Dokumen) tidak disentuh.
 *
 * Yang dihapus hanya salinan di dist/ (hasil build), bukan file di repo.
 * File di public/dokumen/ tetap ada di repo dan riwayat Git; untuk membersihkannya
 * admin memakai menu Media di CMS (lihat docs/PANDUAN-ADMIN.md).
 * Tanpa dependency: hanya modul bawaan Node.
 */
function pengamanDokumen() {
  /** @type {URL} */
  let root;
  /** @type {URL} */
  let publicDir;
  return {
    name: 'dwp:pengaman-dokumen',
    hooks: {
      'astro:config:done': ({ config }) => {
        root = config.root;
        publicDir = config.publicDir;
      },
      'astro:build:done': async ({ dir, logger }) => {
        // 1. Kumpulkan rujukan /dokumen/<nama> dari seluruh konten.
        const konten = new URL('src/content/', root);
        const dirujuk = new Set();
        const entri = await readdir(konten, { recursive: true, withFileTypes: true });
        for (const e of entri) {
          if (!e.isFile() || !/\.(md|ya?ml)$/i.test(e.name)) continue;
          const teks = await readFile(`${e.parentPath}/${e.name}`, 'utf8');
          for (const m of teks.matchAll(/\/dokumen\/([^\s"'()<>\[\]]+)/g)) {
            let nama = m[1];
            try {
              nama = decodeURIComponent(nama);
            } catch {
              // biarkan apa adanya bila bukan URL-encoding yang valid
            }
            dirujuk.add(nama);
          }
        }

        // 2. Buang salinan file public/dokumen/ yang tidak dirujuk.
        //    Daftar diambil dari public/dokumen/, bukan dari dist/dokumen/,
        //    supaya halaman /dokumen/index.html hasil build tidak ikut terhapus.
        let isi;
        try {
          isi = await readdir(new URL('dokumen/', publicDir), { withFileTypes: true });
        } catch {
          return; // tidak ada folder public/dokumen/: tidak ada yang perlu dicek
        }
        const folder = new URL('dokumen/', dir);
        const dibuang = [];
        for (const f of isi) {
          if (!f.isFile() || dirujuk.has(f.name)) continue;
          await rm(new URL(encodeURIComponent(f.name), folder), { force: true });
          dibuang.push(f.name);
        }
        if (dibuang.length) {
          logger.warn(
            `${dibuang.length} file di /dokumen/ tidak dirujuk konten mana pun, ` +
              `jadi tidak ikut terbit: ${dibuang.join(', ')}`,
          );
        } else {
          logger.info('Semua file /dokumen/ dirujuk konten.');
        }
      },
    },
  };
}

export default defineConfig({
  // URL final Cloudflare Pages. [VERIFIKASI no. 10] Ganti jika Cloudflare
  // memberi akhiran acak karena nama `dwp-kabbogor` sudah dipakai.
  site: 'https://dwp-kabbogor.pages.dev',

  // Situs statis murni (default Astro), tanpa adapter server.
  output: 'static',

  integrations: [pengamanDokumen()],

  build: {
    // Semua CSS jadi file .css terpisah, tidak pernah <style> inline,
    // supaya CSP `style-src 'self'` (§8) tidak perlu 'unsafe-inline'.
    inlineStylesheets: 'never',
  },

  vite: {
    plugins: [tailwindcss()],
    build: {
      // Astro menyisipkan <script> < batas ini langsung ke HTML (inline).
      // Nilai 0 = tidak pernah inline, sehingga CSP `script-src 'self'` (§8)
      // tidak perlu 'unsafe-inline' atau hash. Juga mencegah aset kecil
      // dijadikan data: URI.
      assetsInlineLimit: 0,
    },
  },
});
