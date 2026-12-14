/**
 * Identitas situs.
 * Data yang bisa diubah admin (nama situs, alamat, kontak, media sosial)
 * diambil dari koleksi CMS `pengaturan` lewat `getPengaturan()`.
 * Nilai di bawah hanya pelengkap yang tidak ada di CMS.
 */
import { getEntry } from 'astro:content';

export const situs = {
  /** Nama singkat untuk akhiran <title>. */
  namaPendek: 'DWP Kab. Bogor',
  /** Deskripsi default untuk meta description. */
  deskripsi: 'Kegiatan dan aktivitas Dharma Wanita Persatuan Kabupaten Bogor.',
};

/** Data koleksi `pengaturan` (src/content/pengaturan/pengaturan.yml). */
export async function getPengaturan() {
  const entri = await getEntry('pengaturan', 'pengaturan');
  if (!entri) {
    throw new Error('File src/content/pengaturan/pengaturan.yml tidak ditemukan.');
  }
  return entri.data;
}

/**
 * Menjaga nama wilayah tetap satu baris saat teks dipatah ke baris baru,
 * mis. "Kabupaten Bogor", "Kab. Bogor", "Kota Bogor", "Jawa Barat":
 * spasi sesudah kata-kata itu diganti spasi tak-terputus (U+00A0).
 */
export function satuBaris(teks: string): string {
  return teks.replace(/\b(Kabupaten|Kab\.|Kota|Jawa)\s+(?=\S)/g, '$1 ');
}
