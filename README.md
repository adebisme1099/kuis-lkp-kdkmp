# Latihan Uji Kompetensi Manajer KDKMP

Situs latihan uji kompetensi skema Manajer Koperasi Desa/Kelurahan Merah Putih. Dibuat oleh ABDURROHMAN ADIP.

Akses memakai login. Satu akun terkunci ke perangkat pertama yang dipakai login; admin bisa me-reset perangkat.

Struktur:
- `public/` halaman (login, aplikasi latihan, `admin.html`)
- `content/` isi soal, hanya dikirim lewat `/api/content` setelah login
- `api/` fungsi Vercel: `login`, `logout`, `content`, `admin`

Environment Variables di Vercel:
- `KV_REST_API_URL`, `KV_REST_API_TOKEN` (otomatis dari Storage → Upstash Redis)
- `ADMIN_PASSWORD` (password halaman admin)
