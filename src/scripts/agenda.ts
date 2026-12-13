/**
 * Status agenda "Akan Datang" / "Sudah Lewat" dihitung DI BROWSER (§2.2),
 * karena situs hanya di-build ulang saat admin publish sehingga status
 * hasil build bisa basi.
 *
 * Cara kerja:
 * - Setiap butir agenda punya atribut data-tanggal="YYYY-MM-DD".
 * - "Hari ini" dihitung dalam zona waktu WIB, apa pun zona waktu perangkat.
 * - Agenda pada hari ini masih dianggap "akan datang".
 *
 * Halaman Agenda: butir dipindah ke daftar [data-agenda="akan"] atau
 *   [data-agenda="lewat"], diurutkan, lalu pesan kosong ditampilkan bila perlu.
 * Beranda: [data-agenda="terdekat"] hanya menampilkan maksimal
 *   data-batas butir yang belum lewat.
 *
 * Tanpa JavaScript, pengelompokan hasil build tetap tampil (fallback).
 * Skrip ini dibundel sebagai file .js terpisah (bukan inline) agar
 * sesuai dengan CSP `script-src 'self'`.
 */

const hariIni = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Jakarta',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).format(new Date());

const tanggalDari = (el: HTMLElement) => el.dataset.tanggal ?? '';
const sudahLewat = (el: HTMLElement) => tanggalDari(el) < hariIni;

function aturKosong(daftar: HTMLElement) {
  const pesan = document.querySelector<HTMLElement>(`[data-kosong="${daftar.dataset.agenda}"]`);
  if (pesan) pesan.hidden = daftar.querySelector('li:not([hidden])') !== null;
}

function halamanAgenda(akan: HTMLElement, lewat: HTMLElement) {
  const semua = [
    ...akan.querySelectorAll<HTMLElement>('li[data-tanggal]'),
    ...lewat.querySelectorAll<HTMLElement>('li[data-tanggal]'),
  ];
  const urut = (arah: 1 | -1) => (a: HTMLElement, b: HTMLElement) =>
    arah * tanggalDari(a).localeCompare(tanggalDari(b));

  semua.filter((el) => !sudahLewat(el)).sort(urut(1)).forEach((el) => akan.append(el));
  semua.filter(sudahLewat).sort(urut(-1)).forEach((el) => lewat.append(el));

  aturKosong(akan);
  aturKosong(lewat);
}

function agendaTerdekat(daftar: HTMLElement) {
  const batas = Number(daftar.dataset.batas ?? 3);
  let tampil = 0;
  daftar.querySelectorAll<HTMLElement>('li[data-tanggal]').forEach((el) => {
    const tunjukkan = !sudahLewat(el) && tampil < batas;
    el.hidden = !tunjukkan;
    if (tunjukkan) tampil++;
  });
  aturKosong(daftar);
}

const akan = document.querySelector<HTMLElement>('[data-agenda="akan"]');
const lewat = document.querySelector<HTMLElement>('[data-agenda="lewat"]');
if (akan && lewat) halamanAgenda(akan, lewat);

const terdekat = document.querySelector<HTMLElement>('[data-agenda="terdekat"]');
if (terdekat) agendaTerdekat(terdekat);
