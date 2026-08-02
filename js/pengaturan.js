/**
 * ABSENSI KELAS X RPL
 * Pengaturan Module
 */

(function() {
    // Fungsi dummy untuk pengaturan saat ini
    // Di masa depan, data bisa diambil dari Supabase

    const formPengaturan = document.getElementById('formPengaturan');
    if (formPengaturan) {
        formPengaturan.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Pengaturan disimpan (dummy).');
        });
    }
})();