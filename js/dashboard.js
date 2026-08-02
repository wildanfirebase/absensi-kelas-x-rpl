/**
 * ABSENSI KELAS X RPL
 * Dashboard Module dengan Chart.js
 */

let chartInstance = null;

async function loadDashboard() {
    const supabase = window.getSupabase();
    if (!supabase) return;

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];

    // --- Total Siswa ---
    const { count: totalSiswa } = await supabase
        .from('students')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'aktif');
    document.getElementById('totalSiswa').textContent = totalSiswa || 0;

    // --- Absensi Hari Ini (gabungan) ---
    const { data: hariIni } = await supabase
        .from('attendance')
        .select('status, sesi')
        .eq('tanggal', today);

    if (hariIni) {
        const h = hariIni.filter(a => a.status === 'hadir').length;
        const i = hariIni.filter(a => a.status === 'izin').length;
        const s = hariIni.filter(a => a.status === 'sakit').length;
        const a = hariIni.filter(a => a.status === 'alpa').length;
        document.getElementById('hadirHariIni').textContent = h;
        document.getElementById('izinHariIni').textContent = i;
        document.getElementById('sakitHariIni').textContent = s;
        document.getElementById('alpaHariIni').textContent = a;

        const pagi = hariIni.filter(a => a.sesi === 'pagi');
        const siang = hariIni.filter(a => a.sesi === 'siang');
        document.getElementById('statusPagi').textContent =
            pagi.length ? `${pagi.filter(x=>x.status==='hadir').length}/${pagi.length} hadir` : 'Belum diabsen';
        document.getElementById('statusSiang').textContent =
            siang.length ? `${siang.filter(x=>x.status==='hadir').length}/${siang.length} hadir` : 'Belum diabsen';
    }

    // --- Persentase Bulanan ---
    const { data: bulanIni } = await supabase
        .from('attendance')
        .select('status')
        .gte('tanggal', firstDay)
        .lte('tanggal', lastDay);
    if (bulanIni) {
        const total = bulanIni.length;
        const totalHadir = bulanIni.filter(a => a.status === 'hadir').length;
        document.getElementById('persentaseBulanIni').textContent =
            total ? ((totalHadir / total) * 100).toFixed(1) + '%' : '0%';
    }

    // --- Grafik 7 Hari Terakhir ---
    const labels = [];
    const dataHadir = [];
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dateStr = d.toISOString().split('T')[0];
        const label = d.toLocaleDateString('id-ID', { weekday: 'short', day: '2-digit', month: 'short' });
        labels.push(label);

        const { data: absenHari } = await supabase
            .from('attendance')
            .select('status')
            .eq('tanggal', dateStr);
        dataHadir.push(absenHari ? absenHari.filter(a => a.status === 'hadir').length : 0);
    }

    drawChart(labels, dataHadir);
}

function drawChart(labels, dataHadir) {
    const ctx = document.getElementById('chartKehadiran')?.getContext('2d');
    if (!ctx) return;

    if (chartInstance) chartInstance.destroy();

    chartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Jumlah Hadir',
                data: dataHadir,
                backgroundColor: '#2563EB',
                borderRadius: 6,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: { stepSize: 1, precision: 0 }
                }
            }
        }
    });
}