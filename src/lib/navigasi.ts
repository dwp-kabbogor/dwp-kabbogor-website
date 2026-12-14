/**
 * Daftar menu situs. Dipakai bersama oleh Header (navigasi utama)
 * dan Footer, agar urutan dan alamatnya selalu sama.
 */
export interface MenuItem {
  label: string;
  href: string;
}

/** Navigasi utama sesuai CLAUDE.md §2.1, ditambah Agenda (keputusan Codes, §14.3). */
export const menuUtama: MenuItem[] = [
  { label: 'Beranda', href: '/' },
  { label: 'Berita', href: '/berita/' },
  { label: 'Prestasi', href: '/prestasi/' },
  { label: 'Profil', href: '/profil/' },
  { label: 'Foto Kegiatan', href: '/kegiatan/' },
  { label: 'Agenda', href: '/agenda/' },
];

/** Halaman fitur tambahan (§2.2), ditampilkan di footer. */
export const menuLainnya: MenuItem[] = [
  { label: 'Dokumen', href: '/dokumen/' },
  { label: 'Pencarian', href: '/cari/' },
];

/** True bila `href` adalah halaman yang sedang dibuka (atau induknya). */
export function isAktif(href: string, pathname: string): boolean {
  if (href === '/') return pathname === '/';
  return pathname === href || pathname.startsWith(href);
}
