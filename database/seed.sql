-- =============================================
-- ABSENSI KELAS X RPL - SEED DATA (RESET)
-- =============================================
-- Hapus data lama
TRUNCATE TABLE attendance RESTART IDENTITY CASCADE;
TRUNCATE TABLE schedules RESTART IDENTITY CASCADE;
TRUNCATE TABLE students RESTART IDENTITY CASCADE;

-- =============================================
-- DATA SISWA (13 siswa)
-- =============================================
INSERT INTO students (nis, nama, nomor_absen, jenis_kelamin, no_hp, alamat, status) VALUES
('2026001', 'Ade Muhammad Hebat', 1, 'L', '083159315896', 'Kapetakan', 'aktif'),
('2026002', 'Ahmad Mawahib', 2, 'L', '085773873183', 'Banyusari', 'aktif'),
('2026003', 'Fadlan Rizqi Mubarok', 3, 'L', '085520961080', 'Ciwaringin', 'aktif'),
('2026004', 'Fajar Fadillah Akbar', 4, 'L', '083829488379', 'Ciwaringin', 'aktif'),
('2026005', 'Imam Hambali', 5, 'L', '083146805096', 'Ciwaringin', 'aktif'),
('2026006', 'Jelita Tshalisha', 6, 'P', '085138752492', 'Gempol', 'aktif'),
('2026007', 'Khafa Fitri Tiano', 7, 'L', '083832738612', 'Wiyong', 'aktif'),
('2026008', 'M. Alfin Hidayat', 8, 'L', '', '', 'aktif'),
('2026009', 'M. Lutfi Bahtiar Hamzah', 9, 'L', '08138042923', 'Leuwimunding', 'aktif'),
('2026010', 'M. Muflikh Naufal', 10, 'L', '087850972316', 'Kertasmaya', 'aktif'),
('2026011', 'M. Wildan', 11, 'L', '081315077029', 'Celincing', 'aktif'),
('2026012', 'Moh. Wildan Safriansyah', 12, 'L', '085161678588', 'Indramayu', 'aktif'),
('2026013', 'Vadila', 13, 'P', '083170620478', 'Susukan', 'aktif');

-- =============================================
-- DATA JADWAL
-- =============================================
INSERT INTO schedules (hari, sesi, jam_mulai, jam_selesai, aktif) VALUES
('Senin', 'pagi', '08:00', '09:00', true),
('Senin', 'siang', '10:00', '10:30', true),
('Selasa', 'pagi', '08:00', '09:00', true),
('Selasa', 'siang', '10:00', '10:30', true),
('Rabu', 'pagi', '08:00', '09:00', true),
('Rabu', 'siang', '10:00', '10:30', true),
('Kamis', 'pagi', '08:00', '09:00', true),
('Kamis', 'siang', '10:00', '10:30', true),
('Jumat', 'pagi', '08:00', '09:00', true),
('Jumat', 'siang', '10:00', '10:30', true),
('Sabtu', 'pagi', '08:00', '09:00', true),
('Sabtu', 'siang', '10:00', '10:30', false);

-- =============================================
-- DATA ABSENSI DUMMY (7 hari terakhir)
-- =============================================
DO $$
DECLARE
    student_record RECORD;
    tanggal_loop DATE;
BEGIN
    FOR tanggal_loop IN SELECT generate_series('2026-07-24'::date, '2026-07-30'::date, '1 day'::interval) LOOP
        FOR student_record IN SELECT id FROM students LOOP
            INSERT INTO attendance (student_id, tanggal, sesi, status, keterangan)
            VALUES (
                student_record.id, tanggal_loop, 'pagi',
                CASE WHEN random() < 0.85 THEN 'hadir'
                     WHEN random() < 0.10 THEN 'izin'
                     WHEN random() < 0.05 THEN 'sakit'
                     ELSE 'hadir' END,
                NULL
            )
            ON CONFLICT (student_id, tanggal, sesi) DO NOTHING;

            INSERT INTO attendance (student_id, tanggal, sesi, status, keterangan)
            VALUES (
                student_record.id, tanggal_loop, 'siang',
                CASE WHEN random() < 0.80 THEN 'hadir'
                     WHEN random() < 0.08 THEN 'izin'
                     WHEN random() < 0.05 THEN 'sakit'
                     WHEN random() < 0.07 THEN 'alpa'
                     ELSE 'hadir' END,
                NULL
            )
            ON CONFLICT (student_id, tanggal, sesi) DO NOTHING;
        END LOOP;
    END LOOP;
END;
$$;