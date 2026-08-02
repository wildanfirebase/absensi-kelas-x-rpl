/**
 * ABSENSI KELAS X RPL
 * Export PDF Module
 */

const ExportPDF = {
    rekapBulanan(data, bulanNama, tahun) {
        if (!data || data.length === 0) {
            alert('Tidak ada data untuk diexport.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();

        doc.setFontSize(14);
        doc.text(`Rekap Absensi Bulanan - ${bulanNama} ${tahun}`, 14, 20);
        doc.setFontSize(10);
        doc.text('Kelas: X RPL', 14, 28);

        const headers = [['No', 'NIS', 'Nama', 'Hadir', 'Izin', 'Sakit', 'Alpa', 'Persentase']];
        const rows = data.map((s, i) => [
            i + 1,
            s.nis,
            s.nama,
            s.hadir,
            s.izin,
            s.sakit,
            s.alpa,
            s.persentase + '%'
        ]);

        doc.autoTable({
            head: headers,
            body: rows,
            startY: 34,
            styles: { fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [37, 99, 235] },
            theme: 'striped',
        });

        doc.save(`rekap-absensi-${bulanNama.toLowerCase()}-${tahun}.pdf`);
    },

    rekapSemester(data) {
        if (!data || data.length === 0) {
            alert('Tidak ada data untuk diexport.');
            return;
        }

        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('landscape', 'mm', 'a4');
        const BULAN = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

        doc.setFontSize(14);
        doc.text('Rekap Semester Ganjil 2026 - Kelas X RPL', 14, 15);

        const headers = [
            ['No', 'NIS', 'Nama', ...BULAN.flatMap(b => [`${b} H`, `${b} I`, `${b} S`, `${b} A`]), 'Total Hadir', 'Persentase']
        ];
        const rows = data.map((s, i) => [
            i + 1,
            s.nis,
            s.nama,
            ...s.perBulan.flatMap(b => [b.hadir, b.izin, b.sakit, b.alpa]),
            s.totalHadir,
            s.persentaseTotal + '%'
        ]);

        doc.autoTable({
            head: headers,
            body: rows,
            startY: 22,
            styles: { fontSize: 6, cellPadding: 1 },
            headStyles: { fillColor: [37, 99, 235] },
            theme: 'striped',
        });

        doc.save('rekap-semester-ganjil-2026.pdf');
    }
};