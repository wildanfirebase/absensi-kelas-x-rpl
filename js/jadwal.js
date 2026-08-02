let allJadwal = [];
const tableBody = document.getElementById('jadwalTableBody');
const modalJadwal = document.getElementById('modalJadwal');
const modalTitle = document.getElementById('modalTitle');
const formJadwal = document.getElementById('formJadwal');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnBatal = document.getElementById('btnBatal');
const btnSimpan = document.getElementById('btnSimpan');
const btnTambah = document.getElementById('btnTambah');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');

function openModal(title, data = null) {
    modalTitle.textContent = title;
    formJadwal.reset();
    document.getElementById('editId').value = '';
    if (data) {
        document.getElementById('hari').value = data.hari;
        document.getElementById('sesi').value = data.sesi;
        document.getElementById('jamMulai').value = data.jam_mulai;
        document.getElementById('jamSelesai').value = data.jam_selesai;
        document.getElementById('aktif').value = data.aktif ? 'true' : 'false';
        document.getElementById('editId').value = data.id;
    }
    modalJadwal.classList.add('active');
}

function closeModal() { modalJadwal.classList.remove('active'); }

async function fetchJadwal() {
    const supabase = window.getSupabase();
    try {
        Loading.show('loadingState');
        const { data, error } = await supabase.from('schedules').select('*').order('hari');
        Loading.hide('loadingState');
        if (error) throw error;
        allJadwal = data || [];
        renderTable();
    } catch (error) {
        Loading.hide('loadingState');
        handleError(error, 'Fetch Jadwal');
        allJadwal = [];
        renderTable();
    }
}

function renderTable() {
    if (allJadwal.length === 0) {
        emptyState.style.display = 'block';
        tableBody.innerHTML = '';
        return;
    }
    emptyState.style.display = 'none';
    tableBody.innerHTML = allJadwal.map(j => `
        <tr>
            <td>${j.hari}</td>
            <td>${j.sesi === 'pagi' ? 'Pagi' : 'Siang'}</td>
            <td>${j.jam_mulai}</td>
            <td>${j.jam_selesai}</td>
            <td><button class="toggle-aktif ${j.aktif ? 'aktif' : 'nonaktif'}" data-id="${j.id}">${j.aktif ? 'Aktif' : 'Nonaktif'}</button></td>
            <td>
                <button class="btn-aksi edit" data-id="${j.id}">✏️</button>
                <button class="btn-aksi delete" data-id="${j.id}">🗑️</button>
            </td>
        </tr>
    `).join('');

    document.querySelectorAll('.toggle-aktif').forEach(btn => {
        btn.addEventListener('click', async function() {
            const id = this.dataset.id;
            const jadwal = allJadwal.find(j => j.id == id);
            if (!jadwal) return;
            const supabase = window.getSupabase();
            try {
                const { error } = await supabase.from('schedules').update({ aktif: !jadwal.aktif }).eq('id', id);
                if (error) throw error;
                showToast('Status diubah', 'success');
                fetchJadwal();
            } catch (error) {
                handleError(error, 'Toggle Jadwal');
            }
        });
    });

    document.querySelectorAll('.btn-aksi.edit').forEach(btn => {
        btn.addEventListener('click', () => {
            const j = allJadwal.find(x => x.id == btn.dataset.id);
            if (j) openModal('Edit Jadwal', j);
        });
    });

    document.querySelectorAll('.btn-aksi.delete').forEach(btn => {
        btn.addEventListener('click', async () => {
            if (!confirm('Hapus jadwal?')) return;
            const supabase = window.getSupabase();
            try {
                const { error } = await supabase.from('schedules').delete().eq('id', btn.dataset.id);
                if (error) throw error;
                showToast('Dihapus', 'success');
                fetchJadwal();
            } catch (error) {
                handleError(error, 'Hapus Jadwal');
            }
        });
    });
}

btnSimpan.addEventListener('click', async () => {
    const hari = document.getElementById('hari').value;
    const sesi = document.getElementById('sesi').value;
    const jamMulai = document.getElementById('jamMulai').value;
    const jamSelesai = document.getElementById('jamSelesai').value;
    const aktif = document.getElementById('aktif').value === 'true';
    const id = document.getElementById('editId').value;
    if (!hari || !sesi || !jamMulai || !jamSelesai) {
        showToast('Semua field wajib diisi', 'warning');
        return;
    }
    const supabase = window.getSupabase();
    const payload = { hari, sesi, jam_mulai: jamMulai, jam_selesai: jamSelesai, aktif };
    try {
        btnSimpan.disabled = true;
        btnSimpan.querySelector('.btn-text').textContent = 'Menyimpan...';
        let error;
        if (id) ({ error } = await supabase.from('schedules').update(payload).eq('id', id));
        else ({ error } = await supabase.from('schedules').insert([payload]));
        if (error) throw error;
        showToast('Jadwal disimpan', 'success');
        closeModal();
        fetchJadwal();
    } catch (error) {
        handleError(error, 'Simpan Jadwal');
    } finally {
        btnSimpan.disabled = false;
        btnSimpan.querySelector('.btn-text').textContent = 'Simpan';
    }
});

btnTambah.addEventListener('click', () => openModal('Tambah Jadwal'));
btnCloseModal.addEventListener('click', closeModal);
btnBatal.addEventListener('click', closeModal);
modalJadwal.addEventListener('click', e => { if (e.target === modalJadwal) closeModal(); });

(async function() {
    const user = await Auth.requireAuth();
    if (user) fetchJadwal();
})();