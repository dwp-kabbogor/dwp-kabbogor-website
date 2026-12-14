/**
 * Kelas Tailwind yang dipakai bersama beberapa halaman.
 */

/**
 * Panel bertint peach 35% (≈ #FBE2D7) di belakang daftar kartu, agar kartu putih lebih menonjol.
 * Dipakai di Beranda (per section) dan halaman daftar Berita, Prestasi, Foto Kegiatan.
 *
 * Kontras di atas panel (CLAUDE.md §14.3):
 * - teks dan tautan biasa WAJIB espresso (12,04);
 * - judul terracotta-dark 3,85: hanya lulus untuk teks besar (≥ 24px tebal);
 * - terracotta-dark dan gold-dark untuk teks biasa < 4,5: dilarang langsung di atas panel
 *   (di dalam kartu putih tetap boleh).
 */
export const panelBertint = 'rounded-xl bg-peach/35 p-5 sm:p-8';
