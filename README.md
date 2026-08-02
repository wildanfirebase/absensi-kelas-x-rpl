# ABSENSI KELAS X RPL

Aplikasi absensi digital untuk kelas X RPL berbasis web, dibangun dengan HTML5, CSS3, JavaScript Vanilla, dan Supabase.

## Fitur
- Login/logout admin/operator
- Dashboard dengan statistik dan grafik
- Manajemen data siswa (CRUD)
- Absensi pagi & siang dengan timer otomatis
- Koreksi absensi
- Jadwal absensi per hari & sesi
- Rekap bulanan & semester
- Export Excel & PDF
- Responsive (desktop, tablet, mobile)

## Struktur Folder
- `index.html` - Pengalih
- `login.html` - Halaman login
- `dashboard.html` - Dashboard
- `absensi.html` - Absensi
- `siswa.html` - Data Siswa
- `detail-siswa.html` - Detail Siswa
- `rekap-bulanan.html` - Rekap Bulanan
- `rekap-semester.html` - Rekap Semester
- `jadwal.html` - Jadwal Absensi
- `pengaturan.html` - Pengaturan
- `css/` - Stylesheet
- `js/` - JavaScript modules
- `database/` - SQL schema & seed

## Cara Menjalankan
1. Clone repository ini.
2. Buka project di Acode atau editor lain.
3. Jalankan live server (plugin Acode Live Preview) pada port berapa pun.
4. Buat project Supabase dan jalankan file SQL di folder `database/`.
5. Konfigurasi `SUPABASE_URL` dan `SUPABASE_ANON_KEY` di `js/config.js`.
6. Buka `index.html` melalui live server, login dengan akun yang sudah dibuat di Supabase Authentication.

## Konfigurasi Supabase
1. Buat project di [supabase.com](https://supabase.com).
2. Jalankan `database/database.sql` di SQL Editor untuk membuat tabel & RLS.
3. Jalankan `database/seed.sql` untuk data dummy (20 siswa, jadwal, absensi).
4. Di Authentication > Users, buat user untuk login.
5. Salin URL dan Anon Key dari Settings > API ke `js/config.js`.

## Teknologi
- HTML5, CSS3, JavaScript (Vanilla)
- Supabase (PostgreSQL + Auth)
- Chart.js, SheetJS (xlsx), jsPDF (CDN)
- Acode Editor (Android)

## Developer
Moh. Wildan Safriansyah - X RPL