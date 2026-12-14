# Font Roboto (self-host)

Situs memakai **Roboto** yang di-host sendiri (CLAUDE.md §3.3: tanpa Google Fonts CDN).
File ini **bukan** dependency npm; hanya file font yang di-commit ke repo.

| File | Isi | SHA-256 |
|---|---|---|
| `roboto-latin.woff2` | Roboto tegak, variable font berat 100–900, subset latin | `1404ca348bd75ef836f4dd8b6f2cc719458642d1237c368296b2fc652dca47dc` |
| `roboto-latin-italic.woff2` | Roboto miring, variable font berat 100–900, subset latin | `14f23757c6b41b4b6c0b967ca3fa74ff47a868728158373461c4e6e4b6368f19` |

- Sumber: Google Fonts (`fonts.gstatic.com/s/roboto/v51/…`), diunduh 14 Desember 2026 dari CSS
  `https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,100..900;1,100..900`, blok `/* latin */`.
- Lisensi: SIL Open Font License 1.1 (`OFL.txt`, dari `github.com/google/fonts/ofl/roboto`).
- Subset latin sudah mencakup semua huruf Bahasa Indonesia. Karakter di luar subset
  memakai font sistem cadangan (lihat `--font-sans` di `src/styles/global.css`).
- Dipakai lewat `@font-face` di `src/styles/global.css`. Vite memberi hash pada nama file
  saat build (`/_astro/…`), jadi tersaji dari origin sendiri dan aman untuk CSP `font-src 'self'`.
