/**
 * ABSENSI KELAS X RPL
 * Global Configuration
 * 
 * File ini menyimpan seluruh konstanta dan konfigurasi aplikasi.
 * JANGAN masukkan service_role key di sini.
 * 
 * Untuk Supabase:
 * - SUPABASE_URL: URL project Supabase Anda (contoh: https://xxxxx.supabase.co)
 * - SUPABASE_ANON_KEY: Anon/Public key dari Supabase (bukan service_role!)
 */

const APP_CONFIG = {
    // Informasi Aplikasi
    appName: 'ABSENSI KELAS X RPL',
    version: '1.0.0',
    defaultPageTitle: 'Dashboard',

    // ============================================
    // SUPABASE CONFIGURATION
    // Ganti dengan kredensial project Anda sendiri!
    // ============================================
    SUPABASE_URL: 'https://yukkepmdrvfpfrvexlqk.supabase.co',   // <-- GANTI
    SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl1a2tlcG1kcnZmcGZydmV4bHFrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU0ODE0MTQsImV4cCI6MjEwMTA1NzQxNH0.ws85EoIlkxdKaT-sE3EiE0vrkNqjj2ISrPsWHIq-0e8',                     // <-- GANTI

    // Status Absensi
    STATUS_HADIR: 'hadir',
    STATUS_IZIN: 'izin',
    STATUS_SAKIT: 'sakit',
    STATUS_ALPA: 'alpa',

    // Sesi Absensi
    SESI_PAGI: 'pagi',
    SESI_SIANG: 'siang',

    // Role
    ROLE_ADMIN: 'admin',
    ROLE_OPERATOR: 'operator',

    // Pagination default
    DEFAULT_PAGE_SIZE: 20,

    // Durasi toast (milidetik)
    TOAST_DURATION: 3000,

    // Local Storage Keys
    LS_SESSION_KEY: 'absensi_x_rpl_session',
    LS_USER_KEY: 'absensi_x_rpl_user',
    LS_REMEMBER_KEY: 'absensi_x_rpl_remember',
};

// Membekukan objek agar tidak bisa diubah secara tidak sengaja
Object.freeze(APP_CONFIG);