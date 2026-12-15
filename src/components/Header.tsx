import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Calendar, 
  Download, 
  FileSpreadsheet, 
  Printer, 
  Settings, 
  UserPlus, 
  Database,
  Clock,
  Upload,
  Trash2,
  RotateCcw,
  FileText,
  LayoutDashboard,
  Award,
  Sliders,
  BookOpen,
  FileCheck,
  CalendarDays,
  Smartphone,
  Globe,
  Image as ImageIcon,
  FileBarChart2
} from 'lucide-react';
import { AttendanceConfig } from '../types/attendance';
import { KopLogoRenderer } from './Logos';
import { getCurrentIndonesianTime } from '../utils/attendanceCalculations';

interface HeaderProps {
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
  employeeCount: number;
  onMonthChange: (month: number) => void;
  onYearChange: (year: number) => void;
  onOpenKopSettings?: () => void;
  onExportExcel: () => void;
  onExportCSV: () => void;
  onOpenImportExcel: () => void;
  onOpenQuickCheckIn: () => void;
  onOpenAddEmployee: () => void;
  onOpenConfig: () => void;
  onOpenPrint: () => void;
  onOpenBackup: () => void;
  onClearAllData: () => void;
  onLoadSampleData: () => void;
  onOpenIndividualReport?: () => void;
  onOpenAdminSchedule?: () => void;
  onOpenLegend?: () => void;
  onOpenBuktiIzin?: () => void;
  onOpenExportModal?: () => void;
  onDownloadTemplate?: () => void;
  onOpenHolidays?: () => void;
  onOpenShare?: () => void;
  onOpenKsAnalysis?: () => void;
  isDashboardOpen?: boolean;
  onToggleDashboard?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  config,
  selectedMonth,
  selectedYear,
  employeeCount,
  onMonthChange,
  onYearChange,
  onExportExcel,
  onExportCSV,
  onOpenImportExcel,
  onOpenQuickCheckIn,
  onOpenAddEmployee,
  onOpenConfig,
  onOpenKopSettings,
  onOpenPrint,
  onOpenBackup,
  onClearAllData,
  onLoadSampleData,
  onOpenIndividualReport,
  onOpenAdminSchedule,
  onOpenLegend,
  onOpenBuktiIzin,
  onOpenExportModal,
  onDownloadTemplate,
  onOpenHolidays,
  onOpenShare,
  onOpenKsAnalysis,
  isDashboardOpen = true,
  onToggleDashboard,
}) => {
  const [liveClock, setLiveClock] = useState<string>('');
  const [liveDate, setLiveDate] = useState<string>('');

  useEffect(() => {
    const tick = () => {
      const res = getCurrentIndonesianTime(config.zonaWaktu || 'WIB');
      setLiveClock(`${res.timeStr} ${config.zonaWaktu || 'WIB'}`);
      setLiveDate(res.dateStr);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [config.zonaWaktu]);

  const months = [
    { value: 1, label: 'Januari' },
    { value: 2, label: 'Februari' },
    { value: 3, label: 'Maret' },
    { value: 4, label: 'April' },
    { value: 5, label: 'Mei' },
    { value: 6, label: 'Juni' },
    { value: 7, label: 'Juli' },
    { value: 8, label: 'Agustus' },
    { value: 9, label: 'September' },
    { value: 10, label: 'Oktober' },
    { value: 11, label: 'November' },
    { value: 12, label: 'Desember' },
  ];

  const years = [2024, 2025, 2026, 2027];

  return (
    <header className="bg-white border-b border-slate-300 sticky top-0 z-30 shadow-xs font-sans">
      {/* Top Bar: Official Branding with Logos */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white px-4 lg:px-8 py-2.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {/* Logo KOP Kiri (Klik untuk edit KOP) */}
            <button
              type="button"
              onClick={onOpenKopSettings || onOpenConfig}
              className="w-11 h-11 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 hover:border-emerald-400/60 flex items-center justify-center p-1 shrink-0 shadow-inner transition-all cursor-pointer group"
              title="Klik untuk Edit Logo KOP & Format Instansi Resmi"
            >
              <KopLogoRenderer
                preset={config.kopSurat.logoPreset || 'jatim'}
                customUrl={config.kopSurat.logoUrl}
                className="w-9 h-9 group-hover:scale-105 transition-transform"
              />
            </button>

            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs uppercase tracking-wider text-emerald-300 font-bold">
                  E-Presensi BKD Jawa Timur
                </span>
                <span className="px-1.5 py-0.2 text-[10px] bg-emerald-500/30 text-emerald-200 rounded font-mono border border-emerald-400/20 font-bold">
                  Unit: {config.kodeUnitKerja}
                </span>
                <span className="px-1.5 py-0.2 text-[10px] bg-white/15 text-slate-200 rounded font-semibold">
                  {config.kopSurat.namaSekolah}
                </span>
                {liveClock && (
                  <span className="px-2 py-0.5 text-[10px] bg-emerald-900/90 text-emerald-200 rounded font-medium border border-emerald-700 flex items-center gap-1.5 shadow-2xs">
                    <Clock className="w-3 h-3 text-emerald-400" />
                    <span className="hidden md:inline text-emerald-300/80">{liveDate} •</span>
                    <strong className="font-mono font-bold text-white tracking-wide">{liveClock}</strong>
                  </span>
                )}
              </div>
              <h1 className="text-sm md:text-base font-extrabold tracking-tight text-white leading-tight mt-0.5">
                {config.namaInstansi}
              </h1>
              <p className="text-xs text-slate-300 font-medium">
                {config.namaSubUnit}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Toggle Dashboard Button */}
            {onToggleDashboard && (
              <button
                onClick={onToggleDashboard}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  isDashboardOpen
                    ? 'bg-emerald-600/30 text-emerald-300 border-emerald-400/40 hover:bg-emerald-600/40'
                    : 'bg-white/15 text-white border-white/25 hover:bg-white/25'
                }`}
                title="Buka / Tutup panel statistik dashboard"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Panel Dashboard</span>
              </button>
            )}

            {/* Import Excel */}
            <button
              onClick={onOpenImportExcel}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-extrabold shadow-sm transition-all cursor-pointer"
              title="Unggah file Excel presensi (.xlsx / .csv)"
            >
              <Upload className="w-3.5 h-3.5 text-slate-950" />
              <span>Impor Excel (.xlsx)</span>
            </button>

            {onDownloadTemplate && (
              <button
                onClick={onDownloadTemplate}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-teal-500/20 hover:bg-teal-500/30 text-teal-200 hover:text-white text-xs font-semibold border border-teal-400/30 transition-colors cursor-pointer"
                title="Unduh Berkas Template Impor Excel Resmi (Multi-Sheet dengan Contoh 11 Pegawai & Kamus 41 Singkatan)"
              >
                <Download className="w-3.5 h-3.5 text-teal-300" />
                <span className="hidden sm:inline">Template Impor</span>
              </button>
            )}

            {onOpenShare && (
              <button
                onClick={onOpenShare}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold border border-emerald-400/50 shadow-xs transition-all cursor-pointer"
                title="Buka Link Web Telusur, Pindai QR Code, dan Panduan Pasang di HP Android, iPhone & Desktop"
              >
                <Smartphone className="w-3.5 h-3.5 text-emerald-200" />
                <span>Link & Pasang di HP/PC</span>
              </button>
            )}

            <button
              onClick={onOpenQuickCheckIn}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold border border-white/20 transition-colors cursor-pointer"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-300" />
              <span>Input Presensi</span>
            </button>

            <button
              onClick={onOpenAddEmployee}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">Pegawai</span>
            </button>

            {onOpenAdminSchedule && (
              <button
                onClick={onOpenAdminSchedule}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600/40 hover:bg-emerald-600/60 text-emerald-100 hover:text-white text-xs font-bold border border-emerald-400/40 transition-colors cursor-pointer shadow-xs"
                title="Buka Panel Atur Jam Masuk & Pulang untuk Admin (Format 24 Jam WIB)"
              >
                <Sliders className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden sm:inline">Atur Jam Kerja</span>
              </button>
            )}

            {onOpenBuktiIzin && (
              <button
                onClick={onOpenBuktiIzin}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 hover:text-white text-xs font-semibold border border-purple-400/30 transition-colors cursor-pointer"
                title="Kelola Bukti Izin, Cuti, Lupa Absen & SPTJM (11 Pegawai)"
              >
                <FileCheck className="w-3.5 h-3.5 text-purple-300" />
                <span className="hidden md:inline">Bukti Izin (11)</span>
              </button>
            )}

            {onOpenLegend && (
              <button
                onClick={onOpenLegend}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 hover:text-white text-xs font-semibold border border-emerald-400/30 transition-colors cursor-pointer"
                title="Pedoman 41 Singkatan Tabel Kedinasan (HK, Y, T, PC, TAD, TAP, DLLK, dsb)"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden md:inline">Singkatan (41)</span>
              </button>
            )}

            {onOpenHolidays && (
              <button
                onClick={onOpenHolidays}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 hover:text-white text-xs font-semibold border border-rose-400/30 transition-colors cursor-pointer"
                title="Atur Kalender Hari Libur Nasional & Institusional"
              >
                <CalendarDays className="w-3.5 h-3.5 text-rose-300" />
                <span className="hidden md:inline">Hari Libur ({config.holidays?.length || 0})</span>
              </button>
            )}

            {onOpenKopSettings && (
              <button
                onClick={onOpenKopSettings}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-200 hover:text-white text-xs font-semibold border border-emerald-400/30 transition-colors cursor-pointer"
                title="Edit Logo KOP (Jatim/Kemdikbud/Kemenag/Korpri/Kustom) & Data Pengesahan"
              >
                <ImageIcon className="w-3.5 h-3.5 text-emerald-300" />
                <span className="hidden sm:inline">Edit Logo KOP</span>
              </button>
            )}

            <button
              onClick={onOpenConfig}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer"
              title="Pengaturan KOP Surat, Jam Datang & Pulang, & Aturan Disiplin"
            >
              <Settings className="w-3.5 h-3.5 text-emerald-300" />
              <span className="hidden sm:inline">Pengaturan</span>
            </button>

            {employeeCount > 0 ? (
              <button
                onClick={onClearAllData}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 hover:text-white text-xs font-medium border border-rose-400/30 transition-colors cursor-pointer"
                title="Hapus / Kosongkan semua data dummy"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">Kosongkan Data</span>
              </button>
            ) : (
              <button
                onClick={onLoadSampleData}
                className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-200 hover:text-white text-xs font-medium border border-sky-400/30 transition-colors cursor-pointer"
                title="Muat Data Contoh E-Presensi SMAN 9 Surabaya"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Contoh Data</span>
              </button>
            )}

            <button
              onClick={onOpenBackup}
              className="inline-flex items-center gap-1 px-2 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/15 transition-colors cursor-pointer"
              title="Backup & Restore JSON"
            >
              <Database className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Sub Bar: Period Filter & Reporting Actions */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-2.5 flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Month & Year Filter */}
        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 bg-slate-100 px-2.5 py-1.5 rounded-xl border border-slate-300">
            <Calendar className="w-4 h-4 text-emerald-700" />
            <span>Bulan:</span>
          </div>

          <select
            value={selectedMonth}
            onChange={(e) => onMonthChange(Number(e.target.value))}
            className="text-xs font-bold bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-800 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          >
            {months.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => onYearChange(Number(e.target.value))}
            className="text-xs font-bold bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 text-slate-800 shadow-2xs focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>

          {onOpenAdminSchedule ? (
            <button
              onClick={onOpenAdminSchedule}
              className="text-[11px] text-emerald-950 hidden md:inline-flex items-center gap-1.5 ml-1 bg-emerald-100 hover:bg-emerald-200 font-bold px-3 py-1.5 rounded-xl border border-emerald-400 shadow-2xs transition-colors cursor-pointer"
              title="Klik untuk membuka Panel Atur Jam Masuk & Jam Pulang (Admin)"
            >
              <Clock className="w-3.5 h-3.5 text-emerald-700" />
              <span>Jadwal: {config.defaultJamMasuk} - {config.defaultJamPulang} {config.zonaWaktu} (24 Jam)</span>
              <span className="text-[9px] bg-emerald-700 text-white font-bold px-1.5 py-0.5 rounded uppercase">Atur</span>
            </button>
          ) : (
            <span className="text-[11px] text-emerald-900 hidden lg:inline ml-1 bg-emerald-50 font-bold px-2.5 py-1 rounded-full border border-emerald-300">
              Jadwal Resmi: {config.defaultJamMasuk} - {config.defaultJamPulang} {config.zonaWaktu}
            </span>
          )}
        </div>

        {/* Export & Reporting Actions */}
        <div className="flex items-center gap-2 w-full md:w-auto justify-end flex-wrap">
          {onOpenKsAnalysis && employeeCount > 0 && (
            <button
              onClick={onOpenKsAnalysis}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer whitespace-nowrap shrink-0"
              title="Buka Analisis Bulanan Kepala Sekolah (KS), Acuan Nilai SKP & Peringkat Pegawai"
            >
              <FileBarChart2 className="w-3.5 h-3.5 text-indigo-100" />
              <span>Analisis KS &amp; SKP</span>
            </button>
          )}

          {onOpenIndividualReport && employeeCount > 0 && (
            <button
              onClick={onOpenIndividualReport}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-amber-950 text-xs font-extrabold shadow-xs transition-colors cursor-pointer"
              title="Cetak Lembar Presensi & Predikat Per Individu Lengkap"
            >
              <Award className="w-3.5 h-3.5 text-amber-950" />
              <span>Presensi Individu & Predikat</span>
            </button>
          )}

          {onOpenShare && (
            <button
              onClick={onOpenShare}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-900 border border-teal-300 text-xs font-bold transition-colors cursor-pointer"
              title="Buka Link Web Telusur, QR Code, dan Panduan Pasang di HP Android, iPhone & Laptop"
            >
              <Smartphone className="w-3.5 h-3.5 text-teal-700" />
              <span>Link HP / Web</span>
            </button>
          )}

          {onOpenExportModal && (
            <button
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer border border-slate-700"
              title="Buka Pilihan Format Ekspor Lengkap (Excel BKD, Matriks Presensi, Master Pegawai, Bukti Izin, CSV)"
            >
              <Download className="w-3.5 h-3.5 text-emerald-300" />
              <span>Format Ekspor...</span>
            </button>
          )}

          <button
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            title="Download file Excel (.xlsx) dengan struktur persis format kedinasan"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-200" />
            <span>Export Excel (.xlsx)</span>
          </button>

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            title="Download CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>CSV</span>
          </button>

          <button
            onClick={onOpenPrint}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            title="Cetak Laporan Rekap Kolektif Resmi & Simpan PDF"
          >
            <Printer className="w-3.5 h-3.5 text-slate-300" />
            <span>Rekap Kolektif (PDF)</span>
          </button>
        </div>
      </div>
    </header>
  );
};
