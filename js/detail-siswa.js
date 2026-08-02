/**
 * ABSENSI KELAS X RPL
 * Detail Siswa Module
 */

async function loadDetail() {
    const params = new URLSearchParams(window.location.search);
    const studentId = params.get('id');

    const detailContent = document.getElementById('detailContent');
    const detailTitle = document.getElementById('detailTitle');

    if (!studentId) {
        detailContent.innerHTML = '<p class="text-center" style="padding:2rem;">❌ ID siswa tidak ditemukan.</p>';
        return;
    }

    const supabase = window.getSupabase();
    if (!supabase) {
        detailContent.innerHTML = '<p class="text-center" style="padding:2rem;">❌ Supabase tidak terhubung.</p>';
        return;
    }

    try {
        // 1. Ambil data siswa
        const { data: student, error: studentError } = await supabase
            .from('students')
            .select('*')
            .eq('id', studentId)
            .single();

        if (studentError || !student) {
            detailContent.innerHTML = '<p class="text-center" style="padding:2rem;">❌ Data siswa tidak ditemukan.</p>';
            return;
        }

        detailTitle.textContent = `Detail: ${student.nama}`;

        // 2. Ambil riwayat absensi
        const { data: attendance, error: attError } = await supabase
            .from('attendance')
            .select('*')
            .eq('student_id', studentId)
            .order('tanggal', { ascending: false })
            .limit(50);

        // 3. Hitung statistik
        const total = attendance ? attendance.length : 0;
        const hadir = attendance ? attendance.filter(a => a.status === 'hadir').length : 0;
        const izin = attendance ? attendance.filter(a => a.status === 'izin').length : 0;
        const sakit = attendance ? attendance.filter(a => a.status === 'sakit').length : 0;
        const alpa = attendance ? attendance.filter(a => a.status === 'alpa').length : 0;
        const persentase = total > 0 ? ((hadir / total) * 100).toFixed(1) : 0;

        // 4. Render
        const jk = student.jenis_kelamin === 'L' ? 'Laki-laki' : student.jenis_kelamin === 'P' ? 'Perempuan' : '-';

        detailContent.innerHTML = `
            <div class="detail-grid">
                <div>
                    <table style="width:100%; border:none;">
                        <tr><td style="padding:0.5rem 0; color:#64748B;">NIS</td><td style="padding:0.5rem 0; font-weight:600;">${student.nis}</td></tr>
                        <tr><td style="padding:0.5rem 0; color:#64748B;">Nama</td><td style="padding:0.5rem 0; font-weight:600;">${student.nama}</td></tr>
                        <tr><td style="padding:0.5rem 0; color:#64748B;">Nomor Absen</td><td style="padding:0.5rem 0; font-weight:600;">${student.nomor_absen}</td></tr>
                        <tr><td style="padding:0.5rem 0; color:#64748B;">Jenis Kelamin</td><td style="padding:0.5rem 0;">${jk}</td></tr>
                        <tr><td style="padding:0.5rem 0; color:#64748B;">No. HP</td><td style="padding:0.5rem 0;">${student.no_hp || '-'}</td></tr>
                        <tr><td style="padding:0.5rem 0; color:#64748B;">Alamat</td><td style="padding:0.5rem 0;">${student.alamat || '-'}</td></tr>
                        <tr><td style="padding:0.5rem 0; color:#64748B;">Status</td><td style="padding:0.5rem 0;"><span class="badge ${student.status === 'aktif' ? 'badge-success' : 'badge-secondary'}">${student.status}</span></td></tr>
                    </table>
                </div>
                <div>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
                        <div class="stat-mini">
                            <div class="value text-success">${hadir}</div>
                            <div style="font-size:0.85rem; color:#64748B;">Hadir</div>
                        </div>
                        <div class="stat-mini">
                            <div class="value text-warning">${izin}</div>
                            <div style="font-size:0.85rem; color:#64748B;">Izin</div>
                        </div>
                        <div class="stat-mini">
                            <div class="value text-danger">${sakit}</div>
                            <div style="font-size:0.85rem; color:#64748B;">Sakit</div>
                        </div>
                        <div class="stat-mini">
                            <div class="value text-secondary">${alpa}</div>
                            <div style="font-size:0.85rem; color:#64748B;">Alpa</div>
                        </div>
                    </div>
                    <div style="text-align:center; margin-top:1.5rem;">
                        <span style="font-size:2rem; font-weight:700; color:#2563EB;">${persentase}%</span>
                        <p style="font-size:0.85rem; color:#64748B;">Persentase Kehadiran</p>
                    </div>
                </div>
            </div>

            <div class="riwayat-table">
                <h4 style="margin-bottom:0.75rem;">Riwayat Absensi</h4>
                ${attendance && attendance.length > 0 ? `
                <div class="table-container">
                    <table>
                        <thead>
                            <tr>
                                <th>Tanggal</th>
                                <th>Sesi</th>
                                <th>Status</th>
                                <th>Keterangan</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${attendance.map(a => `
                                <tr>
                                    <td>${new Date(a.tanggal).toLocaleDateString('id-ID', {day:'2-digit', month:'long', year:'numeric'})}</td>
                                    <td>${a.sesi === 'pagi' ? 'Pagi' : 'Siang'}</td>
                                    <td><span class="badge ${a.status === 'hadir' ? 'badge-success' : a.status === 'izin' ? 'badge-warning' : a.status === 'sakit' ? 'badge-danger' : 'badge-secondary'}">${a.status}</span></td>
                                    <td>${a.keterangan || '-'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                ` : '<p style="text-align:center; padding:2rem;">📭 Belum ada riwayat absensi.</p>'}
            </div>
        `;
    } catch (err) {
        console.error(err);
        detailContent.innerHTML = '<p class="text-center" style="padding:2rem;">❌ Terjadi kesalahan: ' + err.message + '</p>';
    }
}

// Inisialisasi
(async function() {
    const user = await Auth.requireAuth();
    if (user) {
        loadDetail();
    }
})();