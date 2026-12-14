/**
 * Kelas Tailwind yang dipakai bersama beberapa halaman, agar tampilan seragam.
 *
 * Gaya situs BERSUDUT SIKU (keputusan Codes, 14 Des 2026): jangan memakai
 * kelas rounded-* di mana pun, termasuk tombol, kartu, foto, dan lencana.
 */

/**
 * Panel bertint peach 35% (≈ #FBE2D7) di belakang daftar kartu, agar kartu putih lebih menonjol.
 * Dipakai di Beranda (per section) dan halaman daftar Berita, Prestasi, Foto Kegiatan.
 *
 * Kontras di atas panel (CLAUDE.md §14.3):
 * - teks dan tautan biasa WAJIB espresso (12,04);
 * - judul terracotta-dark 3,85: hanya lulus untuk teks besar (≥ 24px tebal);
 * - terracotta-dark dan gold-dark untuk teks biasa < 4,5: dilarang langsung di atas panel
 *   (di dalam kartu putih tetap boleh: terracotta-dark/putih 4,76, gold-dark/putih 4,81).
 */
export const panelBertint = 'bg-peach/35 p-5 sm:p-8';

/** Kartu putih statis (informasi, tidak bisa diklik): sudut siku, garis tipis, bayangan lembut. */
export const kartuStatis = 'bg-white shadow-sm ring-1 ring-espresso/10';

/**
 * Kartu putih yang BISA DIKLIK: seperti kartuStatis, tetapi terangkat saat disorot.
 * Efek terangkat hanya untuk kartu bertautan, agar tidak memberi kesan palsu bisa diklik.
 * Pasangkan dengan `group` bila isi kartu ikut bereaksi saat hover.
 */
export const kartu = `${kartuStatis} transition duration-300 hover:shadow-xl hover:shadow-espresso/10 motion-safe:hover:-translate-y-1`;

/** Tombol utama: putih di atas terracotta-dark (4,76), hover espresso (14,91). */
export const tombolUtama =
  'inline-flex items-center justify-center gap-2 bg-terracotta-dark px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-espresso';

/** Tombol/pil sekunder di atas ivory, putih, atau panel bertint: teks espresso. */
export const tombolSekunder =
  'inline-flex items-center justify-center gap-2 bg-white px-5 py-2.5 font-semibold text-espresso shadow-sm ring-1 ring-espresso/15 transition hover:bg-peach';
