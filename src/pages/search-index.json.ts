/**
 * Indeks pencarian statis (§2.2): /search-index.json
 * Dibuat saat build, berisi judul, ringkasan, kategori, tanggal, dan URL.
 * Penyaringan dilakukan di browser oleh src/scripts/cari.ts (tanpa dependency).
 */
import type { APIRoute } from 'astro';
import {
  agendaTerurut,
  beritaTerurut,
  dokumenTerurut,
  idAgenda,
  kategoriTerurut,
  kegiatanTerurut,
  prestasiTerurut,
} from '../lib/konten';
import { isoTanggal } from '../lib/tanggal';

export interface ItemPencarian {
  judul: string;
  ringkasan: string;
  kategori: string;
  /** YYYY-MM-DD */
  tanggal: string;
  url: string;
}

export const GET: APIRoute = async () => {
  const [berita, kategori, prestasi, kegiatan, agenda, dokumen] = await Promise.all([
    beritaTerurut(),
    kategoriTerurut(),
    prestasiTerurut(),
    kegiatanTerurut(),
    agendaTerurut(),
    dokumenTerurut(),
  ]);
  const namaKategori = new Map(kategori.map((k) => [k.id, k.data.nama]));

  const item: ItemPencarian[] = [
    ...berita.map((b) => ({
      judul: b.data.title,
      ringkasan: b.data.ringkasan,
      kategori: `Berita · ${namaKategori.get(b.data.kategori.id) ?? ''}`,
      tanggal: isoTanggal(b.data.date),
      url: `/berita/${b.id}/`,
    })),
    ...prestasi.map((p) => ({
      judul: p.data.title,
      ringkasan: p.data.ringkasan,
      kategori: p.data.tingkat ? `Prestasi · ${p.data.tingkat}` : 'Prestasi',
      tanggal: isoTanggal(p.data.date),
      url: `/prestasi/${p.id}/`,
    })),
    ...kegiatan.map((k) => ({
      judul: k.data.title,
      ringkasan: [k.data.lokasi, k.data.keterangan].filter(Boolean).join(' – '),
      kategori: 'Foto Kegiatan',
      tanggal: isoTanggal(k.data.date),
      url: `/kegiatan/${k.id}/`,
    })),
    ...agenda.map((a) => ({
      judul: a.data.title,
      ringkasan: [a.data.tempat, a.data.waktu, a.data.keterangan].filter(Boolean).join(' – '),
      kategori: 'Agenda',
      tanggal: isoTanggal(a.data.tanggal),
      url: `/agenda/#${idAgenda(a.id)}`,
    })),
    ...dokumen.map((d) => ({
      judul: d.data.title,
      ringkasan: d.data.deskripsi ?? '',
      kategori: 'Dokumen',
      tanggal: isoTanggal(d.data.tanggal),
      url: `/dokumen/#dokumen-${d.id}`,
    })),
  ].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return new Response(JSON.stringify(item), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
};
