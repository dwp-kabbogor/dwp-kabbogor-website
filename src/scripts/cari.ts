/**
 * Pencarian sisi browser tanpa dependency (§2.2).
 *
 * - Memuat /search-index.json sekali (same-origin, sesuai CSP `connect-src 'self'`).
 * - Semua kata yang diketik harus ditemukan (AND), tanpa membedakan huruf
 *   besar/kecil maupun tanda diakritik.
 * - Hasil ditulis dengan textContent (bukan innerHTML) sehingga isi konten
 *   tidak bisa menyisipkan HTML/skrip.
 * - Kata kunci disimpan di URL (?q=...) agar hasil bisa dibagikan.
 */
import type { ItemPencarian } from '../pages/search-index.json';

const form = document.querySelector<HTMLFormElement>('[data-cari="form"]');
const input = document.querySelector<HTMLInputElement>('[data-cari="input"]');
const status = document.querySelector<HTMLElement>('[data-cari="status"]');
const hasil = document.querySelector<HTMLOListElement>('[data-cari="hasil"]');

const normal = (s: string) =>
  s.toLocaleLowerCase('id').normalize('NFD').replace(/[̀-ͯ]/g, '');

const fmtTanggal = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeZone: 'Asia/Jakarta' });

let indeks: (ItemPencarian & { teks: string })[] | null = null;

async function muatIndeks() {
  if (indeks) return indeks;
  const res = await fetch('/search-index.json');
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data: ItemPencarian[] = await res.json();
  indeks = data.map((d) => ({ ...d, teks: normal(`${d.judul} ${d.ringkasan} ${d.kategori}`) }));
  return indeks;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, kelas: string, teks?: string) {
  const e = document.createElement(tag);
  e.className = kelas;
  if (teks !== undefined) e.textContent = teks;
  return e;
}

function tampilkan(item: ItemPencarian[], kata: string) {
  if (!hasil || !status) return;
  hasil.replaceChildren(
    ...item.map((d) => {
      const li = el('li', 'rounded-lg border border-espresso/15 bg-white p-4');
      li.append(el('p', 'text-xs font-semibold text-gold-dark', d.kategori));
      const h = el('h2', 'mt-1 font-bold leading-snug');
      const a = el('a', 'text-terracotta-dark underline underline-offset-4', d.judul);
      a.href = d.url;
      h.append(a);
      li.append(h);
      const t = el('time', 'text-sm', fmtTanggal.format(new Date(d.tanggal)));
      t.dateTime = d.tanggal;
      li.append(t);
      if (d.ringkasan) li.append(el('p', 'mt-1 text-sm', d.ringkasan));
      return li;
    }),
  );
  status.textContent = kata
    ? item.length
      ? `Ditemukan ${item.length} hasil untuk "${kata}".`
      : `Tidak ada hasil untuk "${kata}". Coba kata lain yang lebih umum.`
    : '';
}

async function cari(kata: string) {
  const bersih = kata.trim();
  const url = new URL(location.href);
  if (bersih) url.searchParams.set('q', bersih);
  else url.searchParams.delete('q');
  history.replaceState(null, '', url);

  if (!bersih) return tampilkan([], '');
  try {
    const data = await muatIndeks();
    const kunci = normal(bersih).split(/\s+/).filter(Boolean);
    tampilkan(data.filter((d) => kunci.every((k) => d.teks.includes(k))), bersih);
  } catch {
    if (status) status.textContent = 'Gagal memuat data pencarian. Periksa koneksi lalu muat ulang halaman.';
  }
}

if (form && input) {
  let tunda: number | undefined;
  input.addEventListener('input', () => {
    clearTimeout(tunda);
    tunda = window.setTimeout(() => cari(input.value), 200);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    cari(input.value);
  });
  const awal = new URLSearchParams(location.search).get('q') ?? '';
  if (awal) {
    input.value = awal;
    cari(awal);
  }
}
