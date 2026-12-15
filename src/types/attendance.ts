export type EmployeeStatus = 'PNS' | 'PPPK' | 'PPPK PW' | 'GTT' | 'PTT' | 'Honorer';

export type AttendanceStatusType = 
  | 'HADIR'               // Hadir Tepat Waktu
  | 'TERLAMBAT'           // Terlambat Datang
  | 'PULANG_AWAL'         // Pulang Sebelum Waktunya
  | 'DL_SETENGAH'         // Perjalanan Dinas Dalam Kota Setengah Hari
  | 'DL_PENUH'            // Perjalanan Dinas Luar Kota / Penuh
  | 'CUTI_SAKIT'          // Cuti Sakit
  | 'CUTI_TAHUNAN'        // Cuti Tahunan
  | 'CUTI_MELAHIRKAN'     // Cuti Melahirkan
  | 'CUTI_ALASAN_PENTING' // Cuti Alasan Penting
  | 'IZIN'                // Izin Resmi
  | 'TAD'                 // Tanpa Absen Datang (Tidak Ada Datang)
  | 'TAP'                 // Tanpa Absen Pulang (Tidak Ada Pulang)
  | 'ALPHA'               // Alpha / Tanpa Keterangan
  | 'LIBUR';              // Hari Libur / Akhir Pekan

export interface Employee {
  id: string;
  nip: string;
  nama: string;
  status: EmployeeStatus;
  unitKerja: string;
  jabatan: string;
  golongan: string;
  jamKerja: string;
  tppNominal: number; // Dasar perhitungan TPP / Tunjangan Kinerja (Rp)
  email?: string;
  telepon?: string;
  foto?: string;
}

export interface DailyAttendance {
  date: string; // YYYY-MM-DD
  status: AttendanceStatusType;
  jamDatang?: string; // HH:mm
  jamPulang?: string; // HH:mm
  polaKerja?: string;
  menitTerlambat?: number;
  menitPulangAwal?: number;
  keterangan?: string;
  nomorSuratTugas?: string;
  // Bukti Izin & Dokumen Pendukung
  jenisIjin?: string;
  hasBukti?: boolean;
  nomorSuratBukti?: string;
  fileBuktiName?: string;
  statusVerifikasiBukti?: 'TERVERIFIKASI' | 'MENUNGGU' | 'DITOLAK';
}

export interface BuktiIzinItem {
  id: string;
  no: number;
  nip: string;
  nama: string;
  employeeId?: string;
  ijin: string;
  kategoriIjin: 'Force Majeur' | 'Lupa Absen' | 'Tugas Lapangan' | 'Tidak Masuk Dengan Keterangan' | 'Cuti' | 'Lainnya';
  tanggal: string; // YYYY-MM-DD
  nomorSuratBukti: string;
  keteranganRinci?: string;
  statusVerifikasi: 'TERVERIFIKASI' | 'MENUNGGU' | 'DITOLAK';
  verifikator?: string;
  lampiranFile?: string;
}

export type PredikatType = 'SANGAT_BAIK' | 'BAIK' | 'CUKUP' | 'KURANG' | 'SANGAT_KURANG';

export interface PredikatInfo {
  predikat: PredikatType;
  label: string;
  skor: number; // 0 - 100
  badgeBg: string;
  badgeText: string;
  badgeBorder: string;
  catatan: string;
  kategoriASN: string;
}

export interface KopSuratConfig {
  baris1: string;
  baris2: string;
  baris3: string;
  namaSekolah: string;
  alamat: string;
  telepon: string;
  emailWeb: string;
  kodeUnitKerja: string;
  nomorSurat: string;
  namaKepalaSekolah: string;
  nipKepalaSekolah: string;
  pangkatKepalaSekolah: string;
  namaVerifikator: string;
  nipVerifikator: string;
  jabatanVerifikator: string;
  kotaSurat: string;
  tanggalSurat: string;
  logoPreset: 'jatim' | 'tutwuri' | 'garuda' | 'kemenag' | 'korpri' | 'sekolah' | 'custom' | 'none';
  logoUrl?: string;
  logoKananPreset?: 'sekolah' | 'tutwuri' | 'garuda' | 'kemenag' | 'korpri' | 'jatim' | 'custom' | 'none';
  logoKananUrl?: string;
}

export type HolidayType = 'NASIONAL' | 'INSTITUSIONAL';

export interface HolidayItem {
  id: string;
  date: string; // YYYY-MM-DD
  name: string;
  type: HolidayType;
  description?: string;
}

export interface AttendanceConfig {
  namaInstansi: string;
  namaSubUnit: string;
  kodeUnitKerja: string;
  defaultJamMasuk: string;
  defaultJamPulang: string;
  defaultJamPulangJumat?: string;
  jamBukaMasuk?: string;
  jamTutupMasuk?: string;
  jamBukaPulang?: string;
  jamTutupPulang?: string;
  zonaWaktu: 'WIB' | 'WITA' | 'WIT';
  toleransiKeterlambatanMenit: number;
  tarifPotonganPerMenitRp: number;
  potonganTADPersen: number; // default 0.7%
  potonganTAPPersen: number; // default 0.7%
  potonganAlphaPersen: number; // default 2.0%
  potonganSenamPersen: number; // default 0.5%
  kopSurat: KopSuratConfig;
  holidays?: HolidayItem[];
}

export interface EmployeeMonthlySummary {
  employee: Employee;
  totalHadir: number;
  totalHariKerja: number;
  totalDiKantorJam: number;
  totalTerlambatMenit: number;
  toleransiGantiMenit: number;
  totalTerlambatNettoMenit: number;
  potonganPerMenitRp: number;
  potonganKeterlambatanRp: number;
  totalTAD: number;
  totalTAP: number;
  totalAlpha: number;
  totalDL: number;
  totalCuti: number;
  potonganTADPersen: number;
  potonganTAPPersen: number;
  potonganAlphaPersen: number;
  potonganSenamPersen: number;
  totalPotonganPersen: number;
  totalPotonganRp: number;
  tppBersihRp: number;
  predikatInfo: PredikatInfo;
}

