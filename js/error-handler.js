/**
 * Global Error Handler
 * Panggil: handleError(error, 'Konteks')
 */
function handleError(error, context = '') {
    console.error(`${context}:`, error);
    const msg = error?.message || 'Terjadi kesalahan.';

    if (msg.includes('JWT expired') || msg.includes('session')) {
        showToast('Sesi telah berakhir. Silakan login kembali.', 'error');
        if (typeof Auth !== 'undefined') Auth.logout();
        return;
    }
    if (msg.includes('Failed to fetch') || msg.includes('NetworkError')) {
        showToast('Gagal terhubung ke server. Periksa koneksi internet.', 'error');
        return;
    }
    if (error?.code === '23505') {
        showToast('Data sudah ada (duplikat).', 'warning');
        return;
    }
    if (error?.code === '42501') {
        showToast('Anda tidak memiliki izin untuk melakukan aksi ini.', 'error');
        return;
    }
    showToast(`Terjadi kesalahan: ${msg}`, 'error');
}