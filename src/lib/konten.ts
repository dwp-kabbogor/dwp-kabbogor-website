/**
 * Pengambilan dan pengurutan koleksi, plus pagination.
 * Dipakai bersama oleh halaman, sitemap, dan indeks pencarian agar
 * daftar URL yang dihasilkan selalu konsisten.
 */
import { getCollection, getEntry } from 'astro:content';
import { isoTanggal } from './tanggal';

/** Jumlah kartu per halaman daftar berita. */
export const PER_HALAMAN = 9;

const terbaru = <T extends { data: { date: Date } }>(a: T, b: T) =>
  b.data.date.valueOf() - a.data.date.valueOf();

export const beritaTerurut = async () => (await getCollection('berita')).sort(terbaru);
export const prestasiTerurut = async () => (await getCollection('prestasi')).sort(terbaru);
export const kegiatanTerurut = async () => (await getCollection('kegiatan')).sort(terbaru);

export const kategoriTerurut = async () =>
  (await getCollection('kategori')).sort((a, b) => a.data.nama.localeCompare(b.data.nama, 'id'));

/** Agenda urut tanggal naik (terdekat dulu). */
export const agendaTerurut = async () =>
  (await getCollection('agenda')).sort((a, b) => a.data.tanggal.valueOf() - b.data.tanggal.valueOf());

export const dokumenTerurut = async () =>
  (await getCollection('dokumen')).sort((a, b) => b.data.tanggal.valueOf() - a.data.tanggal.valueOf());

export async function getSingleton<K extends 'beranda' | 'profil'>(nama: K) {
  const entri = await getEntry(nama, nama);
  if (!entri) throw new Error(`File src/content/${nama}/${nama}.yml tidak ditemukan.`);
  return entri.data;
}

/* ------------------------------------------------------------------ pagination */

/** URL halaman ke-n dari sebuah daftar. Halaman 1 = URL dasar. */
export const urlHalaman = (dasar: string, n: number) => (n <= 1 ? dasar : `${dasar}halaman/${n}/`);

export function paginasi<T>(semua: T[], halaman: number, per = PER_HALAMAN) {
  const totalHalaman = Math.max(1, Math.ceil(semua.length / per));
  return {
    isi: semua.slice((halaman - 1) * per, halaman * per),
    halaman,
    totalHalaman,
  };
}

/** Nomor halaman 2..n (halaman 1 dibuat oleh index.astro). */
export const halamanLanjutan = (jumlah: number, per = PER_HALAMAN) =>
  Array.from({ length: Math.max(0, Math.ceil(jumlah / per) - 1) }, (_, i) => i + 2);

/* ------------------------------------------------------------------ agenda */

/** Id elemen HTML untuk satu agenda, dipakai tautan dari pencarian. */
export const idAgenda = (id: string) => `agenda-${id}`;

/** Agenda yang belum lewat menurut tanggal `hariIni` (YYYY-MM-DD). */
export const belumLewat = (tanggal: Date, hariIni: string) => isoTanggal(tanggal) >= hariIni;
