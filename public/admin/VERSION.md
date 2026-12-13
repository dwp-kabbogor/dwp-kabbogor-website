# Bundle Decap CMS (terkunci, CLAUDE.md §6.7)

| Item | Nilai |
|---|---|
| Paket | `decap-cms` |
| Versi | **3.19.0** |
| Tanggal rilis di npm | 2026-12-03 (umur 9 hari saat dipasang) |
| Tanggal dipasang | 2026-12-13 |
| Publisher | GitHub Actions (OIDC), repo `decaporg/decap-cms`, provenance ada |
| `dist.integrity` (npm) | `sha512-YEoz7xv9WPxM+T6ZAeV2/3axyChLyZQn9/od1HC1EFV2PtGI+uSfC995VVZmhd3RD+xV00CxEB8QO2T3VUgRXQ==` |
| Integrity tarball hasil `npm pack` | identik dengan baris di atas (dihitung ulang dengan `openssl dgst -sha512`) |

## File yang disalin dari `package/dist/` di tarball

| File | SHA-256 |
|---|---|
| `decap-cms.js` | `3f9252c1f45ed0ec9d7dcffc1fd3bc9427f311ecb66276d88645928f20773137` |
| `decap-cms.js.LICENSE.txt` | `cb88796ffd40f8309d6a56be786f91c2330a54c6a07bcd5968cd960d32464246` |

Cek ulang kapan saja:

```bash
sha256sum public/admin/decap-cms.js public/admin/decap-cms.js.LICENSE.txt
```

## File yang sengaja TIDAK disalin

Bundle 3.19.0 dipecah oleh webpack. Selain `decap-cms.js`, tarball berisi:

- 91 potongan `N.decap-cms.js` berisi mode bahasa CodeMirror. Hanya dimuat oleh widget
  `code` dan komponen "code block" di editor Markdown. Keduanya tidak dipakai di
  `config.yml` (`editor_components: []`).
- 3 potongan `@jsquash/webp` + 2 file `.wasm`. Hanya dimuat bila `media_processing`
  memakai format `webp`. Tidak dipakai.
- `cms.js`, `cms.css`, dan semua `*.map` (versi bundle lain dan source map).

Jika kelak widget `code` atau `media_processing` WebP diaktifkan, potongan-potongan itu
harus ikut disalin dari tarball versi yang SAMA ke folder ini (beserta hash-nya),
karena webpack memuatnya dari folder yang sama dengan `decap-cms.js`.

## Cara memperbarui (hanya atas permintaan Codes)

1. Pilih versi 3.x yang sudah dirilis ≥ 7 hari (`npm view decap-cms time --json`).
2. `npm pack decap-cms@<versi>` ke folder sementara; bandingkan integrity dengan
   `npm view decap-cms@<versi> dist.integrity`.
3. Ekstrak, salin `package/dist/decap-cms.js` dan `decap-cms.js.LICENSE.txt` ke sini.
4. Perbarui tabel di file ini, lalu uji login dan simpan entri di `/admin/`.
5. Periksa ulang kebutuhan CSP `/admin/*` di `public/_headers`.
