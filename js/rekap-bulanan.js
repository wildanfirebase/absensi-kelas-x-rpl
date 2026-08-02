const bulanSelect = document.getElementById('bulanSelect');
const tahunSelect = document.getElementById('tahunSelect');
const btnTampilkan = document.getElementById('btnTampilkan');
const btnExportExcel = document.getElementById('btnExportExcel');
const btnExportPDF = document.getElementById('btnExportPDF');
const tableContainer = document.getElementById('tableContainer');
const rekapTableBody = document.getElementById('rekapTableBody');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');

const BULAN_NAMA = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const BULAN_ANGKA = [7, 8, 9, 10, 11, 12];
let currentRekapData = [];

function initSelectors() {
    bulanSelect.innerHTML = BULAN_NAMA.map((nama, idx) => `<option value="${BULAN_ANGKA[idx]}">${nama}</option>`).join('');
    tahunSelect.innerHTML = '<option value="2026">2026</option>';
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    bulanSelect.value = (currentMonth >= 7 && currentMonth <= 12) ? currentMonth : 7;
    tahunSelect.value = 2026;
}

function isBulanBerlalu(bulan, tahun) {
    const now = new Date();
    return tahun < now.getFullYear() || (tahun === now.getFullYear() && bulan <= now.getMonth() + 1);
}

async function getHariEfektif(bulan, tahun) {
    const supabase = window.getSupabase();
    const firstDay = new Date(tahun, bulan - 1, 1);
    const lastDay = new Date(tahun, bulan, 0);
    const { data: schedules } = await supabase.from('schedules').select('hari').eq('aktif', true);
    const hariAktif = schedules?.length ? [...new Set(schedules.map(s => s.hari))] : ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
    let count = 0;
    for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
        if (hariAktif.includes(d.toLocaleDateString('id-ID', { weekday: 'long' }))) count++;
    }
    return count;
}

async function loadRekap() {
    const supabase = window.getSupabase();
    if (!supabase) return;

    const bulan = parseInt(bulanSelect.value);
    const tahun = parseInt(tahunSelect.value);

    tableContainer.style.display = 'none';
    emptyState.style.display = 'none';
    Loading.show('loadingState');

    if (!isBulanBerlalu(bulan, tahun)) {
        Loading.hide('loadingState');
        emptyState.style.display = 'block';
        emptyState.innerHTML = `<p>📅 Belum ada data absensi di bulan ${BULAN_NAMA[BULAN_ANGKA.indexOf(bulan)]} ${tahun}.</p>`;
        currentRekapData = [];
        return;
    }

    try {
        const firstDay = new Date(tahun, bulan - 1, 1).toISOString().split('T')[0];
        const lastDay = new Date(tahun, bulan, 0).toISOString().split('T')[0];

        const { data: siswa } = await supabase.from('students').select('id, nis, nama, nomor_absen').eq('status', 'aktif').order('nomor_absen');
        if (!siswa || siswa.length === 0) {
            Loading.hide('loadingState');
            emptyState.style.display = 'block';
            emptyState.innerHTML = '<p>📭 Tidak ada siswa aktif.</p>';
            currentRekapData = [];
            return;
        }

        const { data: absensi } = await supabase.from('attendance').select('student_id, status').gte('tanggal', firstDay).lte('tanggal', lastDay);
        const hariEfektif = await getHariEfektif(bulan, tahun);
        const maxPertemuan = hariEfektif * 2;

        currentRekapData = siswa.map(s => {
            const abs = absensi ? absensi.filter(a => a.student_id === s.id) : [];
            const hadir = abs.filter(a => a.status === 'hadir').length;
            const izin = abs.filter(a => a.status === 'izin').length;
            const sakit = abs.filter(a => a.status === 'sakit').length;
            const alpa = abs.filter(a => a.status === 'alpa').length;
            const persentase = maxPertemuan > 0 ? ((hadir / maxPertemuan) * 100).toFixed(1) : 0;
            return { ...s, hadir, izin, sakit, alpa, persentase };
        });

        rekapTableBody.innerHTML = currentRekapData.map((s, i) => `
            <tr>
                <td>${i + 1}</td><td>${s.nis}</td><td>${s.nama}</td>
                <td>${s.hadir}</td><td>${s.izin}</td><td>${s.sakit}</td><td>${s.alpa}</td>
                <td><span class="badge ${s.persentase >= 80 ? 'badge-success' : s.persentase >= 60 ? 'badge-warning' : 'badge-danger'}">${s.persentase}%</span></td>
            </tr>
        `).join('');

        tableContainer.style.display = '';
        Loading.hide('loadingState');
    } catch (error) {
        Loading.hide('loadingState');
        handleError(error, 'Load Rekap Bulanan');
    }
}

btnExportExcel.addEventListener('click', () => {
    if (!currentRekapData.length) { showToast('Tidak ada data.', 'warning'); return; }
    const bulanNama = BULAN_NAMA[BULAN_ANGKA.indexOf(parseInt(bulanSelect.value))];
    const dataExport = currentRekapData.map((s, i) => ({
        No: i + 1, NIS: s.nis, Nama: s.nama, Hadir: s.hadir, Izin: s.izin, Sakit: s.sakit, Alpa: s.alpa, Persentase: s.persentase + '%'
    }));
    const ws = XLSX.utils.json_to_sheet(dataExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap');
    XLSX.writeFile(wb, `rekap-absensi-${bulanNama.toLowerCase()}-${tahunSelect.value}.xlsx`);
});

btnExportPDF.addEventListener('click', () => {
    if (!currentRekapData.length) { showToast('Tidak ada data.', 'warning'); return; }
    const bulanNama = BULAN_NAMA[BULAN_ANGKA.indexOf(parseInt(bulanSelect.value))];
    ExportPDF.rekapBulanan(currentRekapData, bulanNama, tahunSelect.value);
});

btnTampilkan.addEventListener('click', loadRekap);

(async function() {
    const user = await Auth.requireAuth();
    if (!user) return;
    initSelectors();
    loadRekap();
})();