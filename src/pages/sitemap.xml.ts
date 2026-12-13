/**
 * Sitemap buatan sendiri (§2.2), tanpa @astrojs/sitemap: /sitemap.xml
 * Daftar URL disusun dari koleksi dan fungsi pagination yang SAMA dengan
 * halaman, sehingga selalu sinkron.
 */
import type { APIRoute } from 'astro';
import {
  beritaTerurut,
  halamanLanjutan,
  kategoriTerurut,
  kegiatanTerurut,
  prestasiTerurut,
  urlHalaman,
} from '../lib/konten';
import { isoTanggal } from '../lib/tanggal';

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  if (!site) throw new Error('`site` belum diatur di astro.config.mjs');
  const [berita, kategori, prestasi, kegiatan] = await Promise.all([
    beritaTerurut(),
    kategoriTerurut(),
    prestasiTerurut(),
    kegiatanTerurut(),
  ]);

  const url: { loc: string; lastmod?: string }[] = [
    { loc: '/' },
    { loc: '/berita/' },
    ...halamanLanjutan(berita.length).map((n) => ({ loc: urlHalaman('/berita/', n) })),
    ...kategori.flatMap((k) => {
      const dasar = `/berita/kategori/${k.id}/`;
      const jumlah = berita.filter((b) => b.data.kategori.id === k.id).length;
      return [{ loc: dasar }, ...halamanLanjutan(jumlah).map((n) => ({ loc: urlHalaman(dasar, n) }))];
    }),
    ...berita.map((b) => ({ loc: `/berita/${b.id}/`, lastmod: isoTanggal(b.data.date) })),
    { loc: '/prestasi/' },
    ...prestasi.map((p) => ({ loc: `/prestasi/${p.id}/`, lastmod: isoTanggal(p.data.date) })),
    { loc: '/profil/' },
    { loc: '/kegiatan/' },
    ...kegiatan.map((k) => ({ loc: `/kegiatan/${k.id}/`, lastmod: isoTanggal(k.data.date) })),
    { loc: '/agenda/' },
    { loc: '/dokumen/' },
    { loc: '/cari/' },
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${url
  .map(
    (u) =>
      `  <url><loc>${esc(new URL(u.loc, site).href)}</loc>${u.lastmod ? `<lastmod>${u.lastmod}</lastmod>` : ''}</url>`,
  )
  .join('\n')}
</urlset>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
