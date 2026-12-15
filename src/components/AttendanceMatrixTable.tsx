import React, { useState, useRef, useEffect } from 'react';
import { 
  Search, 
  Filter, 
  ChevronRight, 
  Edit3, 
  Info, 
  CalendarDays, 
  ChevronLeft, 
  Sliders, 
  Award, 
  ArrowLeft, 
  ArrowRight, 
  Maximize2, 
  FileText, 
  BookOpen,
  FileCheck,
  Paperclip,
  Download,
  FileSpreadsheet,
  Sparkles
} from 'lucide-react';
import { 
  Employee, 
  DailyAttendance, 
  AttendanceConfig, 
  EmployeeMonthlySummary 
} from '../types/attendance';
import { 
  calculateEmployeeSummary, 
  formatAttendanceCellText, 
  getStatusBadgeStyle, 
  formatRupiah,
  findHolidayForDate,
  isDateNonWorkingDay,
  getMonthlyWorkingDaysCount
} from '../utils/attendanceCalculations';
import { AttendanceLegendSection } from './AttendanceLegendSection';

interface AttendanceMatrixTableProps {
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
  onCellClick: (employee: Employee, dateStr: string, currentRecord?: DailyAttendance) => void;
  onEditEmployee: (employee: Employee) => void;
  onOpenIndividualReport?: (employeeId: string) => void;
  onOpenImportExcel?: () => void;
  onOpenAddEmployee?: () => void;
  onDownloadTemplate?: () => void;
  onLoadSampleData?: () => void;
  onOpenLegend?: () => void;
  onOpenBuktiIzin?: () => void;
  onOpenExportModal?: () => void;
  onOpenConfigHolidays?: () => void;
  onOpenDateSchedule?: (dateStr: string) => void;
  onSanitizeAllHolidays?: () => void;
}

export const AttendanceMatrixTable: React.FC<AttendanceMatrixTableProps> = ({
  employees,
  attendanceMap,
  config,
  selectedMonth,
  selectedYear,
  onCellClick,
  onEditEmployee,
  onOpenIndividualReport,
  onOpenImportExcel,
  onOpenAddEmployee,
  onDownloadTemplate,
  onLoadSampleData,
  onOpenLegend,
  onOpenBuktiIzin,
  onOpenExportModal,
  onOpenConfigHolidays,
  onOpenDateSchedule,
  onSanitizeAllHolidays,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [viewMode, setViewMode] = useState<'condensed' | 'detailed'>('condensed');

  // Slider State & Ref
  const tableContainerRef = useRef<HTMLDivElement>(null);
  const [scrollPercent, setScrollPercent] = useState<number>(0);
  const [canScroll, setCanScroll] = useState<boolean>(true);

  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();
  const shortYear = String(selectedYear).slice(-2);
  const monthlyWorkingDays = getMonthlyWorkingDaysCount(selectedYear, selectedMonth, config.holidays);
  const currentMonthHolidays = (config.holidays || []).filter(h => {
    const [y, m] = h.date.split('-').map(Number);
    return y === selectedYear && m === selectedMonth;
  });

  // Sync scroll percentage when user scrolls inside the table
  const handleTableScroll = () => {
    if (!tableContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = tableContainerRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      const pct = Math.min(100, Math.max(0, Math.round((scrollLeft / maxScroll) * 100)));
      setScrollPercent(pct);
      setCanScroll(true);
    } else {
      setCanScroll(false);
    }
  };

  // Check scroll width on resize or data changes
  useEffect(() => {
    handleTableScroll();
  }, [employees, selectedMonth, selectedYear, viewMode]);

  // Handle slider drag
  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newPercent = Number(e.target.value);
    setScrollPercent(newPercent);
    if (!tableContainerRef.current) return;
    const { scrollWidth, clientWidth } = tableContainerRef.current;
    const maxScroll = scrollWidth - clientWidth;
    if (maxScroll > 0) {
      tableContainerRef.current.scrollLeft = (newPercent / 100) * maxScroll;
    }
  };

  // Scroll Actions
  const scrollToStart = () => {
    if (!tableContainerRef.current) return;
    tableContainerRef.current.scrollTo({ left: 0, behavior: 'smooth' });
  };

  const scrollToEnd = () => {
    if (!tableContainerRef.current) return;
    tableContainerRef.current.scrollTo({ left: tableContainerRef.current.scrollWidth, behavior: 'smooth' });
  };

  const scrollLeftBy = (px: number = 320) => {
    if (!tableContainerRef.current) return;
    tableContainerRef.current.scrollBy({ left: -px, behavior: 'smooth' });
  };

  const scrollRightBy = (px: number = 320) => {
    if (!tableContainerRef.current) return;
    tableContainerRef.current.scrollBy({ left: px, behavior: 'smooth' });
  };

  const scrollToDateMiddle = () => {
    if (!tableContainerRef.current) return;
    const { scrollWidth, clientWidth } = tableContainerRef.current;
    tableContainerRef.current.scrollTo({ left: (scrollWidth - clientWidth) * 0.45, behavior: 'smooth' });
  };

  // If employees list is completely empty
  if (employees.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-10 text-center">
        <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center mx-auto mb-4 border border-emerald-200 shadow-inner">
          <CalendarDays className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-slate-900 mb-1">
          Database Presensi Siap Digunakan
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto mb-6">
          Belum ada data pegawai yang dimuat. Anda dapat mengimpor file Excel yang sudah ada, mengunduh format template siap isi, atau menambahkan pegawai secara manual.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {onOpenImportExcel && (
            <button
              onClick={onOpenImportExcel}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <span>📥 Impor File Excel (.xlsx / .csv)</span>
            </button>
          )}

          {onDownloadTemplate && (
            <button
              onClick={onDownloadTemplate}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>📄 Unduh Template Format Excel</span>
            </button>
          )}

          {onOpenAddEmployee && (
            <button
              onClick={onOpenAddEmployee}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
            >
              <span>➕ Tambah Pegawai Manual</span>
            </button>
          )}
        </div>

        {onLoadSampleData && (
          <div className="mt-6 pt-4 border-t border-slate-100">
            <button
              onClick={onLoadSampleData}
              className="text-xs text-slate-400 hover:text-emerald-700 underline transition-colors cursor-pointer"
            >
              Atau klik di sini untuk memuat data contoh (SMAN 9 Surabaya)
            </button>
          </div>
        )}
      </div>
    );
  }

  // Filter employees
  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = 
      emp.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.nip.toLowerCase().includes(searchQuery.toLowerCase()) ||
      emp.jabatan.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = 
      selectedStatusFilter === 'ALL' || emp.status === selectedStatusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <>
      <div className="bg-white rounded-2xl border border-slate-300 shadow-sm overflow-hidden flex flex-col">
      {/* Table Action & Filter Toolbar */}
      <div className="p-3.5 border-b border-slate-200 bg-slate-50/90 flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 w-full md:w-auto flex-1 max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari NIP, Nama Lengkap, atau Jabatan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-1.5">
            <Filter className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={selectedStatusFilter}
              onChange={(e) => setSelectedStatusFilter(e.target.value)}
              className="text-xs bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            >
              <option value="ALL">Semua Status Pegawai</option>
              <option value="PNS">PNS (Pegawai Negeri Sipil)</option>
              <option value="PPPK">PPPK (Penuh Waktu)</option>
              <option value="PPPK PW">PPPK PW (Paruh Waktu)</option>
              <option value="GTT">GTT (Guru Tidak Tetap)</option>
              <option value="PTT">PTT (Pegawai Tidak Tetap)</option>
              <option value="Honorer">Honorer</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto justify-end flex-wrap">
          <div className="flex items-center bg-slate-200/90 p-0.5 rounded-xl text-xs font-medium">
            <button
              onClick={() => setViewMode('condensed')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'condensed'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Format E-Presensi BKD
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`px-3 py-1 rounded-lg transition-all cursor-pointer ${
                viewMode === 'detailed'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Badge Warna Warni
            </button>
          </div>

          <span className="text-xs text-slate-500 font-medium">
            <strong className="text-slate-900">{filteredEmployees.length}</strong> dari {employees.length} Pegawai
          </span>

          {onDownloadTemplate && (
            <button
              onClick={onDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 border border-teal-300 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
              title="Unduh Berkas Template Impor Resmi (.xlsx Multi-Sheet dengan Contoh 11 Pegawai & Kamus 41 Singkatan)"
            >
              <Download className="w-3.5 h-3.5 text-teal-700" />
              <span>Unduh Template</span>
            </button>
          )}

          {onOpenExportModal && (
            <button
              onClick={onOpenExportModal}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 hover:bg-emerald-800 text-white border border-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
              title="Pilih Format Ekspor (Excel Lengkap BKD, Matriks Presensi, Master Pegawai, Bukti Izin, CSV)"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-300" />
              <span>Pilihan Ekspor</span>
            </button>
          )}

          {onOpenBuktiIzin && (
            <button
              onClick={onOpenBuktiIzin}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-900 border border-purple-300 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
              title="Kelola & Verifikasi Bukti Izin, Cuti, Lupa Absen & Force Majeur"
            >
              <FileCheck className="w-3.5 h-3.5 text-purple-700" />
              <span>Bukti Izin & Dispensasi</span>
            </button>
          )}

          {onOpenConfigHolidays && (
            <button
              onClick={onOpenConfigHolidays}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-900 border border-rose-300 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
              title="Atur Kalender Hari Libur Nasional & Institusional"
            >
              <CalendarDays className="w-3.5 h-3.5 text-rose-700" />
              <span>Hari Libur ({currentMonthHolidays.length})</span>
            </button>
          )}

          {onOpenLegend && (
            <button
              onClick={onOpenLegend}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs font-bold transition-colors cursor-pointer shadow-2xs"
              title="Buka Pedoman & Keterangan 41 Singkatan Tabel E-Presensi"
            >
              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
              <span>Singkatan Tabel (41)</span>
            </button>
          )}
        </div>
      </div>

      {/* SLIDER BAR KONTROL GESER KIRI - KANAN (Horizontal Scroll Slider) */}
      <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white px-4 py-2 border-b border-emerald-900 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-inner">
        <div className="flex items-center gap-2 shrink-0">
          <Sliders className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-bold text-emerald-200">
            Fasilitas Slider Geser Kolom:
          </span>
          <span className="text-[11px] font-mono font-bold bg-emerald-900/80 px-2 py-0.5 rounded border border-emerald-700 text-emerald-300">
            {scrollPercent}%
          </span>
        </div>

        {/* Center: Range Slider Controller */}
        <div className="flex-1 w-full sm:max-w-md flex items-center gap-3">
          <span className="text-[10px] text-emerald-300/70 font-semibold hidden md:inline">
            Pegawai
          </span>
          <input
            type="range"
            min="0"
            max="100"
            value={scrollPercent}
            onChange={handleSliderChange}
            className="w-full h-2 bg-emerald-900 rounded-lg appearance-none cursor-pointer accent-emerald-400 hover:accent-emerald-300 transition-all"
            title="Tarik slider untuk menggeser tabel presensi secara leluasa ke kiri atau ke kanan"
          />
          <span className="text-[10px] text-emerald-300/70 font-semibold hidden md:inline">
            Potongan TPP
          </span>
        </div>

        {/* Right: Quick Pan & Jump Buttons */}
        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
          <button
            onClick={scrollToStart}
            className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer border border-white/15"
            title="Geser langsung ke awal kolom (No, NIP, Nama Pegawai)"
          >
            ⏮ Awal Pegawai
          </button>

          <button
            onClick={() => scrollLeftBy(280)}
            className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs transition-colors cursor-pointer border border-white/15"
            title="Geser ke kiri 280px"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={scrollToDateMiddle}
            className="px-2 py-1 rounded-md bg-emerald-700 hover:bg-emerald-600 text-white text-[11px] font-bold transition-colors cursor-pointer shadow-xs border border-emerald-500"
            title="Geser langsung ke tengah bulan (Tanggal 15)"
          >
            📅 Tanggal Harian
          </button>

          <button
            onClick={() => scrollRightBy(280)}
            className="p-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-xs transition-colors cursor-pointer border border-white/15"
            title="Geser ke kanan 280px"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <button
            onClick={scrollToEnd}
            className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold transition-colors cursor-pointer border border-white/15"
            title="Geser langsung ke ujung kanan (Rekapitulasi, Disiplin, & Potongan TPP)"
          >
            Rekap Potongan ⏭
          </button>
        </div>
      </div>

      {/* Working Calendar Summary & Legend Bar */}
      <div className="px-4 py-2.5 bg-emerald-50/70 border-b border-emerald-100 flex flex-wrap items-center justify-between gap-3 text-[11px] text-slate-700">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-bold text-emerald-950 flex items-center gap-1">
            <CalendarDays className="w-3.5 h-3.5 text-emerald-700" />
            Kalender Kerja:
          </span>
          <span className="bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-md font-bold border border-emerald-300 shadow-2xs">
            HK Efektif: {monthlyWorkingDays} Hari
          </span>
          <span className="bg-rose-100 text-rose-900 px-2 py-0.5 rounded-md font-bold border border-rose-300 shadow-2xs">
            Libur: {currentMonthHolidays.length} Hari
          </span>

          {currentMonthHolidays.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap">
              {currentMonthHolidays.map((h) => (
                <button
                  key={h.id}
                  type="button"
                  onClick={onOpenConfigHolidays}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold border cursor-pointer hover:opacity-80 transition-opacity ${
                    h.type === 'NASIONAL'
                      ? 'bg-rose-50 text-rose-800 border-rose-300'
                      : 'bg-indigo-50 text-indigo-800 border-indigo-300'
                  }`}
                  title={`Klik untuk kelola: ${h.date}: ${h.name}${h.description ? ` (${h.description})` : ''}`}
                >
                  {h.type === 'NASIONAL' ? '🔴' : '🏛️'} Tgl {parseInt(h.date.slice(-2), 10)}: {h.name}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2.5 text-[10px] text-slate-600 flex-wrap">
          {onSanitizeAllHolidays && (
            <button
              type="button"
              onClick={onSanitizeAllHolidays}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-xs transition-colors cursor-pointer mr-1"
              title="Hapus jam kerja dan sesuaikan semua tanggal libur resmi menjadi status LIBUR untuk semua pegawai"
            >
              <Sparkles className="w-3.5 h-3.5 text-rose-200" />
              <span>Sesuaikan Hari Libur (Hapus Jam Kerja)</span>
            </button>
          )}
          <span className="flex items-center gap-1 font-semibold text-rose-900">
            <span className="w-2.5 h-2.5 rounded-xs bg-rose-200 border border-rose-400 inline-block"></span>
            <span>Libur Nasional</span>
          </span>
          <span className="flex items-center gap-1 font-semibold text-indigo-900">
            <span className="w-2.5 h-2.5 rounded-xs bg-indigo-200 border border-indigo-400 inline-block"></span>
            <span>Libur Institusional</span>
          </span>
          <span className="flex items-center gap-1 text-slate-500 font-semibold">
            <span className="w-2.5 h-2.5 rounded-xs bg-slate-200 border border-slate-300 inline-block"></span>
            <span>Akhir Pekan</span>
          </span>
        </div>
      </div>

      {/* Main Matrix Table with Smooth Slider Scrolling & Sticky Columns */}
      <div 
        ref={tableContainerRef}
        onScroll={handleTableScroll}
        className="overflow-x-auto max-h-[72vh] relative scroll-smooth focus:outline-hidden"
      >
        <table className="w-full text-left text-xs border-collapse">
          {/* Table Header */}
          <thead className="bg-slate-100 sticky top-0 z-20 text-[11px] font-bold text-slate-800 tracking-wider shadow-xs uppercase">
            <tr className="border-b border-slate-300">
              {/* Sticky Columns Left */}
              <th className="py-2.5 px-2 text-center bg-slate-100 border-r border-slate-300 w-12 sticky left-0 z-30 shadow-2xs">
                No
              </th>
              <th className="py-2.5 px-3 bg-slate-100 border-r border-slate-300 min-w-[170px] sticky left-12 z-30 shadow-2xs">
                NIP Pegawai
              </th>
              <th className="py-2.5 px-3 bg-slate-100 border-r border-slate-300 min-w-[220px] sticky left-[218px] z-30 shadow-md">
                Nama Lengkap & Predikat
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 min-w-[85px] text-center bg-slate-100">
                Status
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 min-w-[260px] bg-slate-100">
                Unit Kerja BKD
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 min-w-[190px] bg-slate-100 font-mono">
                Pola Jam Kerja
              </th>

              {/* Dynamic Date Columns (1 s.d 30/31) */}
              {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const { isNonWorkingDay, isWeekend, isHoliday, holiday } = isDateNonWorkingDay(dateStr, config.holidays);
                const dateObj = new Date(selectedYear, selectedMonth - 1, day);
                const dayName = dateObj.toLocaleDateString('id-ID', { weekday: 'short' });

                let headerBgClass = 'bg-slate-100 text-slate-900';
                let holidayBadge = null;

                if (isHoliday && holiday) {
                  if (holiday.type === 'NASIONAL') {
                    headerBgClass = 'bg-rose-100 text-rose-950 border-r border-rose-300 font-black';
                    holidayBadge = (
                      <div className="mt-0.5">
                        <span 
                          className="inline-block text-[8px] font-extrabold px-1.5 py-0.2 rounded bg-rose-600 text-white truncate max-w-[125px] shadow-2xs"
                          title={`[Hari Libur Nasional]\n${holiday.name}${holiday.description ? `\n${holiday.description}` : ''}`}
                        >
                          🔴 Libur Nas
                        </span>
                      </div>
                    );
                  } else {
                    headerBgClass = 'bg-indigo-100 text-indigo-950 border-r border-indigo-300 font-black';
                    holidayBadge = (
                      <div className="mt-0.5">
                        <span 
                          className="inline-block text-[8px] font-extrabold px-1.5 py-0.2 rounded bg-indigo-600 text-white truncate max-w-[125px] shadow-2xs"
                          title={`[Hari Libur Institusional]\n${holiday.name}${holiday.description ? `\n${holiday.description}` : ''}`}
                        >
                          🏛️ Libur Inst
                        </span>
                      </div>
                    );
                  }
                } else if (isWeekend) {
                  headerBgClass = 'bg-slate-200/90 text-slate-600';
                }

                return (
                  <th
                    key={`header-day-${day}`}
                    onClick={() => onOpenDateSchedule && onOpenDateSchedule(dateStr)}
                    className={`py-2 px-1.5 border-r border-slate-300 text-center whitespace-nowrap min-w-[135px] cursor-pointer hover:ring-2 hover:ring-emerald-500 hover:z-20 transition-all group select-none ${headerBgClass}`}
                    title={`Klik untuk mengatur jam kerja, menghapus jam kerja, atau menetapkan libur tanggal ${day}/${selectedMonth}/${selectedYear} untuk semua pegawai`}
                  >
                    <div className="flex items-center justify-center gap-1">
                      <span>{day}/{selectedMonth}/{shortYear}</span>
                      <span className="opacity-0 group-hover:opacity-100 text-[8px] bg-slate-800 text-white px-1 py-0.2 rounded font-normal transition-opacity">
                        ⚙️ Atur Jam
                      </span>
                    </div>
                    <div className="text-[9px] font-medium opacity-80">{dayName}</div>
                    {holidayBadge}
                  </th>
                );
              })}

              {/* Summary Columns */}
              <th className="py-2.5 px-3 border-r border-slate-300 bg-amber-50 text-amber-950 min-w-[140px] text-center font-extrabold">
                Predikat Disiplin
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-emerald-50 text-emerald-950 min-w-[140px] text-right font-bold">
                Total Di Kantor [Jam]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-amber-50 text-amber-950 min-w-[140px] text-right font-bold">
                Total Terlambat [Menit]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-slate-50 text-slate-900 min-w-[130px] text-right">
                Toleransi Ganti [Menit]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-amber-50 text-amber-950 min-w-[170px] text-right font-bold">
                Total Terlambat Netto
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-slate-50 text-slate-900 min-w-[140px] text-right">
                Potongan/Menit [Rp]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-rose-50 text-rose-950 min-w-[180px] text-right font-bold">
                Nominal Denda Terlambat [Rp]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-slate-50 text-slate-900 min-w-[90px] text-center">
                Total TAD
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-slate-50 text-slate-900 min-w-[90px] text-center">
                Total TAP
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-slate-50 text-slate-900 min-w-[90px] text-center">
                Total Alpha
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-rose-50 text-rose-950 min-w-[130px] text-right">
                Potongan TAD [0.7%]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-rose-50 text-rose-950 min-w-[130px] text-right">
                Potongan TAP [0.7%]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-rose-50 text-rose-950 min-w-[130px] text-right">
                Potongan Alpha [2%]
              </th>
              <th className="py-2.5 px-3 border-r border-slate-300 bg-slate-50 text-slate-900 min-w-[120px] text-right">
                Potongan Senam
              </th>
              <th className="py-2.5 px-3 border-slate-300 bg-red-100 text-red-950 min-w-[150px] text-right font-black">
                Total Sanksi Potongan
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-200 font-sans">
            {filteredEmployees.map((emp, index) => {
              const summary: EmployeeMonthlySummary = calculateEmployeeSummary(
                emp,
                attendanceMap[emp.id],
                config,
                selectedYear,
                selectedMonth
              );

              return (
                <tr 
                  key={emp.id} 
                  className={`hover:bg-emerald-50/50 transition-colors group ${
                    index % 2 === 0 ? 'bg-white' : 'bg-slate-50/40'
                  }`}
                >
                  {/* Sticky Column: No */}
                  <td className="py-2 px-2 text-center text-slate-500 font-mono border-r border-slate-200 sticky left-0 z-10 bg-inherit shadow-2xs">
                    {index + 1}
                  </td>

                  {/* Sticky Column: NIP */}
                  <td className="py-2 px-3 font-mono font-medium text-slate-800 border-r border-slate-200 whitespace-nowrap sticky left-12 z-10 bg-inherit shadow-2xs">
                    <div className="flex items-center justify-between gap-1">
                      <span>{emp.nip}</span>
                      <button
                        onClick={() => onEditEmployee(emp)}
                        className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-emerald-700 transition-opacity p-0.5 cursor-pointer"
                        title="Edit Profil Pegawai"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>

                  {/* Sticky Column: Nama & Kartu Presensi */}
                  <td className="py-2 px-3 font-semibold text-slate-900 border-r border-slate-200 whitespace-nowrap sticky left-[218px] z-10 bg-inherit shadow-md">
                    <div className="flex items-center justify-between gap-2">
                      <span 
                        onClick={() => onOpenIndividualReport?.(emp.id)}
                        className="truncate max-w-[155px] cursor-pointer hover:text-emerald-700 hover:underline"
                        title="Klik untuk membuka Kartu Presensi & Predikat Individu"
                      >
                        {emp.nama}
                      </span>
                      <button
                        onClick={() => onOpenIndividualReport?.(emp.id)}
                        className="px-2 py-0.5 rounded-md text-[9px] font-extrabold bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 transition-all cursor-pointer shrink-0 shadow-2xs flex items-center gap-1"
                        title="Buka Kartu Presensi & Predikat Individu"
                      >
                        <Award className="w-3 h-3 text-amber-600" />
                        <span>{summary.predikatInfo.label}</span>
                      </button>
                    </div>
                    <div className="text-[10px] text-slate-500 font-normal truncate max-w-[210px] flex items-center justify-between">
                      <span>{emp.jabatan}</span>
                      <span className="text-slate-400 font-mono">Gol. {emp.golongan}</span>
                    </div>
                  </td>

                  {/* Status ASN/PPPK/Non-ASN */}
                  <td className="py-2 px-3 border-r border-slate-200 text-center whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold tracking-wider ${
                      emp.status === 'PNS' 
                        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                        : emp.status === 'PPPK'
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : emp.status === 'PPPK PW'
                        ? 'bg-cyan-100 text-cyan-900 border border-cyan-400 font-extrabold shadow-2xs'
                        : 'bg-amber-100 text-amber-800 border border-amber-300'
                    }`}>
                      {emp.status}
                    </span>
                  </td>

                  {/* Unit Kerja */}
                  <td className="py-2 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap text-[11px] truncate max-w-[260px]" title={emp.unitKerja}>
                    {emp.unitKerja}
                  </td>

                  {/* Jam Kerja */}
                  <td className="py-2 px-3 border-r border-slate-200 text-slate-700 whitespace-nowrap text-[11px] font-mono">
                    {emp.jamKerja}
                  </td>

                  {/* Daily Attendance Columns */}
                  {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                    const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    const record = attendanceMap[emp.id]?.[dateStr];
                    const { isNonWorkingDay, isWeekend, isHoliday, holiday } = isDateNonWorkingDay(dateStr, config.holidays);

                    const formattedText = formatAttendanceCellText(record, holiday);
                    const badge = getStatusBadgeStyle(record?.status, holiday);

                    let cellBgClass = '';
                    if (isHoliday) {
                      cellBgClass = holiday?.type === 'NASIONAL' 
                        ? 'bg-rose-50/60 hover:bg-rose-100/70' 
                        : 'bg-indigo-50/60 hover:bg-indigo-100/70';
                    } else if (isWeekend) {
                      cellBgClass = 'bg-slate-100/80 text-slate-400';
                    }

                    return (
                      <td
                        key={`cell-${emp.id}-${day}`}
                        onClick={() => onCellClick(emp, dateStr, record)}
                        className={`py-1.5 px-2 border-r border-slate-200 text-center cursor-pointer transition-all hover:ring-2 hover:ring-emerald-500 hover:z-5 relative select-none ${cellBgClass}`}
                        title={`Klik untuk edit kehadiran:\n${emp.nama} (${dateStr})\n${isHoliday ? `[${holiday?.type === 'NASIONAL' ? 'HARI LIBUR NASIONAL' : 'HARI LIBUR INSTITUSIONAL'}]\n${holiday?.name}\n(Otomatis Hari Non-Kerja - Tanpa Potongan TPP)\n` : ''}Status: ${record?.status || (isHoliday ? 'LIBUR' : 'Belum Ada')}${record?.hasBukti ? `\n[BUKTI RESMI TERLAMPIR]\nJenis: ${record.jenisIjin || ''}\nNomor: ${record.nomorSuratBukti || record.nomorSuratTugas || '-'}` : ''}\n${record?.keterangan || ''}`}
                      >
                        {viewMode === 'condensed' ? (
                          // Tampilan persis dokumen E-Presensi asli
                          <div className={`text-[11px] font-mono whitespace-nowrap truncate max-w-[135px] px-1 py-0.5 rounded text-left flex items-center justify-between gap-1 ${
                            isHoliday
                              ? holiday?.type === 'NASIONAL'
                                ? 'text-rose-900 font-bold bg-rose-100/90 border border-rose-300'
                                : 'text-indigo-900 font-bold bg-indigo-100/90 border border-indigo-300'
                              : isWeekend
                              ? 'text-slate-400 text-center font-bold justify-center'
                              : record?.status === 'HADIR'
                              ? 'text-slate-800 hover:bg-emerald-100/50'
                              : record?.status === 'DL_SETENGAH' || record?.status === 'DL_PENUH'
                              ? 'text-sky-800 font-semibold bg-sky-50 px-1 border border-sky-200'
                              : record?.status === 'TERLAMBAT'
                              ? 'text-amber-800 font-bold bg-amber-50 px-1 border border-amber-200'
                              : record?.status === 'CUTI_SAKIT' || record?.status === 'CUTI_TAHUNAN'
                              ? 'text-purple-800 font-medium bg-purple-50 px-1 border border-purple-200'
                              : record?.status === 'ALPHA' || record?.status === 'TAD' || record?.status === 'TAP'
                              ? 'text-rose-800 font-bold bg-rose-50 px-1 border border-rose-200'
                              : 'text-slate-600'
                          }`}>
                            <span className="truncate">{formattedText}</span>
                            {record?.hasBukti && (
                              <span className="shrink-0 text-[8px] font-sans font-bold px-1 py-0.2 rounded bg-amber-200 text-amber-900 border border-amber-400" title={`Bukti Izin: ${record.jenisIjin || ''}`}>
                                📎 Bukti
                              </span>
                            )}
                          </div>
                        ) : (
                          // Visual badge mode
                          <div className={`text-[10px] px-1.5 py-0.5 rounded-sm border truncate font-medium flex items-center justify-between gap-1 ${badge.bg} ${badge.border}`}>
                            <span className="truncate">
                              {isHoliday && (!record || record.status === 'LIBUR') ? (
                                <span className="font-bold">{badge.label}</span>
                              ) : record?.status === 'HADIR' ? (
                                <span>✓ {record.jamDatang || config.defaultJamMasuk}</span>
                              ) : record?.status === 'LIBUR' ? (
                                <span className="text-slate-400">Libur</span>
                              ) : (
                                <span>{badge.label}</span>
                              )}
                            </span>
                            {record?.hasBukti && (
                              <span className="shrink-0 text-[8px] font-bold px-1 rounded bg-amber-300 text-amber-950" title="Ada Dokumen Bukti">
                                📎
                              </span>
                            )}
                          </div>
                        )}
                      </td>
                    );
                  })}

                  {/* Summary Metric Cells */}
                  <td className="py-2 px-2 border-r border-slate-200 text-center whitespace-nowrap bg-amber-50/30">
                    <button
                      onClick={() => onOpenIndividualReport?.(emp.id)}
                      className="px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold border border-amber-300 bg-white hover:bg-amber-100 text-amber-900 transition-colors cursor-pointer shadow-2xs"
                      title="Klik untuk membuka Lembar Presensi Individu & Predikat Disiplin"
                    >
                      {summary.predikatInfo.label}
                    </button>
                  </td>

                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono font-medium text-emerald-900 bg-emerald-50/40">
                    {summary.totalDiKantorJam}
                  </td>

                  <td className={`py-2 px-3 border-r border-slate-200 text-right font-mono font-medium ${
                    summary.totalTerlambatMenit > 0 ? 'text-amber-700 font-bold bg-amber-50/50' : 'text-slate-600'
                  }`}>
                    {summary.totalTerlambatMenit}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-500">
                    {summary.toleransiGantiMenit}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-700 font-semibold">
                    {summary.totalTerlambatNettoMenit}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-600">
                    {formatRupiah(summary.potonganPerMenitRp)}
                  </td>
                  <td className={`py-2 px-3 border-r border-slate-200 text-right font-mono ${
                    summary.potonganKeterlambatanRp > 0 ? 'text-rose-700 font-bold bg-rose-50/40' : 'text-slate-500'
                  }`}>
                    {formatRupiah(summary.potonganKeterlambatanRp)}
                  </td>
                  <td className={`py-2 px-3 border-r border-slate-200 text-center font-mono ${
                    summary.totalTAD > 0 ? 'text-rose-700 font-bold bg-rose-50/60' : 'text-slate-500'
                  }`}>
                    {summary.totalTAD}
                  </td>
                  <td className={`py-2 px-3 border-r border-slate-200 text-center font-mono ${
                    summary.totalTAP > 0 ? 'text-rose-700 font-bold bg-rose-50/60' : 'text-slate-500'
                  }`}>
                    {summary.totalTAP}
                  </td>
                  <td className={`py-2 px-3 border-r border-slate-200 text-center font-mono ${
                    summary.totalAlpha > 0 ? 'text-red-700 font-bold bg-red-100/60' : 'text-slate-500'
                  }`}>
                    {summary.totalAlpha}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-700">
                    {summary.potonganTADPersen > 0 ? `${summary.potonganTADPersen.toFixed(2)}%` : '0,00'}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-700">
                    {summary.potonganTAPPersen > 0 ? `${summary.potonganTAPPersen.toFixed(2)}%` : '0,00'}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-700">
                    {summary.potonganAlphaPersen > 0 ? `${summary.potonganAlphaPersen.toFixed(2)}%` : '0,00'}
                  </td>
                  <td className="py-2 px-3 border-r border-slate-200 text-right font-mono text-slate-500">
                    0,00
                  </td>
                  <td className={`py-2 px-3 text-right font-mono font-black ${
                    summary.totalPotonganPersen > 0 ? 'text-rose-700 bg-rose-100/60' : 'text-emerald-700 bg-emerald-50/40'
                  }`}>
                    {summary.totalPotonganPersen > 0 ? `${summary.totalPotonganPersen.toFixed(2)}%` : '0,00'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Table Footer with Navigation & Summary */}
      <div className="p-3.5 bg-slate-100 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-600 gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-semibold text-slate-800">Format Rekapitulasi:</span>
          <span className="text-[11px] bg-white px-2.5 py-0.5 rounded-lg border border-slate-300 font-medium">
            Standar E-Presensi BKD Jawa Timur • Jam Masuk: {config.defaultJamMasuk} {config.zonaWaktu}
          </span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={scrollToStart}
            className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 underline cursor-pointer"
          >
            Kembali ke Awal Kolom Pegawai
          </button>
          <span>•</span>
          {onOpenLegend && (
            <>
              <button
                onClick={onOpenLegend}
                className="text-[11px] font-semibold text-emerald-800 hover:text-emerald-950 underline cursor-pointer flex items-center gap-1"
              >
                <span>📖 Panduan Singkatan Tabel</span>
              </button>
              <span>•</span>
            </>
          )}
          <span className="text-[11px] text-slate-500">
            Terakhir sinkron: {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
          </span>
        </div>
      </div>
    </div>

    {/* Panel Keterangan Singkatan Tabel Presensi */}
    <AttendanceLegendSection onOpenFullModal={onOpenLegend} />
  </>
  );
};
