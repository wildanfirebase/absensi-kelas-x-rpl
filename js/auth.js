/**
 * ABSENSI KELAS X RPL
 * Authentication Module (tanpa localStorage manual)
 */

async function waitForSupabase(timeout = 3000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
        const client = window.getSupabase && window.getSupabase();
        if (client) return client;
        await new Promise(resolve => setTimeout(resolve, 100));
    }
    return null;
}

const Auth = {
    async getUser() {
        try {
            const supabase = await waitForSupabase();
            if (!supabase) return null;
            const { data: { user }, error } = await supabase.auth.getUser();
            if (!error && user) return user;
            const { data: sessionData } = await supabase.auth.getSession();
            if (sessionData?.session?.user) {
                return sessionData.session.user;
            }
            return null;
        } catch (e) {
            console.error('getUser error:', e);
            return null;
        }
    },

    async login(email, password, rememberMe = false) {
        try {
            const supabase = await waitForSupabase();
            if (!supabase) {
                return { success: false, error: 'Supabase belum dikonfigurasi.' };
            }

            // Set preferensi storage sebelum login
            window.setSupabasePersist(rememberMe);
            // Dapatkan client baru dengan storage yang sesuai
            const client = window.getSupabase();

            const { data, error } = await client.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                return { success: false, error: error.message };
            }

            // Simpan preferensi rememberMe untuk session berikutnya (hanya berlaku untuk tab ini)
            sessionStorage.setItem('supabase_persist', rememberMe ? 'true' : 'false');

            return { success: true, user: data.user };
        } catch (e) {
            console.error('login error:', e);
            return { success: false, error: 'Terjadi kesalahan saat login.' };
        }
    },

    async logout() {
        try {
            const supabase = await waitForSupabase();
            if (supabase) {
                await supabase.auth.signOut();
            }
        } catch (e) {
            console.error('logout error:', e);
        } finally {
            // Bersihkan SEMUA storage terkait session
            localStorage.clear();
            sessionStorage.clear();
        }
        return { success: true };
    },

    async requireAuth() {
        const user = await this.getUser();
        if (!user) {
            const currentPath = window.location.pathname.split('/').pop();
            if (currentPath && currentPath !== 'login.html' && currentPath !== 'index.html') {
                sessionStorage.setItem('redirect_after_login', currentPath);
            }
            window.location.replace('login.html');
            return null;
        }
        return user;
    },

    async redirectIfAuthenticated() {
        // Jangan redirect jika baru saja logout (flag dari sessionStorage)
        if (sessionStorage.getItem('just_logged_out') === '1') {
            sessionStorage.removeItem('just_logged_out');
            return false;
        }
        const user = await this.getUser();
        if (user) {
            const redirectPath = sessionStorage.getItem('redirect_after_login') || 'dashboard.html';
            sessionStorage.removeItem('redirect_after_login');
            window.location.replace(redirectPath);
            return true;
        }
        return false;
    }
};

// Listener perubahan state auth
(async function initAuthListener() {
    const supabase = await waitForSupabase();
    if (supabase) {
        supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'SIGNED_OUT') {
                localStorage.clear();
                sessionStorage.clear();
                const currentPage = window.location.pathname.split('/').pop();
                if (currentPage !== 'login.html' && currentPage !== 'index.html') {
                    window.location.replace('login.html');
                }
            }
        });
    }
})();