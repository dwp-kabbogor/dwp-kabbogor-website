/**
 * Utilitas tanggal. Semua tampilan memakai zona waktu WIB (Asia/Jakarta).
 *
 * Tanggal di konten ditulis tanpa jam (mis. 2026-12-08) sehingga terbaca
 * sebagai tengah malam UTC; di WIB (UTC+7) tetap tanggal yang sama.
 */
const ZONA = 'Asia/Jakarta';

const fmtPanjang = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: ZONA });
const fmtHari = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: ZONA,
});
const fmtIso = new Intl.DateTimeFormat('en-CA', {
  timeZone: ZONA,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** "8 Desember 2026" */
export const formatTanggal = (d: Date) => fmtPanjang.format(d);

/** "Selasa, 8 Desember 2026" */
export const formatTanggalHari = (d: Date) => fmtHari.format(d);

/** "2026-12-08" (untuk atribut datetime dan perbandingan tanggal). */
export const isoTanggal = (d: Date) => fmtIso.format(d);

/** Tanggal hari ini di WIB, format YYYY-MM-DD. */
export const hariIniWIB = () => fmtIso.format(new Date());
