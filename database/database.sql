-- =============================================
-- ABSENSI KELAS X RPL - DATABASE SCHEMA (RESET)
-- =============================================
-- Hapus tabel lama jika ada (urutan penting karena FK)
DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS schedules;
DROP TABLE IF EXISTS profiles;
DROP TABLE IF EXISTS students;

-- Tabel Students
CREATE TABLE students (
    id BIGSERIAL PRIMARY KEY,
    nis VARCHAR(20) UNIQUE NOT NULL,
    nama VARCHAR(100) NOT NULL,
    nomor_absen INTEGER NOT NULL,
    jenis_kelamin VARCHAR(10) CHECK (jenis_kelamin IN ('L', 'P')),
    no_hp VARCHAR(20),
    alamat TEXT,
    status VARCHAR(20) DEFAULT 'aktif' CHECK (status IN ('aktif', 'nonaktif')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Attendance
CREATE TABLE attendance (
    id BIGSERIAL PRIMARY KEY,
    student_id BIGINT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
    tanggal DATE NOT NULL,
    sesi VARCHAR(10) NOT NULL CHECK (sesi IN ('pagi', 'siang')),
    status VARCHAR(10) NOT NULL CHECK (status IN ('hadir', 'izin', 'sakit', 'alpa')),
    keterangan TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(student_id, tanggal, sesi)
);

-- Tabel Schedules
CREATE TABLE schedules (
    id BIGSERIAL PRIMARY KEY,
    hari VARCHAR(10) NOT NULL CHECK (hari IN ('Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu', 'Minggu')),
    sesi VARCHAR(10) NOT NULL CHECK (sesi IN ('pagi', 'siang')),
    jam_mulai TIME NOT NULL,
    jam_selesai TIME NOT NULL,
    aktif BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabel Profiles
CREATE TABLE profiles (
    id BIGSERIAL PRIMARY KEY,
    user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    nama VARCHAR(100) NOT NULL,
    role VARCHAR(20) DEFAULT 'operator' CHECK (role IN ('admin', 'operator')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indeks
CREATE INDEX IF NOT EXISTS idx_attendance_student_id ON attendance(student_id);
CREATE INDEX IF NOT EXISTS idx_attendance_tanggal ON attendance(tanggal);
CREATE INDEX IF NOT EXISTS idx_attendance_tanggal_sesi ON attendance(tanggal, sesi);
CREATE INDEX IF NOT EXISTS idx_students_nis ON students(nis);
CREATE INDEX IF NOT EXISTS idx_students_nomor_absen ON students(nomor_absen);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================
ALTER TABLE students ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Policy: Students (sederhana, semua authenticated bisa akses)
DROP POLICY IF EXISTS "Allow all for authenticated users" ON students;
CREATE POLICY "Allow all for authenticated users" ON students
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Policy: Attendance
DROP POLICY IF EXISTS "Allow all for authenticated users" ON attendance;
CREATE POLICY "Allow all for authenticated users" ON attendance
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Policy: Schedules
DROP POLICY IF EXISTS "Allow all for authenticated users" ON schedules;
CREATE POLICY "Allow all for authenticated users" ON schedules
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);

-- Policy: Profiles (hanya bisa lihat/edit punya sendiri)
DROP POLICY IF EXISTS "Select own profile" ON profiles;
CREATE POLICY "Select own profile" ON profiles
    FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Insert own profile" ON profiles;
CREATE POLICY "Insert own profile" ON profiles
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Update own profile" ON profiles;
CREATE POLICY "Update own profile" ON profiles
    FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);