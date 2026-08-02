/**
 * ABSENSI KELAS X RPL
 * Supabase Client Initialization dengan Custom Storage (session vs persistent)
 */

// Cek apakah Supabase library sudah dimuat
if (typeof supabase === 'undefined') {
    console.error('Supabase library belum dimuat. Tambahkan CDN supabase-js di HTML.');
}

let supabaseClient = null;

// Custom storage adapter
function createStorageAdapter(persist) {
    // Jika persist = true, gunakan localStorage (ingat saya)
    // Jika false, gunakan sessionStorage (hilang saat browser ditutup)
    const storage = persist ? localStorage : sessionStorage;

    return {
        getItem: (key) => {
            try {
                return Promise.resolve(storage.getItem(key));
            } catch (e) {
                return Promise.resolve(null);
            }
        },
        setItem: (key, value) => {
            try {
                storage.setItem(key, value);
                return Promise.resolve();
            } catch (e) {
                return Promise.resolve();
            }
        },
        removeItem: (key) => {
            try {
                storage.removeItem(key);
                return Promise.resolve();
            } catch (e) {
                return Promise.resolve();
            }
        }
    };
}

function getPersistPreference() {
    // Baca preferensi dari sessionStorage (key 'supabase_persist')
    // Jika tidak ada (browser baru dibuka), default = false (sessionStorage)
    return sessionStorage.getItem('supabase_persist') === 'true';
}

function initSupabase() {
    if (!APP_CONFIG.SUPABASE_URL || APP_CONFIG.SUPABASE_URL.includes('YOUR_PROJECT_ID')) {
        console.warn('Supabase URL belum dikonfigurasi. Silakan edit js/config.js');
        return null;
    }
    if (!APP_CONFIG.SUPABASE_ANON_KEY || APP_CONFIG.SUPABASE_ANON_KEY === 'YOUR_ANON_KEY') {
        console.warn('Supabase Anon Key belum dikonfigurasi. Silakan edit js/config.js');
        return null;
    }

    const persist = getPersistPreference();
    const storage = createStorageAdapter(persist);

    try {
        supabaseClient = supabase.createClient(
            APP_CONFIG.SUPABASE_URL,
            APP_CONFIG.SUPABASE_ANON_KEY,
            {
                auth: {
                    storage: storage,
                    autoRefreshToken: true,
                    persistSession: true, // tetap true agar token disimpan di storage yang kita pilih
                    detectSessionInUrl: false
                }
            }
        );
        console.log(`✅ Supabase client berhasil diinisialisasi (storage: ${persist ? 'localStorage' : 'sessionStorage'})`);
        return supabaseClient;
    } catch (error) {
        console.error('❌ Gagal menginisialisasi Supabase:', error);
        return null;
    }
}

// Inisialisasi saat halaman dimuat
document.addEventListener('DOMContentLoaded', function() {
    initSupabase();
});

// Fungsi global untuk mendapatkan client
window.getSupabase = function() {
    if (!supabaseClient) {
        supabaseClient = initSupabase();
    }
    return supabaseClient;
};

// Set preferensi persist (dipanggil setelah login sukses)
window.setSupabasePersist = function(persist) {
    sessionStorage.setItem('supabase_persist', persist ? 'true' : 'false');
    // Re-inisialisasi client dengan storage baru
    supabaseClient = null;
    return initSupabase();
};