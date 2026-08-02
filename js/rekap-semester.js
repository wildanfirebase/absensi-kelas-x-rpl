const semesterSelect = document.getElementById('semesterSelect');
const btnTampilkan = document.getElementById('btnTampilkan');
const btnExportExcel = document.getElementById('btnExportExcel');
const btnExportPDF = document.getElementById('btnExportPDF');
const tableContainer = document.getElementById('tableContainer');
const rekapTableHead = document.getElementById('rekapTableHead');
const rekapTableBody = document.getElementById('rekapTableBody');
const rekapTableFoot = document.getElementById('rekapTableFoot');
const loadingState = document.getElementById('loadingState');
const emptyState = document.getElementById('emptyState');
const chartCard = document.getElementById('chartCard');
let chartInstance = null;
let currentRekapSiswa = [];
const BULAN = ['Juli','Agustus','September','Oktober','November','Desember'];

async function loadSemester() {
    const supabase = window.getSupabase();
    if (!supabase) return;

    Loading.show('loadingState');
    tableContainer.style.display = 'none';
    emptyState.style.display = 'none';
    chartCard.style.display = 'none';

    try {
        const tahun = 2026;
        const bulanIndices = [6,7,8,9,10,11];

        const { data: siswa } = await supabase.from('students').select('id, nis, nama, nomor_absen').eq('status', 'aktif').order('nomor_absen');
        if (!siswa || siswa.length === 0) {
            Loading.hide('loadingState');
            emptyState.style.display = 'block';
            return;
        }

        const { data: schedules } = await supabase.from('schedules').select('hari').eq('aktif', true);
        const hariAktif = schedules?.length ? [...new Set(schedules.map(s => s.hari))] : ['Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
        const hariEfektifPerBulan = bulanIndices.map(m => {
            const firstDay = new Date(tahun, m, 1);
            const lastDay = new Date(tahun, m + 1, 0);
            let count = 0;
            for (let d = new Date(firstDay); d <= lastDay; d.setDate(d.getDate() + 1)) {
                if (hariAktif.includes(d.toLocaleDateString('id-ID', { weekday: 'long' }))) count++;
            }
            return count;
        });

        const firstDate = new Date(tahun, 6, 1).toISOString().split('T')[0];
        const lastDate = new Date(tahun, 11, 31).toISOString().split('T')[0];
        const { data: absensi } = await supabase.from('attendance').select('student_id, status, tanggal').gte('tanggal', firstDate).lte('tanggal', lastDate);

        currentRekapSiswa = siswa.map(s => {
            const absSiswa = absensi ? absensi.filter(a => a.student_id === s.id) : [];
            const perBulan = bulanIndices.map((m, idx) => {
                const blnStart = new Date(tahun, m, 1).toISOString().split('T')[0];
                const blnEnd = new Date(tahun, m + 1, 0).toISOString().split('T')[0];
                const absBulan = absSiswa.filter(a => a.tanggal >= blnStart && a.tanggal <= blnEnd);
                const hadir = absBulan.filter(a => a.status === 'hadir').length;
                const totalPertemuan = hariEfektifPerBulan[idx] * 2;
                const persentase = totalPertemuan > 0 ? ((hadir / totalPertemuan) * 100).toFixed(1) : 0;
                return { hadir, izin: absBulan.filter(a => a.status === 'izin').length, sakit: absBulan.filter(a => a.status === 'sakit').length, alpa: absBulan.filter(a => a.status === 'alpa').length, persentase };
            });
            const totalHadir = perBulan.reduce((sum, b) => sum + b.hadir, 0);
            const totalPertemuanSemester = hariEfektifPerBulan.reduce((sum, h) => sum + h * 2, 0);
            const persentaseTotal = totalPertemuanSemester > 0 ? ((totalHadir / totalPertemuanSemester) * 100).toFixed(1) : 0;
            return { ...s, perBulan, totalHadir, persentaseTotal };
        });

        rekapTableHead.innerHTML = `
            <tr>
                <th rowspan="2">No</th><th rowspan="2">NIS</th><th rowspan="2">Nama</th>
                ${BULAN.map(b => `<th colspan="4" style="text-align:center;">${b}</th>`).join('')}
                <th rowspan="2">Total Hadir</th><th rowspan="2">Persentase</th>
            </tr>
            <tr>${BULAN.map(() => `<th>H</th><th>I</th><th>S</th><th>A</th>`).join('')}</tr>
        `;

        rekapTableBody.innerHTML = currentRekapSiswa.map((s, i) => `
            <tr>
                <td>${i+1}</td><td>${s.nis}</td><td>${s.nama}</td>
                ${s.perBulan.map(b => `<td>${b.hadir}</td><td>${b.izin}</td><td>${b.sakit}</td><td>${b.alpa}</td>`).join('')}
                <td><strong>${s.totalHadir}</strong></td>
                <td><span class="badge ${s.persentaseTotal >= 80 ? 'badge-success' : s.persentaseTotal >= 60 ? 'badge-warning' : 'badge-danger'}">${s.persentaseTotal}%</span></td>
            </tr>
        `).join('');

        const totalBulan = bulanIndices.map((_, idx) => {
            const total = { hadir:0, izin:0, sakit:0, alpa:0 };
            currentRekapSiswa.forEach(s => {
                total.hadir += s.perBulan[idx].hadir;
                total.izin += s.perBulan[idx].izin;
                total.sakit += s.perBulan[idx].sakit;
                total.alpa += s.perBulan[idx].alpa;
            });
            return total;
        });
        rekapTableFoot.innerHTML = `
            <tr style="font-weight:bold; background:#F8FAFC;">
                <td colspan="3">Total</td>
                ${totalBulan.map(t => `<td>${t.hadir}</td><td>${t.izin}</td><td>${t.sakit}</td><td>${t.alpa}</td>`).join('')}
                <td>${currentRekapSiswa.reduce((sum, s) => sum + s.totalHadir, 0)}</td><td></td>
            </tr>
        `;

        drawChart(BULAN, totalBulan.map(t => t.hadir));
        chartCard.style.display = '';
        tableContainer.style.display = '';
        Loading.hide('loadingState');
    } catch (error) {
        Loading.hide('loadingState');
        handleError(error, 'Load Rekap Semester');
    }
}

function drawChart(labels, data) {
    const ctx = document.getElementById('chartSemester')?.getContext('2d');
    if (!ctx) return;
    if (chartInstance) chartInstance.destroy();
    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: { labels, datasets: [{ label: 'Total Hadir', data, backgroundColor: '#2563EB', borderRadius: 6 }] },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
        }
    });
}

btnExportExcel.addEventListener('click', () => {
    if (!currentRekapSiswa.length) { showToast('Tidak ada data.', 'warning'); return; }
    const dataExport = currentRekapSiswa.map((s, i) => {
        const row = { No: i+1, NIS: s.nis, Nama: s.nama };
        BULAN.forEach((b, idx) => {
            row[`${b}_Hadir`] = s.perBulan[idx].hadir;
            row[`${b}_Izin`] = s.perBulan[idx].izin;
            row[`${b}_Sakit`] = s.perBulan[idx].sakit;
            row[`${b}_Alpa`] = s.perBulan[idx].alpa;
        });
        row['Total Hadir'] = s.totalHadir;
        row['Persentase'] = s.persentaseTotal + '%';
        return row;
    });
    const ws = XLSX.utils.json_to_sheet(dataExport);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Rekap Semester');
    XLSX.writeFile(wb, 'rekap-semester-ganjil-2026.xlsx');
});

btnExportPDF.addEventListener('click', () => {
    if (!currentRekapSiswa.length) { showToast('Tidak ada data.', 'warning'); return; }
    ExportPDF.rekapSemester(currentRekapSiswa);
});

btnTampilkan.addEventListener('click', loadSemester);

(async function() {
    const user = await Auth.requireAuth();
    if (!user) return;
    loadSemester();
})();