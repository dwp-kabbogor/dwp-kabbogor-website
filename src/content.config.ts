/**
 * Skema content collections (CLAUDE.md §4).
 *
 * Lokasi file ini (src/content.config.ts) sudah diverifikasi untuk Astro 7.4.14.
 * Semua konten ada di src/content/<koleksi>/ dan diedit admin lewat Decap CMS.
 *
 * Pola penyimpanan foto (§4.1): koleksi yang punya foto disimpan sebagai
 *   src/content/<koleksi>/<slug>/index.md   + file foto di folder yang sama.
 * Di frontmatter, foto cukup ditulis nama filenya (mis. `foto-1.jpg`, seperti
 * yang dihasilkan Decap dengan media_folder/public_folder kosong). Astro
 * mengenalinya sebagai `./foto-1.jpg` selama file itu ada, lalu helper
 * `image()` memvalidasi dan mengoptimasinya (WebP/responsif) saat build.
 * Id entri = nama folder (akhiran `/index` dibuang otomatis oleh Astro).
 */
import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

/** Pola entri berfolder (punya foto). */
const entriBerfolder = (koleksi: string) =>
  glob({ pattern: '*/index.md', base: `./src/content/${koleksi}` });

/** Pola entri data tanpa foto: satu file YAML per entri. */
const entriYaml = (koleksi: string) =>
  glob({ pattern: '*.yml', base: `./src/content/${koleksi}` });

/** Pola koleksi satu-file (beranda, profil, pengaturan). */
const fileTunggal = (koleksi: string) =>
  glob({ pattern: `${koleksi}.yml`, base: `./src/content/${koleksi}` });

const teksWajib = (label: string) => z.string().trim().min(1, `${label} wajib diisi`);

/**
 * Decap menyimpan field opsional yang dikosongkan sebagai "" atau objek kosong
 * ({ src: '', alt: '' }). Ubah keduanya menjadi `undefined` agar dianggap "tidak diisi".
 */
const kosongJadiUndefined = (v: unknown) => {
  if (v === '' || v === null) return undefined;
  if (typeof v === 'object' && !Array.isArray(v) && !(v as { src?: unknown }).src) return undefined;
  return v;
};

/* ---------------------------------------------------------------- koleksi berulang */

const kategori = defineCollection({
  loader: entriYaml('kategori'),
  schema: z.object({
    nama: teksWajib('Nama kategori'),
    // Nilai `slug` juga menjadi id entri (aturan bawaan glob loader Astro),
    // sehingga relasi dari berita merujuk ke nilai ini.
    slug: z
      .string()
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'Slug hanya huruf kecil, angka, dan tanda hubung'),
  }),
});

const berita = defineCollection({
  loader: entriBerfolder('berita'),
  schema: ({ image }) => {
    const foto = z.object({ src: image(), alt: teksWajib('Teks alternatif foto') });
    return z.object({
      title: teksWajib('Judul'),
      date: z.coerce.date(),
      kategori: reference('kategori'),
      cover: foto,
      galeri: z.array(foto).max(6, 'Galeri maksimal 6 foto').optional(),
      ringkasan: teksWajib('Ringkasan'),
    });
  },
});

const prestasi = defineCollection({
  loader: entriBerfolder('prestasi'),
  schema: ({ image }) => {
    const foto = z.object({ src: image(), alt: teksWajib('Teks alternatif foto') });
    return z.object({
      title: teksWajib('Judul'),
      date: z.coerce.date(),
      tingkat: z.string().trim().optional(),
      foto: z.array(foto).min(1, 'Minimal satu foto').max(3, 'Maksimal 3 foto'),
      ringkasan: teksWajib('Ringkasan'),
    });
  },
});

const kegiatan = defineCollection({
  loader: entriBerfolder('kegiatan'),
  schema: ({ image }) => {
    const foto = z.object({ src: image(), alt: teksWajib('Teks alternatif foto') });
    return z.object({
      title: teksWajib('Judul'),
      date: z.coerce.date(),
      lokasi: teksWajib('Lokasi'),
      // Target ±5 foto per kegiatan (§2.1); dibatasi 1–10 agar halaman tetap ringan.
      foto: z.array(foto).min(1, 'Minimal satu foto').max(10, 'Maksimal 10 foto'),
      keterangan: z.string().trim().optional(),
    });
  },
});

const agenda = defineCollection({
  loader: entriYaml('agenda'),
  schema: z.object({
    title: teksWajib('Judul'),
    // Hanya tanggal (YYYY-MM-DD). Status "akan datang/lewat" dihitung di
    // browser (§2.2), bukan saat build.
    tanggal: z.coerce.date(),
    waktu: z.string().trim().optional(), // teks bebas, mis. "09.00–12.00 WIB"
    tempat: teksWajib('Tempat'),
    keterangan: z.string().trim().optional(),
  }),
});

const dokumen = defineCollection({
  loader: entriYaml('dokumen'),
  schema: z.object({
    title: teksWajib('Judul'),
    tanggal: z.coerce.date(),
    // PDF disimpan di public/dokumen/ (§4.1), ditulis sebagai path absolut situs.
    file: z
      .string()
      .regex(/^\/dokumen\/[^/]+\.pdf$/i, 'File harus PDF di folder /dokumen/'),
    deskripsi: z.string().trim().optional(),
  }),
});

/* ---------------------------------------------------------------- koleksi satu-file */

const beranda = defineCollection({
  loader: fileTunggal('beranda'),
  schema: ({ image }) =>
    z.object({
      hero: z
        .array(
          z.object({
            src: image(),
            alt: teksWajib('Teks alternatif foto'),
            caption: z.string().trim().optional(),
            // Opsional: foto bisa diklik. Alamat di situs ini (diawali "/", bukan "//")
            // atau alamat lengkap https://. Nilai lain (javascript:, http:) ditolak.
            tautan: z.preprocess(
              kosongJadiUndefined,
              z
                .string()
                .trim()
                .regex(
                  /^(\/(?!\/)\S*|https:\/\/\S+)$/,
                  'Tautan harus diawali "/" (halaman di situs ini) atau "https://"',
                )
                .optional(),
            ),
          }),
        )
        .min(1, 'Minimal satu foto hero')
        .max(5, 'Maksimal 5 foto hero'),
      sambutan_singkat: teksWajib('Sambutan singkat'),
    }),
});

const profil = defineCollection({
  loader: fileTunggal('profil'),
  schema: ({ image }) =>
    z.object({
      visi: teksWajib('Visi'),
      misi: z.array(teksWajib('Butir misi')).min(1),
      struktur: z.object({
        bagan: z.preprocess(
          kosongJadiUndefined,
          z.object({ src: image(), alt: teksWajib('Teks alternatif bagan') }).optional(),
        ),
        pengurus: z
          .array(z.object({ jabatan: teksWajib('Jabatan'), nama: teksWajib('Nama') }))
          .default([]),
      }),
      sambutan_ketua: z.object({
        foto: z.preprocess(
          kosongJadiUndefined,
          z.object({ src: image(), alt: teksWajib('Teks alternatif foto') }).optional(),
        ),
        nama: teksWajib('Nama ketua'),
        jabatan: teksWajib('Jabatan'),
        teks: teksWajib('Teks sambutan'),
      }),
    }),
});

const pengaturan = defineCollection({
  loader: fileTunggal('pengaturan'),
  schema: z.object({
    nama_situs: teksWajib('Nama situs'),
    alamat: z.string().trim().optional(),
    email: z.preprocess(kosongJadiUndefined, z.email('Format email tidak valid').optional()),
    telepon: z.string().trim().optional(),
    media_sosial: z
      .array(z.object({ platform: teksWajib('Nama platform'), url: z.url('URL tidak valid') }))
      .default([]),
  }),
});

export const collections = {
  kategori,
  berita,
  prestasi,
  kegiatan,
  agenda,
  dokumen,
  beranda,
  profil,
  pengaturan,
};
