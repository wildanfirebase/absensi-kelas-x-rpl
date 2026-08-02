let allStudents = [];
let attendanceData = {};
let currentSesi = 'pagi';
let currentDate = new Date().toISOString().split('T')[0];
let timerInterval = null;
let sesiAktif = false;
let sesiBerakhir = false;
let sesiBelumMulai = false;

let jadwalHariIni = { pagi: null, siang: null };

const sesiSelect = document.getElementById('sesiSelect');
const absensiTableBody = document.getElementById('absensiTableBody');
const absensiTitle = document.getElementById('absensiTitle');
const absensiDate = document.getElementById('absensiDate');
const btnTandaiSemua = document.getElementById('btnTandaiSemua');
const btnSimpan = document.getElementById('btnSimpan');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const tableContainer = document.getElementById('tableContainer');
const infoBox = document.getElementById('infoBox');
const timerDisplay = document.getElementById('timerDisplay');
const statusSesi = document.getElementById('statusSesi');
const thKeterangan = document.getElementById('thKeterangan');
const actionButtons = document.getElementById('actionButtons');
const toastContainer = document.getElementById('toastContainer');

function formatDate(dateStr) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
}

async function loadJadwal() {
    const supabase = window.getSupabase();
    if (!supabase) return false;
    const hariIni = new Date().toLocaleDateString('id-ID', { weekday: 'long' });
    const { data, error } = await supabase
        .from('schedules')
        .select('*')
        .eq('hari', hariIni)
        .eq('aktif', true);
    if (error) return false;
    jadwalHariIni = { pagi: null, siang: null };
    if (data) {
        data.forEach(item => {
            if (item.sesi === 'pagi') jadwalHariIni.pagi = { mulai: item.jam_mulai, selesai: item.jam_selesai };
            if (item.sesi === 'siang') jadwalHariIni.siang = { mulai: item.jam_mulai, selesai: item.jam_selesai };
        });
    }
    return true;
}

function getDefaultSesi() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('sesi') === 'pagi' || params.get('sesi') === 'siang') return params.get('sesi');
    const now = new Date();
    const waktu = now.getHours() * 60 + now.getMinutes();
    if (jadwalHariIni.pagi) {
        const [h, m] = jadwalHariIni.pagi.mulai.split(':').map(Number);
        const mulai = h * 60 + m;
        const [hs, ms] = jadwalHariIni.pagi.selesai.split(':').map(Number);
        const selesai = hs * 60 + ms;
        if (waktu >= mulai && waktu <= selesai) return 'pagi';
    }
    if (jadwalHariIni.siang) {
        const [h, m] = jadwalHariIni.siang.mulai.split(':').map(Number);
        const mulai = h * 60 + m;
        const [hs, ms] = jadwalHariIni.siang.selesai.split(':').map(Number);
        const selesai = hs * 60 + ms;
        if (waktu >= mulai && waktu <= selesai) return 'siang';
    }
    if (jadwalHariIni.pagi) return 'pagi';
    if (jadwalHariIni.siang) return 'siang';
    return 'pagi';
}

function getWaktuTarget(sesi, nextDay = false) {
    const j = jadwalHariIni[sesi];
    if (!j) return null;
    const [h, m] = j.mulai.split(':').map(Number);
    const t = new Date();
    t.setHours(h, m, 0, 0);
    if (nextDay) t.setDate(t.getDate() + 1);
    return t;
}

function hitungWaktu() {
    const now = new Date();
    const j = jadwalHariIni[currentSesi];
    if (!j) {
        sesiAktif = false; sesiBerakhir = false; sesiBelumMulai = false;
        timerDisplay.textContent = '';
        updateUI();
        return;
    }
    const mulai = getWaktuTarget(currentSesi);
    const selesai = new Date(now.getFullYear(), now.getMonth(), now.getDate(),
                             ...j.selesai.split(':').map(Number), 0);

    if (now < mulai) {
        sesiAktif = false; sesiBerakhir = false; sesiBelumMulai = true;
        const diff = mulai - now;
        timerDisplay.textContent = formatTimer(diff) + ' lagi';
    } else if (now >= mulai && now <= selesai) {
        sesiAktif = true; sesiBerakhir = false; sesiBelumMulai = false;
        const diff = selesai - now;
        timerDisplay.textContent = formatTimer(diff);
    } else if (now > selesai) {
        if (now.getHours() < 13) {
            sesiAktif = false; sesiBerakhir = true; sesiBelumMulai = false;
            timerDisplay.textContent = '⏰ Waktu habis';
        } else {
            sesiAktif = false; sesiBerakhir = false; sesiBelumMulai = true;
            const besokMulai = getWaktuTarget(currentSesi, true);
            const diff = besokMulai - now;
            timerDisplay.textContent = formatTimer(diff) + ' lagi';
        }
    }
    updateUI();
}

function formatTimer(ms) {
    const total = Math.floor(ms / 1000);
    const jam = Math.floor(total / 3600);
    const menit = Math.floor((total % 3600) / 60);
    const detik = total % 60;
    return `⏳ ${jam}:${String(menit).padStart(2,'0')}:${String(detik).padStart(2,'0')}`;
}

function updateUI() {
    infoBox.style.display = 'none';
    tableContainer.style.display = 'none';
    actionButtons.style.display = 'none';
    emptyState.style.display = 'none';
    if (!jadwalHariIni.pagi && !jadwalHariIni.siang) {
        infoBox.style.display = 'block';
        infoBox.className = 'info-warning';
        infoBox.textContent = '📅 Tidak ada jadwal absensi hari ini.';
        statusSesi.textContent = '';
        return;
    }
    if (sesiBelumMulai) {
        infoBox.style.display = 'block';
        infoBox.className = 'info-warning';
        infoBox.textContent = '⏳ Sesi belum dimulai.';
        statusSesi.textContent = '🔴 Belum dibuka';
        statusSesi.style.color = '#92400E';
    } else if (sesiAktif) {
        statusSesi.textContent = '🟢 Sedang berlangsung';
        statusSesi.style.color = '#166534';
        tableContainer.style.display = allStudents.length > 0 ? '' : 'none';
        actionButtons.style.display = allStudents.length > 0 ? 'flex' : 'none';
        if (allStudents.length === 0) emptyState.style.display = 'block';
        renderTable(false, false);
    } else if (sesiBerakhir) {
        infoBox.style.display = 'block';
        infoBox.className = 'info-danger';
        infoBox.textContent = '⏰ Absensi telah berakhir. Koreksi masih bisa dilakukan.';
        statusSesi.textContent = '🔴 Telah ditutup';
        statusSesi.style.color = '#991B1B';
        tableContainer.style.display = allStudents.length > 0 ? '' : 'none';
        if (allStudents.length === 0) emptyState.style.display = 'block';
        renderTable(true, true);
    }
}

async function loadData() {
    const supabase = window.getSupabase();
    if (!supabase) return;

    try {
        Loading.show('loadingState');
        const { data: students } = await supabase.from('students').select('*').eq('status', 'aktif').order('nomor_absen');
        allStudents = students || [];

        const { data: existing } = await supabase.from('attendance')
            .select('*')
            .eq('tanggal', currentDate)
            .eq('sesi', currentSesi);

        attendanceData = {};
        allStudents.forEach(s => {
            const found = existing ? existing.find(e => e.student_id === s.id) : null;
            attendanceData[s.id] = {
                status: found ? found.status : 'hadir',
                keterangan: found ? found.keterangan || '' : '',
                attendanceId: found ? found.id : null
            };
        });

        Loading.hide('loadingState');
        hitungWaktu();
    } catch (error) {
        Loading.hide('loadingState');
        handleError(error, 'Load Data Absensi');
    }
}

function renderTable(disabled = false, showEdit = false) {
    if (!absensiTableBody || allStudents.length === 0) return;
    absensiTableBody.innerHTML = allStudents.map((s, i) => {
        const d = attendanceData[s.id] || { status: 'hadir', keterangan: '' };
        const showKet = (d.status === 'izin' || d.status === 'sakit');
        const editBtn = (showEdit && d.attendanceId)
            ? `<button class="btn-aksi edit edit-absensi" data-student-id="${s.id}">✏️</button>`
            : (showEdit ? `<span style="color:#94A3B8;">-</span>` : '');
        return `<tr>
            <td>${i+1}</td><td>${s.nis}</td><td>${s.nama}</td>
            <td><select class="status-select status-${d.status}" data-student-id="${s.id}" ${disabled && !showEdit ? 'disabled' : ''}>
                <option value="hadir" ${d.status==='hadir'?'selected':''}>Hadir</option>
                <option value="izin" ${d.status==='izin'?'selected':''}>Izin</option>
                <option value="sakit" ${d.status==='sakit'?'selected':''}>Sakit</option>
                <option value="alpa" ${d.status==='alpa'?'selected':''}>Alpa</option>
            </select></td>
            <td>${showKet ? `<input type="text" class="keterangan-input" data-student-id="${s.id}" value="${d.keterangan}" ${disabled?'disabled':''}>` : '-'}</td>
            <td>${editBtn}</td>
        </tr>`;
    }).join('');

    if (showEdit) {
        document.querySelectorAll('.edit-absensi').forEach(b => b.addEventListener('click', function() {
            masukModeEdit(this.dataset.studentId);
        }));
    }
    if (!disabled) attachInputListeners();
}

function attachInputListeners() {
    document.querySelectorAll('.status-select').forEach(s => s.addEventListener('change', function() {
        attendanceData[this.dataset.studentId].status = this.value;
        this.className = 'status-select status-' + this.value;
        renderTable(false, false);
    }));
    document.querySelectorAll('.keterangan-input').forEach(i => i.addEventListener('input', function() {
        attendanceData[this.dataset.studentId].keterangan = this.value;
    }));
}

function masukModeEdit(studentId) {
    const row = document.querySelector(`.edit-absensi[data-student-id="${studentId}"]`)?.closest('tr');
    if (!row) return;
    const d = attendanceData[studentId];
    row.innerHTML = `
        <td>${row.cells[0].textContent}</td><td>${row.cells[1].textContent}</td><td>${row.cells[2].textContent}</td>
        <td><select class="status-select status-${d.status}" data-student-id="${studentId}">
            <option value="hadir" ${d.status==='hadir'?'selected':''}>Hadir</option>
            <option value="izin" ${d.status==='izin'?'selected':''}>Izin</option>
            <option value="sakit" ${d.status==='sakit'?'selected':''}>Sakit</option>
            <option value="alpa" ${d.status==='alpa'?'selected':''}>Alpa</option>
        </select></td>
        <td><input type="text" class="keterangan-input" value="${d.keterangan}"></td>
        <td><button class="btn-aksi save">💾</button><button class="btn-aksi cancel">❌</button></td>`;
    row.querySelector('.save').addEventListener('click', async () => {
        const status = row.querySelector('.status-select').value;
        const ket = row.querySelector('.keterangan-input').value;
        await koreksi(studentId, status, ket);
    });
    row.querySelector('.cancel').addEventListener('click', () => renderTable(true, true));
}

async function koreksi(studentId, status, keterangan) {
    const supabase = window.getSupabase();
    try {
        const { error } = await supabase.from('attendance').upsert({
            student_id: parseInt(studentId), tanggal: currentDate, sesi: currentSesi,
            status, keterangan: keterangan || null
        }, { onConflict: 'student_id, tanggal, sesi' });
        if (error) throw error;
        showToast('Berhasil dikoreksi', 'success');
        attendanceData[studentId] = { status, keterangan, attendanceId: attendanceData[studentId].attendanceId };
        renderTable(true, true);
    } catch (error) {
        handleError(error, 'Koreksi Absensi');
    }
}

btnTandaiSemua.addEventListener('click', () => {
    if (!sesiAktif) { showToast('Hanya saat sesi berlangsung', 'warning'); return; }
    Object.keys(attendanceData).forEach(id => { attendanceData[id].status = 'hadir'; attendanceData[id].keterangan = ''; });
    renderTable(false, false);
    showToast('Semua hadir', 'success');
});

btnSimpan.addEventListener('click', async () => {
    if (!sesiAktif) { showToast('Hanya saat sesi berlangsung', 'warning'); return; }
    const supabase = window.getSupabase();
    btnSimpan.disabled = true;
    btnSimpan.textContent = 'Menyimpan...';
    try {
        const upsertData = allStudents.map(s => ({
            student_id: s.id, tanggal: currentDate, sesi: currentSesi,
            status: attendanceData[s.id].status, keterangan: attendanceData[s.id].keterangan || null
        }));
        const { error } = await supabase.from('attendance').upsert(upsertData, { onConflict: 'student_id, tanggal, sesi' });
        if (error) throw error;
        showToast('Tersimpan', 'success');
        loadData();
    } catch (error) {
        handleError(error, 'Simpan Absensi');
    } finally {
        btnSimpan.disabled = false;
        btnSimpan.textContent = '💾 Simpan Absensi';
    }
});

sesiSelect.addEventListener('change', () => {
    currentSesi = sesiSelect.value;
    clearInterval(timerInterval);
    updateHeader();
    loadData();
    timerInterval = setInterval(hitungWaktu, 1000);
});

function updateHeader() {
    const j = jadwalHariIni[currentSesi];
    absensiTitle.textContent = `Absensi ${currentSesi === 'pagi' ? 'Pagi' : 'Siang'}`;
    absensiDate.textContent = `${formatDate(currentDate)} | ${j ? j.mulai + ' - ' + j.selesai : 'Tidak ada jadwal'}`;
}

(async function() {
    const user = await Auth.requireAuth();
    if (!user) return;
    await loadJadwal();
    if (!jadwalHariIni.pagi && !jadwalHariIni.siang) { updateUI(); return; }
    currentSesi = getDefaultSesi();
    sesiSelect.value = currentSesi;
    updateHeader();
    await loadData();
    timerInterval = setInterval(hitungWaktu, 1000);
})();