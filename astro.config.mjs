// @ts-check
// Konfigurasi Astro untuk website DWP Kabupaten Bogor.
// Catatan: paket `astro` dan `@tailwindcss/vite` baru dipasang di Tahap 2,
// jadi file ini belum bisa dijalankan sebelum tahap tersebut selesai.
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  // URL final Cloudflare Pages. [VERIFIKASI no. 10] Ganti jika Cloudflare
  // memberi akhiran acak karena nama `dwp-kabbogor` sudah dipakai.
  site: 'https://dwp-kabbogor.pages.dev',

  // Situs statis murni (default Astro), tanpa adapter server.
  output: 'static',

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
