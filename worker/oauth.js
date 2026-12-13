/**
 * OAuth Worker untuk Decap CMS — Website DWP Kabupaten Bogor (CLAUDE.md §7)
 * ==========================================================================
 *
 * Fungsi: menjadi perantara login GitHub untuk halaman /admin/ (Decap CMS),
 * karena "client secret" GitHub tidak boleh berada di browser.
 *
 * - TANPA dependency: hanya Web API bawaan Cloudflare Workers (fetch, crypto).
 * - Dipasang MANUAL: salin seluruh isi file ini ke editor Worker
 *   `dwp-kabbogor-oauth` di dashboard Cloudflare (tanpa wrangler).
 *
 * Variabel yang WAJIB diisi Codes di Settings → Variables and Secrets
 * (tipe "Secret" untuk ketiganya):
 *   GITHUB_CLIENT_ID      Client ID dari GitHub OAuth App
 *   GITHUB_CLIENT_SECRET  Client secret dari GitHub OAuth App
 *   ALLOWED_ORIGIN        Origin situs, PERSIS tanpa garis miring di akhir,
 *                         mis. https://dwp-kabbogor.pages.dev
 *
 * Callback URL di GitHub OAuth App harus:
 *   https://dwp-kabbogor-oauth.<akun>.workers.dev/callback
 *
 * Alur singkat:
 *   1. /admin/ membuka popup ke  GET /auth
 *   2. Worker membuat `state` acak, menyimpannya di cookie, lalu mengarahkan
 *      popup ke halaman izin GitHub.
 *   3. GitHub mengembalikan popup ke  GET /callback?code=...&state=...
 *   4. Worker mencocokkan `state`, menukar `code` dengan token, lalu
 *      mengirim token ke /admin/ lewat postMessage — HANYA ke ALLOWED_ORIGIN.
 */

/* ------------------------------------------------------------------ *
 * 1. Konstanta
 * ------------------------------------------------------------------ */

// Scope paling sempit yang cukup untuk repo PUBLIK (§7). Nilai `scope`
// yang dikirim browser SENGAJA diabaikan agar tidak bisa diperluas ke `repo`.
const SCOPE = 'public_repo';

// Cookie `__Host-` hanya diterima browser bila Secure, Path=/, dan tanpa Domain,
// sehingga tidak bisa ditimpa subdomain lain.
const STATE_COOKIE = '__Host-dwp_oauth_state';
const STATE_TTL_DETIK = 600; // state berlaku 10 menit

const GITHUB_AUTHORIZE = 'https://github.com/login/oauth/authorize';
const GITHUB_TOKEN = 'https://github.com/login/oauth/access_token';

/* ------------------------------------------------------------------ *
 * 2. Router
 * ------------------------------------------------------------------ */

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method !== 'GET') {
      return teks('Metode tidak diizinkan.', 405, { Allow: 'GET' });
    }

    const kurang = ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET', 'ALLOWED_ORIGIN'].filter((k) => !env[k]);
    if (kurang.length > 0) {
      // Nama variabel boleh ditampilkan; nilainya tidak pernah ditampilkan.
      return teks(`Konfigurasi Worker belum lengkap: ${kurang.join(', ')}.`, 500);
    }

    // Nilai ALLOWED_ORIGIN harus origin murni (skema + host), tanpa path.
    let originSitus;
    try {
      originSitus = new URL(env.ALLOWED_ORIGIN).origin;
    } catch {
      return teks('ALLOWED_ORIGIN tidak valid.', 500);
    }
    if (originSitus !== env.ALLOWED_ORIGIN) {
      return teks('ALLOWED_ORIGIN harus berupa origin tanpa garis miring di akhir, mis. https://dwp-kabbogor.pages.dev', 500);
    }

    switch (url.pathname) {
      case '/auth':
        return handleAuth(url, env);
      case '/callback':
        return handleCallback(request, url, env, originSitus);
      default:
        return teks('Tidak ditemukan.', 404);
    }
  },
};

/* ------------------------------------------------------------------ *
 * 3. GET /auth — mulai login
 * ------------------------------------------------------------------ */

function handleAuth(url, env) {
  // Decap mengirim ?provider=github. Provider lain ditolak.
  const provider = url.searchParams.get('provider');
  if (provider && provider !== 'github') {
    return teks('Provider tidak didukung.', 400);
  }

  const state = acak(32);

  const tujuan = new URL(GITHUB_AUTHORIZE);
  tujuan.searchParams.set('client_id', env.GITHUB_CLIENT_ID);
  tujuan.searchParams.set('redirect_uri', urlCallback(url));
  tujuan.searchParams.set('scope', SCOPE);
  tujuan.searchParams.set('state', state);
  tujuan.searchParams.set('allow_signup', 'false');

  return new Response(null, {
    status: 302,
    headers: {
      Location: tujuan.toString(),
      'Set-Cookie': cookieState(state, STATE_TTL_DETIK),
      ...headerAman(),
    },
  });
}

/* ------------------------------------------------------------------ *
 * 4. GET /callback — validasi state, tukar code dengan token
 * ------------------------------------------------------------------ */

async function handleCallback(request, url, env, originSitus) {
  const hapusCookie = cookieState('', 0);

  // 4a. Pengguna menolak izin di GitHub, atau GitHub mengirim error.
  const errGithub = url.searchParams.get('error');
  if (errGithub) {
    return halamanHasil(originSitus, 'error', { message: `GitHub: ${errGithub}` }, hapusCookie);
  }

  // 4b. Validasi state: wajib ada di URL DAN cookie, dan harus sama persis.
  //     Ini mencegah serangan CSRF (orang lain menyelipkan code miliknya).
  const stateUrl = url.searchParams.get('state') ?? '';
  const stateCookie = bacaCookie(request.headers.get('Cookie'), STATE_COOKIE) ?? '';
  if (!stateUrl || !stateCookie || !samaAman(stateUrl, stateCookie)) {
    return halamanHasil(
      originSitus,
      'error',
      { message: 'Sesi login tidak valid atau kedaluwarsa. Tutup jendela ini lalu coba login lagi.' },
      hapusCookie,
      400,
    );
  }

  const code = url.searchParams.get('code');
  if (!code) {
    return halamanHasil(originSitus, 'error', { message: 'Kode otorisasi tidak ada.' }, hapusCookie, 400);
  }

  // 4c. Tukar code dengan access token (server ke server; secret tidak ke browser).
  let data;
  try {
    const res = await fetch(GITHUB_TOKEN, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'dwp-kabbogor-oauth',
      },
      body: JSON.stringify({
        client_id: env.GITHUB_CLIENT_ID,
        client_secret: env.GITHUB_CLIENT_SECRET,
        code,
        redirect_uri: urlCallback(url),
      }),
    });
    data = await res.json();
  } catch {
    return halamanHasil(originSitus, 'error', { message: 'Gagal menghubungi GitHub. Coba lagi.' }, hapusCookie, 502);
  }

  if (!data || typeof data.access_token !== 'string' || data.error) {
    // Pesan error GitHub (mis. bad_verification_code) aman ditampilkan; token tidak ada di sini.
    const alasan = (data && (data.error_description || data.error)) || 'respons tidak dikenal';
    return halamanHasil(originSitus, 'error', { message: `Login gagal: ${alasan}` }, hapusCookie, 400);
  }

  // 4d. Berhasil: kirim token ke /admin/ dengan format yang diharapkan Decap.
  return halamanHasil(originSitus, 'success', { token: data.access_token, provider: 'github' }, hapusCookie);
}

/* ------------------------------------------------------------------ *
 * 5. Halaman hasil + protokol postMessage Decap
 * ------------------------------------------------------------------ *
 * Protokol (diverifikasi dari kode decap-cms 3.19.0, lib-auth/netlify-auth.js):
 *   a. Popup → opener : "authorizing:github"
 *   b. Opener memeriksa origin pengirim == origin Worker (base_url),
 *      lalu memantulkan pesan yang sama kembali ke popup.
 *   c. Popup memeriksa pantulan itu berasal dari ALLOWED_ORIGIN, lalu
 *      → opener : "authorization:github:<status>:<json>"
 * Semua postMessage memakai targetOrigin = ALLOWED_ORIGIN (BUKAN "*"),
 * sehingga token tidak pernah terkirim ke situs lain.
 */

function halamanHasil(originSitus, status, isi, setCookie, httpStatus = 200) {
  const pesan = `authorization:github:${status}:${JSON.stringify(isi)}`;
  const nonce = acak(16);

  // Nilai disisipkan sebagai literal JSON; "<" di-escape agar tidak bisa
  // menutup tag <script> lebih awal.
  const js = (v) => JSON.stringify(v).replace(/</g, '\\u003c');

  const judul = status === 'success' ? 'Login berhasil' : 'Login gagal';
  const keterangan =
    status === 'success'
      ? 'Jendela ini akan tertutup otomatis. Jika tidak, silakan tutup secara manual.'
      : escapeHtml(isi.message);

  const html = `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>${judul}</title>
</head>
<body style="font-family:system-ui,sans-serif;padding:2rem;color:#2C2623;background:#FDF8F5">
<h1 style="font-size:1.25rem">${judul}</h1>
<p>${keterangan}</p>
<script nonce="${nonce}">
(function () {
  var ORIGIN = ${js(originSitus)};
  var PESAN = ${js(pesan)};
  if (!window.opener) { return; }
  function terima(e) {
    if (e.origin !== ORIGIN || e.data !== "authorizing:github") { return; }
    window.removeEventListener("message", terima, false);
    window.opener.postMessage(PESAN, ORIGIN);
  }
  window.addEventListener("message", terima, false);
  window.opener.postMessage("authorizing:github", ORIGIN);
})();
</script>
</body>
</html>`;

  return new Response(html, {
    status: httpStatus,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Set-Cookie': setCookie,
      // Hanya skrip dengan nonce ini yang boleh jalan; tidak ada resource lain.
      'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      ...headerAman(),
    },
  });
}

/* ------------------------------------------------------------------ *
 * 6. Utilitas
 * ------------------------------------------------------------------ */

/** URL /callback di Worker ini (harus sama dengan di GitHub OAuth App). */
function urlCallback(url) {
  return new URL('/callback', url.origin).toString();
}

/** String acak base64url dari `n` byte (crypto.getRandomValues). */
function acak(n) {
  const b = crypto.getRandomValues(new Uint8Array(n));
  return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function cookieState(nilai, maxAge) {
  return `${STATE_COOKIE}=${nilai}; Max-Age=${maxAge}; Path=/; HttpOnly; Secure; SameSite=Lax`;
}

function bacaCookie(header, nama) {
  if (!header) return null;
  for (const bagian of header.split(';')) {
    const i = bagian.indexOf('=');
    if (i > 0 && bagian.slice(0, i).trim() === nama) return bagian.slice(i + 1).trim();
  }
  return null;
}

/** Perbandingan string dengan waktu konstan (mencegah timing attack). */
function samaAman(a, b) {
  if (a.length !== b.length) return false;
  let beda = 0;
  for (let i = 0; i < a.length; i++) beda |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beda === 0;
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Header keamanan umum untuk semua respons Worker. */
function headerAman() {
  return {
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    // Catatan: SENGAJA tidak memasang Cross-Origin-Opener-Policy, karena
    // nilai `same-origin` akan memutus window.opener yang dibutuhkan postMessage.
  };
}

function teks(isi, status = 200, ekstra = {}) {
  return new Response(isi, {
    status,
    headers: { 'Content-Type': 'text/plain; charset=utf-8', ...headerAman(), ...ekstra },
  });
}
