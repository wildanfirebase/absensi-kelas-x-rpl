let allStudents = [];
let filteredStudents = [];
let currentPage = 1;
const perPage = 10;

const tableBody = document.getElementById('siswaTableBody');
const searchInput = document.getElementById('searchInput');
const filterStatus = document.getElementById('filterStatus');
const btnRefresh = document.getElementById('btnRefresh');
const btnTambah = document.getElementById('btnTambah');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const pageInfo = document.getElementById('pageInfo');
const paginationButtons = document.getElementById('paginationButtons');

const modalTambah = document.getElementById('modalTambah');
const modalTitle = document.getElementById('modalTitle');
const formSiswa = document.getElementById('formSiswa');
const btnCloseModal = document.getElementById('btnCloseModal');
const btnBatal = document.getElementById('btnBatal');
const btnSimpan = document.getElementById('btnSimpan');
const editId = document.getElementById('editId');

function openModal(title, data = null) {
    modalTitle.textContent = title;
    formSiswa.reset();
    editId.value = '';
    if (data) {
        document.getElementById('nomor_absen').value = data.nomor_absen;
        document.getElementById('nis').value = data.nis;
        document.getElementById('nama').value = data.nama;
        document.getElementById('jenis_kelamin').value = data.jenis_kelamin || '';
        document.getElementById('no_hp').value = data.no_hp || '';
        document.getElementById('alamat').value = data.alamat || '';
        document.getElementById('status').value = data.status || 'aktif';
        editId.value = data.id;
    }
    modalTambah.classList.add('active');
}

function closeModal() { modalTambah.classList.remove('active'); }

async function fetchStudents() {
    const supabase = window.getSupabase();
    if (!supabase) {
        showToast('Supabase tidak terhubung.', 'error');
        return;
    }
    try {
        Loading.show('loadingState');
        const { data, error } = await supabase
            .from('students')
            .select('*')
            .order('nomor_absen', { ascending: true });
        Loading.hide('loadingState');
        if (error) throw error;
        allStudents = data || [];
        applyFilters();
    } catch (error) {
        Loading.hide('loadingState');
        handleError(error, 'Fetch Siswa');
        allStudents = [];
        applyFilters();
    }
}

function applyFilters() {
    const search = searchInput.value.toLowerCase().trim();
    const statusF = filterStatus.value;
    filteredStudents = allStudents.filter(s => {
        const nama = (s.nama || '').toLowerCase();
        const nis = (s.nis || '').toLowerCase();
        return nama.includes(search) || nis.includes(search);
    }).filter(s => statusF ? s.status === statusF : true);
    currentPage = 1;
    renderTable();
}

function renderTable() {
    if (!tableBody) return;
    if (filteredStudents.length === 0) {
        tableBody.innerHTML = '';
        emptyState.style.display = 'block';
        pageInfo.textContent = '';
        paginationButtons.innerHTML = '';
        return;
    }
    emptyState.style.display = 'none';
    const totalPages = Math.ceil(filteredStudents.length / perPage);
    if (currentPage > totalPages) currentPage = totalPages;
    const start = (currentPage - 1) * perPage;
    const end = start + perPage;
    const pageData = filteredStudents.slice(start, end);

    tableBody.innerHTML = pageData.map((s, i) => `
        <tr>
            <td>${start + i + 1}</td>
            <td>${s.nis}</td>
            <td>${s.nama}</td>
            <td>${s.jenis_kelamin === 'L' ? 'Laki-laki' : s.jenis_kelamin === 'P' ? 'Perempuan' : '-'}</td>
            <td>${s.no_hp || '-'}</td>
            <td><span class="badge ${s.status === 'aktif' ? 'badge-success' : 'badge-secondary'}">${s.status}</span></td>
            <td>
                <button class="btn-aksi detail" data-id="${s.id}">📋</button>
                <button class="btn-aksi edit" data-id="${s.id}">✏️</button>
                <button class="btn-aksi delete" data-id="${s.id}">🗑️</button>
            </td>
        </tr>
    `).join('');

    pageInfo.textContent = `Menampilkan ${start + 1}–${Math.min(end, filteredStudents.length)} dari ${filteredStudents.length} siswa`;
    renderPagination(totalPages);
    attachActionListeners();
}

function renderPagination(totalPages) {
    paginationButtons.innerHTML = '';
    const prev = document.createElement('button'); prev.textContent = '‹'; prev.disabled = currentPage === 1;
    prev.addEventListener('click', () => { if (currentPage > 1) { currentPage--; renderTable(); } });
    paginationButtons.appendChild(prev);
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement('button'); btn.textContent = i;
        if (i === currentPage) btn.classList.add('active');
        btn.addEventListener('click', () => { currentPage = i; renderTable(); });
        paginationButtons.appendChild(btn);
    }
    const next = document.createElement('button'); next.textContent = '›'; next.disabled = currentPage === totalPages;
    next.addEventListener('click', () => { if (currentPage < totalPages) { currentPage++; renderTable(); } });
    paginationButtons.appendChild(next);
}

function attachActionListeners() {
    document.querySelectorAll('.btn-aksi.detail').forEach(b => {
        b.addEventListener('click', function() { window.location.href = 'detail-siswa.html?id=' + this.dataset.id; });
    });
    document.querySelectorAll('.btn-aksi.edit').forEach(b => {
        b.addEventListener('click', function() {
            const s = allStudents.find(x => x.id == this.dataset.id);
            if (s) openModal('Edit Siswa', s);
        });
    });
    document.querySelectorAll('.btn-aksi.delete').forEach(b => {
        b.addEventListener('click', function() {
            if (confirm('Hapus?')) deleteStudent(this.dataset.id);
        });
    });
}

async function deleteStudent(id) {
    const supabase = window.getSupabase();
    try {
        const { error } = await supabase.from('students').delete().eq('id', id);
        if (error) throw error;
        showToast('Siswa berhasil dihapus.', 'success');
        fetchStudents();
    } catch (error) {
        handleError(error, 'Hapus Siswa');
    }
}

btnSimpan.addEventListener('click', async function() {
    const nomor_absen = document.getElementById('nomor_absen').value.trim();
    const nis = document.getElementById('nis').value.trim();
    const nama = document.getElementById('nama').value.trim();
    if (!nomor_absen || !nis || !nama) {
        showToast('Nomor Absen, NIS, dan Nama wajib diisi.', 'warning');
        return;
    }
    const supabase = window.getSupabase();
    try {
        const { data: exist } = await supabase.from('students').select('id').eq('nis', nis);
        if (exist && exist.length > 0 && (!editId.value || exist.some(s => s.id != editId.value))) {
            showToast('NIS sudah ada.', 'error');
            return;
        }
        const payload = {
            nomor_absen: parseInt(nomor_absen), nis, nama,
            jenis_kelamin: document.getElementById('jenis_kelamin').value || null,
            no_hp: document.getElementById('no_hp').value || null,
            alamat: document.getElementById('alamat').value || null,
            status: document.getElementById('status').value,
        };
        btnSimpan.disabled = true;
        btnSimpan.querySelector('.btn-text').textContent = 'Menyimpan...';
        let error;
        if (editId.value) ({ error } = await supabase.from('students').update(payload).eq('id', editId.value));
        else ({ error } = await supabase.from('students').insert([payload]));
        if (error) throw error;
        showToast(editId.value ? 'Siswa diperbarui.' : 'Siswa ditambahkan.', 'success');
        closeModal();
        fetchStudents();
    } catch (error) {
        handleError(error, 'Simpan Siswa');
    } finally {
        btnSimpan.disabled = false;
        btnSimpan.querySelector('.btn-text').textContent = 'Simpan';
    }
});

btnTambah.addEventListener('click', () => openModal('Tambah Siswa'));
btnCloseModal.addEventListener('click', closeModal);
btnBatal.addEventListener('click', closeModal);
modalTambah.addEventListener('click', function(e) { if (e.target === modalTambah) closeModal(); });
searchInput.addEventListener('input', applyFilters);
filterStatus.addEventListener('change', applyFilters);
btnRefresh.addEventListener('click', fetchStudents);

(async function() {
    const user = await Auth.requireAuth();
    if (user) fetchStudents();
})();