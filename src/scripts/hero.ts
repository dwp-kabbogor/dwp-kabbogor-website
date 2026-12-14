/*
 * Carousel foto Beranda: berganti otomatis + tombol (sebelumnya/berikutnya,
 * titik per foto, jeda/putar). Tanpa geser (swipe/scroll).
 *
 * Aksesibilitas:
 * - Tombol Jeda/Putar selalu ada (WCAG 2.2.2: konten bergerak > 5 detik harus bisa dihentikan).
 * - Berhenti sementara saat kursor di atas carousel atau fokus keyboard di dalamnya.
 * - prefers-reduced-motion: tidak berganti otomatis dan tanpa animasi pudar.
 * - aria-live "off" saat berjalan otomatis (tidak mengganggu pembaca layar),
 *   "polite" saat dijeda/dikendalikan pengguna.
 * Tanpa JavaScript: foto pertama tampil, tombol tetap tersembunyi.
 */
const JEDA_MS = 10_000; // ganti foto tiap 10 detik

const KELAS_TAMPIL = ['opacity-100', 'visible'];
const KELAS_SEMBUNYI = ['opacity-0', 'invisible'];

function pasang(root: HTMLElement) {
  const slides = [...root.querySelectorAll<HTMLElement>('[data-slide]')];
  if (slides.length < 2) return;

  const daftar = root.querySelector<HTMLElement>('[data-hero-daftar]');
  const titik = [...root.querySelectorAll<HTMLButtonElement>('[data-hero-titik]')];
  const tombolSebelum = root.querySelector<HTMLButtonElement>('[data-hero-sebelum]');
  const tombolBerikut = root.querySelector<HTMLButtonElement>('[data-hero-berikut]');
  const tombolJeda = root.querySelector<HTMLButtonElement>('[data-hero-jeda]');
  const ikonJeda = root.querySelector<SVGElement>('[data-ikon="jeda"]');
  const ikonPutar = root.querySelector<SVGElement>('[data-ikon="putar"]');
  const labelJeda = root.querySelector<HTMLElement>('[data-hero-jeda-label]');

  const kurangiGerak = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let indeks = 0;
  let timer: number | undefined;
  let dijedaPengguna = kurangiGerak;
  let disorot = false; // kursor di atas / fokus di dalam

  root.querySelectorAll<HTMLElement>('[data-hero-kontrol]').forEach((el) => {
    el.hidden = false;
  });

  function tampilkan(baru: number) {
    indeks = (baru + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const aktif = i === indeks;
      s.classList.remove(...(aktif ? KELAS_SEMBUNYI : KELAS_TAMPIL));
      s.classList.add(...(aktif ? KELAS_TAMPIL : KELAS_SEMBUNYI));
      s.setAttribute('aria-hidden', String(!aktif));
    });
    titik.forEach((t, i) => {
      if (i === indeks) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
  }

  function berhenti() {
    window.clearInterval(timer);
    timer = undefined;
  }

  function mulai() {
    berhenti();
    if (!dijedaPengguna && !disorot && !document.hidden) {
      timer = window.setInterval(() => tampilkan(indeks + 1), JEDA_MS);
    }
    daftar?.setAttribute('aria-live', timer === undefined ? 'polite' : 'off');
  }

  function perbaruiTombolJeda() {
    if (!tombolJeda) return;
    if (labelJeda) labelJeda.textContent = dijedaPengguna ? 'Putar' : 'Jeda';
    ikonJeda?.classList.toggle('hidden', dijedaPengguna);
    ikonPutar?.classList.toggle('hidden', !dijedaPengguna);
  }

  tombolSebelum?.addEventListener('click', () => { tampilkan(indeks - 1); mulai(); });
  tombolBerikut?.addEventListener('click', () => { tampilkan(indeks + 1); mulai(); });
  titik.forEach((t, i) => t.addEventListener('click', () => { tampilkan(i); mulai(); }));
  tombolJeda?.addEventListener('click', () => {
    dijedaPengguna = !dijedaPengguna;
    perbaruiTombolJeda();
    mulai();
  });

  // Fokus hanya menjeda bila dari keyboard (:focus-visible); klik mouse pada tombol
  // tidak membuat carousel berhenti terus setelah kursor pergi.
  const fokusKeyboard = () => root.querySelector(':focus-visible') !== null;
  root.addEventListener('mouseenter', () => { disorot = true; mulai(); });
  root.addEventListener('mouseleave', () => { disorot = fokusKeyboard(); mulai(); });
  root.addEventListener('focusin', () => { disorot = fokusKeyboard() || root.matches(':hover'); mulai(); });
  root.addEventListener('focusout', (e) => {
    if (!root.contains(e.relatedTarget as Node | null)) { disorot = root.matches(':hover'); mulai(); }
  });
  document.addEventListener('visibilitychange', mulai);

  tampilkan(0);
  perbaruiTombolJeda();
  mulai();
}

document.querySelectorAll<HTMLElement>('[data-hero]').forEach(pasang);
