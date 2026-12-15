import React, { useState } from 'react';
import { 
  X, 
  Printer, 
  Download, 
  ChevronLeft, 
  ChevronRight, 
  Award, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  AlertTriangle, 
  TrendingDown,
  User,
  ShieldCheck,
  Building2,
  FileText,
  Filter
} from 'lucide-react';
import { 
  Employee, 
  DailyAttendance, 
  AttendanceConfig, 
  EmployeeMonthlySummary,
  AttendanceStatusType
} from '../types/attendance';
import { 
  calculateEmployeeSummary, 
  formatTanggalIndonesia, 
  formatJamIndonesia, 
  formatRupiah, 
  getStatusBadgeStyle,
  isDateNonWorkingDay,
  calculateMinutesLate,
  evaluateLatenessStatus
} from '../utils/attendanceCalculations';
import { KopLogoRenderer } from './Logos';
import { printDocumentToPdf, downloadStandaloneHtmlReport } from '../utils/printPdfHelper';

interface IndividualAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  selectedEmployeeId: string;
  onSelectEmployeeId: (id: string) => void;
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
}

export const IndividualAttendanceModal: React.FC<IndividualAttendanceModalProps> = ({
  isOpen,
  onClose,
  employees,
  selectedEmployeeId,
  onSelectEmployeeId,
  attendanceMap,
  config,
  selectedMonth: initialMonth,
  selectedYear: initialYear,
}) => {
  const [currentMonth, setCurrentMonth] = useState<number>(initialMonth);
  const [currentYear, setCurrentYear] = useState<number>(initialYear);
  const [printOrientation, setPrintOrientation] = useState<'portrait' | 'landscape'>('portrait');

  if (!isOpen || employees.length === 0) return null;

  const currentIndex = employees.findIndex((e) => e.id === selectedEmployeeId);
  const employee = currentIndex !== -1 ? employees[currentIndex] : employees[0];

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const monthName = monthNames[currentMonth - 1];

  const summary = calculateEmployeeSummary(
    employee,
    attendanceMap[employee.id],
    config,
    currentYear,
    currentMonth
  );

  const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();

  const handlePrevEmployee = () => {
    if (currentIndex > 0) {
      onSelectEmployeeId(employees[currentIndex - 1].id);
    }
  };

  const handleNextEmployee = () => {
    if (currentIndex < employees.length - 1) {
      onSelectEmployeeId(employees[currentIndex + 1].id);
    }
  };

  const individualTitle = `Presensi_Individu_${employee.nama.replace(/[^a-zA-Z0-9]/g, '_')}_${monthName}_${currentYear}`;

  const handlePrint = () => {
    printDocumentToPdf(
      'printable-individual-sheet',
      `Kartu Presensi Individu - ${employee.nama} (${monthName} ${currentYear})`,
      { orientation: printOrientation, documentType: 'individu' }
    );
  };

  const handleDownloadHtml = () => {
    downloadStandaloneHtmlReport(
      'printable-individual-sheet',
      `${individualTitle}.html`,
      `Lembar Presensi & Predikat Disiplin - ${employee.nama} (${monthName} ${currentYear})`,
      printOrientation
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-5xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[96vh]">
        {/* Navigation & Control Toolbar (hidden on print) */}
        <div className="print:hidden bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white px-5 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center border border-emerald-400/30">
              <Award className="w-5 h-5 text-amber-300" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                Kartu Presensi & Predikat Disiplin Individu
              </h3>
              <p className="text-[11px] text-emerald-200">
                Laporan Perorangan Bulanan Resmi Ber-KOP dan Berpredikat E-Kinerja ASN
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            {/* Month & Year Switcher Inside Modal */}
            <div className="flex items-center gap-1.5 bg-slate-800/90 px-2.5 py-1 rounded-lg border border-slate-700">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
              <select
                value={currentMonth}
                onChange={(e) => setCurrentMonth(Number(e.target.value))}
                className="bg-transparent text-white text-xs font-semibold focus:outline-hidden cursor-pointer"
              >
                {monthNames.map((name, i) => (
                  <option key={i + 1} value={i + 1} className="bg-slate-900 text-white">
                    {name}
                  </option>
                ))}
              </select>

              <select
                value={currentYear}
                onChange={(e) => setCurrentYear(Number(e.target.value))}
                className="bg-transparent text-white text-xs font-semibold focus:outline-hidden cursor-pointer"
              >
                {[2024, 2025, 2026, 2027].map((y) => (
                  <option key={y} value={y} className="bg-slate-900 text-white">
                    {y}
                  </option>
                ))}
              </select>
            </div>

            {/* Employee Switcher */}
            <div className="flex items-center gap-1 bg-slate-800/90 p-0.5 rounded-lg border border-slate-700">
              <button
                onClick={handlePrevEmployee}
                disabled={currentIndex === 0}
                className="p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Pegawai Sebelumnya"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <select
                value={employee.id}
                onChange={(e) => onSelectEmployeeId(e.target.value)}
                className="bg-transparent text-white text-xs px-2 py-1 focus:outline-hidden font-medium max-w-[200px] truncate"
              >
                {employees.map((emp, i) => (
                  <option key={emp.id} value={emp.id} className="bg-slate-900 text-white">
                    {i + 1}. {emp.nama} ({emp.status})
                  </option>
                ))}
              </select>

              <button
                onClick={handleNextEmployee}
                disabled={currentIndex === employees.length - 1}
                className="p-1 text-slate-300 hover:text-white disabled:opacity-30 cursor-pointer"
                title="Pegawai Berikutnya"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            {/* Format Layout Kertas Cetak */}
            <div className="flex items-center bg-slate-800/90 p-0.5 rounded-lg border border-slate-700 text-[11px] font-semibold">
              <button
                type="button"
                onClick={() => setPrintOrientation('portrait')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  printOrientation === 'portrait' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
                title="Cetak A4 format Tegak / Portrait (Standar Kartu Presensi)"
              >
                A4 Portrait
              </button>
              <button
                type="button"
                onClick={() => setPrintOrientation('landscape')}
                className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                  printOrientation === 'landscape' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
                title="Cetak A4 format Mendatar / Landscape"
              >
                A4 Landscape
              </button>
            </div>

            <button
              onClick={handleDownloadHtml}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer"
              title="Unduh File HTML Mandiri"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Simpan File</span>
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer"
              title="Cetak lembar individu atau simpan sebagai PDF"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Save as PDF</span>
            </button>

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Sheet */}
        <div 
          className="p-8 overflow-y-auto flex-1 bg-white text-slate-900 font-sans print:p-0 print:m-0" 
          id="printable-individual-sheet"
        >
          {/* KOP RESMI DENGAN LOGO KIRI & LOGO KANAN */}
          <table className="kop-table" style={{ width: '100%', borderCollapse: 'collapse', border: 'none', margin: '0 0 6px 0' }}>
            <tbody>
              <tr>
                <td className="kop-logo-cell" style={{ width: '13%', textAlign: 'center', verticalAlign: 'middle', border: 'none' }}>
                  {config.kopSurat.logoPreset !== 'none' && (
                    <div className="flex justify-center">
                      <KopLogoRenderer
                        preset={config.kopSurat.logoPreset}
                        customUrl={config.kopSurat.logoUrl}
                        className="w-16 h-16"
                      />
                    </div>
                  )}
                </td>
                <td className="kop-text-cell" style={{ width: '74%', textAlign: 'center', verticalAlign: 'middle', border: 'none', lineHeight: '1.25' }}>
                  <div className="kop-line-1" style={{ fontSize: '9.5pt', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#000000' }}>
                    {config.kopSurat.baris1}
                  </div>
                  <div className="kop-line-2" style={{ fontSize: '11pt', fontWeight: 900, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#000000' }}>
                    {config.kopSurat.baris2}
                  </div>
                  <div className="kop-line-3" style={{ fontSize: '9.5pt', fontWeight: 800, letterSpacing: '0.5px', textTransform: 'uppercase', color: '#000000' }}>
                    {config.kopSurat.baris3}
                  </div>
                  <div className="kop-instansi" style={{ fontSize: '14pt', fontWeight: 950, letterSpacing: '0.8px', textTransform: 'uppercase', margin: '1px 0', color: '#000000' }}>
                    {config.kopSurat.namaSekolah}
                  </div>
                  <div className="kop-address" style={{ fontSize: '8pt', color: '#000000', fontWeight: 600, marginTop: '2px' }}>
                    {config.kopSurat.alamat} • Telepon: {config.kopSurat.telepon}
                  </div>
                  <div className="kop-address" style={{ fontSize: '8pt', color: '#000000', fontWeight: 600 }}>
                    {config.kopSurat.emailWeb} • Kode Satker: {config.kodeUnitKerja}
                  </div>
                </td>
                <td className="kop-logo-cell" style={{ width: '13%', textAlign: 'center', verticalAlign: 'middle', border: 'none' }}>
                  {config.kopSurat.logoKananPreset && config.kopSurat.logoKananPreset !== 'none' && (
                    <div className="flex justify-center">
                      <KopLogoRenderer
                        preset={config.kopSurat.logoKananPreset}
                        customUrl={config.kopSurat.logoKananUrl}
                        className="w-16 h-16"
                      />
                    </div>
                  )}
                </td>
              </tr>
            </tbody>
          </table>
          <div className="kop-double-divider" style={{ borderBottom: '4px double #000000', marginBottom: '12px', width: '100%' }}></div>

          {/* JUDUL DOKUMEN RESMI */}
          <div className="text-center mb-4">
            <h2 className="text-sm sm:text-base font-black uppercase tracking-wider underline decoration-2 text-slate-950">
              LEMBAR PRESENSI KEHADIRAN & PREDIKAT DISIPLIN KERJA INDIVIDU
            </h2>
            <div className="text-xs font-black text-slate-900 mt-1">
              PERIODE BULAN: {monthName.toUpperCase()} {currentYear} • ZONA WAKTU: {config.zonaWaktu}
            </div>
          </div>

          {/* BIODATA PEGAWAI */}
          <div className="bg-slate-50 border-2 border-slate-300 rounded-xl p-3.5 mb-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs shadow-2xs">
            <div className="flex">
              <span className="w-44 text-slate-800 font-extrabold shrink-0">Nama Lengkap & Gelar</span>
              <span className="font-black text-slate-950 text-sm">: {employee.nama}</span>
            </div>
            <div className="flex">
              <span className="w-44 text-slate-800 font-extrabold shrink-0">Nomor Induk Pegawai (NIP)</span>
              <span className="font-mono font-black text-slate-950">: {employee.nip}</span>
            </div>
            <div className="flex items-center">
              <span className="w-44 text-slate-800 font-extrabold shrink-0">Status Kepegawaian</span>
              <span className="flex items-center gap-1.5">: <strong className={`px-2 py-0.5 rounded font-black text-xs border-2 ${
                employee.status === 'PNS'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-500'
                  : employee.status === 'PPPK'
                  ? 'bg-blue-100 text-blue-900 border-blue-500'
                  : employee.status === 'PPPK PW'
                  ? 'bg-cyan-100 text-cyan-950 border-cyan-500 font-black'
                  : 'bg-amber-100 text-amber-900 border-amber-500'
              }`}>{employee.status}</strong> <span className="font-black text-slate-950">(Gol. {employee.golongan})</span></span>
            </div>
            <div className="flex">
              <span className="w-44 text-slate-800 font-extrabold shrink-0">Jabatan Fungsional</span>
              <span className="text-slate-950 font-bold">: {employee.jabatan}</span>
            </div>
            <div className="flex">
              <span className="w-44 text-slate-800 font-extrabold shrink-0">Pola Jam Kerja</span>
              <span className="font-mono text-slate-950 font-bold">: {employee.jamKerja} ({config.defaultJamMasuk} - {config.defaultJamPulang} {config.zonaWaktu})</span>
            </div>
            <div className="flex">
              <span className="w-44 text-slate-800 font-extrabold shrink-0">Dasar TPP / Kinerja</span>
              <span className="font-mono text-slate-950 font-bold">: {formatRupiah(employee.tppNominal)}</span>
            </div>
          </div>

          {/* KOTAK PREDIKAT KEHADIRAN & DISIPLIN KERJA ASN */}
          <div className="border-2 border-emerald-600 bg-emerald-50/80 rounded-xl p-4 mb-4 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xs">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Award className="w-8 h-8 text-amber-300" />
              </div>
              <div>
                <div className="text-xs font-black uppercase tracking-wider text-emerald-950">
                  Hasil Penilaian Disiplin & Kepatuhan Presensi:
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className={`px-3 py-1 rounded-lg text-sm font-black uppercase border-2 shadow-xs ${summary.predikatInfo.badgeBg} ${summary.predikatInfo.badgeBorder}`}>
                    PREDIKAT: {summary.predikatInfo.label}
                  </span>
                  <span className="text-xs font-black text-slate-950 bg-white px-2.5 py-1 rounded-lg border-2 border-slate-400 shadow-2xs">
                    Skor Disiplin: {summary.predikatInfo.skor}/100
                  </span>
                </div>
                <p className="text-xs text-emerald-950 mt-1.5 italic font-bold leading-snug">
                  "{summary.predikatInfo.catatan}"
                </p>
              </div>
            </div>

            <div className="text-right text-xs bg-white px-4 py-3 rounded-xl border-2 border-emerald-400 shrink-0 shadow-xs">
              <div className="text-[11px] text-slate-800 uppercase font-black">Kategori E-Kinerja BKN</div>
              <div className="font-black text-sm text-emerald-900 mt-0.5">{summary.predikatInfo.kategoriASN}</div>
              <div className="text-xs font-bold text-slate-900 mt-1">
                Kehadiran Efektif: <strong className="text-slate-950 font-black">{summary.totalHadir}/{summary.totalHariKerja} Hari</strong>
              </div>
            </div>
          </div>

          {/* KOTAK 6 INDIKATOR UTAMA BULAN INI */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 mb-4 text-center">
            <div className="bg-slate-50 border-2 border-slate-300 p-2.5 rounded-xl shadow-2xs">
              <div className="text-[11px] text-slate-800 uppercase font-extrabold tracking-wide">Total Hadir</div>
              <div className="text-base font-black text-slate-950 mt-0.5">{summary.totalHadir} Hari</div>
            </div>
            <div className="bg-slate-50 border-2 border-slate-300 p-2.5 rounded-xl shadow-2xs">
              <div className="text-[11px] text-slate-800 uppercase font-extrabold tracking-wide">Jam di Kantor</div>
              <div className="text-base font-black text-emerald-900 mt-0.5">{summary.totalDiKantorJam} Jam</div>
            </div>
            <div className="bg-slate-50 border-2 border-slate-300 p-2.5 rounded-xl shadow-2xs">
              <div className="text-[11px] text-slate-800 uppercase font-extrabold tracking-wide">Keterlambatan</div>
              <div className={`text-base font-black mt-0.5 ${summary.totalTerlambatMenit > 0 ? 'text-amber-900' : 'text-slate-950'}`}>
                {summary.totalTerlambatMenit} Menit
              </div>
            </div>
            <div className="bg-slate-50 border-2 border-slate-300 p-2.5 rounded-xl shadow-2xs">
              <div className="text-[11px] text-slate-800 uppercase font-extrabold tracking-wide">TAD & TAP</div>
              <div className={`text-base font-black mt-0.5 ${summary.totalTAD + summary.totalTAP > 0 ? 'text-rose-900' : 'text-slate-950'}`}>
                {summary.totalTAD + summary.totalTAP} Kasus
              </div>
            </div>
            <div className="bg-slate-50 border-2 border-slate-300 p-2.5 rounded-xl shadow-2xs">
              <div className="text-[11px] text-slate-800 uppercase font-extrabold tracking-wide">Potongan TPP</div>
              <div className={`text-base font-black mt-0.5 ${summary.totalPotonganPersen > 0 ? 'text-rose-900' : 'text-emerald-900'}`}>
                {summary.totalPotonganPersen.toFixed(2)}%
              </div>
            </div>
            <div className="bg-slate-50 border-2 border-slate-300 p-2.5 rounded-xl shadow-2xs">
              <div className="text-[11px] text-slate-800 uppercase font-extrabold tracking-wide">TPP Bersih</div>
              <div className="text-xs sm:text-sm font-black text-slate-950 mt-0.5 truncate" title={formatRupiah(summary.tppBersihRp)}>
                {formatRupiah(summary.tppBersihRp)}
              </div>
            </div>
          </div>

          {/* TABEL RINCIAN HARIAN (TANGGAL 1 S/D 30/31) */}
          <div className="mb-6">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-950 mb-2 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-800" />
              Catatan Harian Presensi Tanggal 1 s/d {daysInMonth} {monthName} {currentYear}
            </h4>

            <table className="official-data-table w-full text-left text-[11px] border-collapse border-2 border-slate-950" style={{ tableLayout: 'fixed', width: '100%' }}>
              <colgroup>
                <col style={{ width: '6%' }} />
                <col style={{ width: '25%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '12%' }} />
                <col style={{ width: '10%' }} />
                <col style={{ width: '15%' }} />
                <col style={{ width: '20%' }} />
              </colgroup>
              <thead>
                <tr className="bg-slate-200 text-center font-black text-slate-950 border-b-2 border-slate-950">
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">No</th>
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">Hari, Tanggal ({config.zonaWaktu})</th>
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">Jam Datang</th>
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">Jam Pulang</th>
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">Terlambat</th>
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">Status Kehadiran</th>
                  <th className="border border-slate-950 p-1.5 font-black text-[11px] text-slate-950">Keterangan / Nomor SPT</th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                  const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                  const record = attendanceMap[employee.id]?.[dateStr];
                  const { isWeekend, isHoliday, holiday } = isDateNonWorkingDay(dateStr, config.holidays);
                  const dateObj = new Date(currentYear, currentMonth - 1, day);
                  const dayName = dateObj.toLocaleDateString('id-ID', { weekday: 'long' });

                  // Hitung keterlambatan dan status efektif dengan konsistensi 100%
                  let effectiveMinsLate = 0;
                  let effectiveStatus: AttendanceStatusType = record?.status || (isHoliday || isWeekend ? 'LIBUR' : 'HADIR');

                  if (isHoliday || isWeekend) {
                    effectiveStatus = 'LIBUR';
                    effectiveMinsLate = 0;
                  } else {
                    // Logika hari kerja
                    if (record?.status === 'TERLAMBAT') {
                      effectiveMinsLate = record.menitTerlambat || calculateMinutesLate(record.jamDatang, config.defaultJamMasuk) || 15;
                    } else if (record?.jamDatang) {
                      const evalLateness = evaluateLatenessStatus(record.jamDatang, config.defaultJamMasuk, config.toleransiKeterlambatanMenit);
                      if (evalLateness.isLate) {
                        effectiveMinsLate = evalLateness.netMinutesLate || evalLateness.rawMinutesLate;
                        effectiveStatus = 'TERLAMBAT';
                      } else {
                        effectiveMinsLate = 0;
                        effectiveStatus = record?.status || 'HADIR';
                      }
                    } else if (record?.menitTerlambat && record.menitTerlambat > 0) {
                      effectiveMinsLate = record.menitTerlambat;
                      effectiveStatus = 'TERLAMBAT';
                    } else {
                      effectiveMinsLate = 0;
                    }
                  }

                  const badge = getStatusBadgeStyle(effectiveStatus, holiday, isWeekend, effectiveMinsLate);

                  const rowClass = isHoliday
                    ? holiday?.type === 'NASIONAL' ? 'bg-rose-100 text-rose-950 font-bold' : 'bg-indigo-100 text-indigo-950 font-bold'
                    : isWeekend ? 'bg-slate-100 text-slate-700 font-semibold' : 'hover:bg-slate-50 font-semibold';

                  return (
                    <tr
                      key={day}
                      className={`border-b border-slate-400 ${rowClass}`}
                    >
                      <td className="border border-slate-900 p-1.5 text-center font-mono font-black text-slate-950">{day}</td>
                      <td className="border border-slate-900 p-1.5 font-bold whitespace-nowrap text-slate-950">
                        {dayName}, {day} {monthName} {currentYear}
                      </td>
                      <td className="border border-slate-900 p-1.5 text-center font-mono font-black text-slate-950">
                        {isHoliday ? 'Libur Resmi' : isWeekend ? '-' : record?.jamDatang ? formatJamIndonesia(record.jamDatang, config.zonaWaktu) : '-'}
                      </td>
                      <td className="border border-slate-900 p-1.5 text-center font-mono font-black text-slate-950">
                        {isHoliday ? 'Libur Resmi' : isWeekend ? '-' : record?.jamPulang ? formatJamIndonesia(record.jamPulang, config.zonaWaktu) : '-'}
                      </td>
                      <td className={`border border-slate-900 p-1.5 text-center font-mono font-black ${
                        !isWeekend && !isHoliday && effectiveMinsLate > 0 ? 'text-rose-900 bg-rose-50' : 'text-slate-950'
                      }`}>
                        {!isWeekend && !isHoliday && effectiveMinsLate > 0 ? `${effectiveMinsLate} mnt` : '-'}
                      </td>
                      <td className="border border-slate-900 p-1.5 text-center">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-black border-2 inline-block ${badge.bg} ${badge.border}`}>
                          {badge.label}
                        </span>
                      </td>
                      <td className="border border-slate-900 p-1.5 text-[10.5px] font-bold text-slate-950">
                        {(() => {
                          if (isHoliday) {
                            return `[Hari Libur ${holiday?.type === 'NASIONAL' ? 'Nasional' : 'Institusional'}] ${holiday?.name}`;
                          }
                          if (isWeekend) {
                            return 'Libur Akhir Pekan';
                          }
                          if (record?.keterangan) {
                            // Hapus keterangan salah akibat pembacaan centang V
                            if (record.keterangan.includes('Lupa absen datang dan/atau pulang (V)') && !record.hasBukti) {
                              return '-';
                            }
                            return record.keterangan;
                          }
                          return '-';
                        })()}
                        {record?.nomorSuratTugas && (
                          <span className="block text-[9px] text-slate-900 font-mono font-bold mt-0.5">SPT: {record.nomorSuratTugas}</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Keterangan Singkatan di Bawah Tabel Individu */}
            <div className="mt-3 p-3 bg-slate-100 border-2 border-slate-400 rounded-lg text-[10.5px] text-slate-900 leading-relaxed font-semibold">
              <span className="font-black text-slate-950 uppercase tracking-wide">Pedoman Singkatan Status:</span>{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[Y]</span> Hadir •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[T]</span> Terlambat •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[PC]</span> Pulang Cepat •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[TAD]</span> Tidak Absen Datang (-0.7%) •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[TAP]</span> Tidak Absen Pulang (-0.7%) •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[S/CS]</span> Sakit •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[CT]</span> Cuti Tahunan •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[CAP]</span> Cuti Alasan Penting •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[CM]</span> Cuti Melahirkan •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[DL/DLDK]</span> Dinas Luar •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[DK/BT/TR]</span> Diklat/Bimtek/Training •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[P5]</span> Izin Keluar Kantor •{' '}
              <span className="font-mono font-black text-slate-950 bg-white px-1.5 py-0.5 rounded border border-slate-400 shadow-2xs">[X]</span> Alpa/Tanpa Keterangan (-2.0%)
            </div>
          </div>

          {/* LEMBAR PENGESAHAN DUA PIHAK (Tabel 2 Kolom Bebas Border) */}
          <table className="signature-table" style={{ width: '100%', borderCollapse: 'collapse', border: 'none', marginTop: '24px', pageBreakInside: 'avoid' }}>
            <tbody>
              <tr>
                <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top', border: 'none', padding: '0 15px', fontSize: '9pt' }}>
                  <div style={{ fontWeight: 700, color: '#000000' }}>Pegawai yang Dinilai,</div>
                  <div className="signature-space" style={{ height: '55px' }}></div>
                  <div style={{ fontWeight: 950, textDecoration: 'underline', color: '#000000', fontSize: '10pt' }}>{employee.nama}</div>
                  <div style={{ fontFamily: 'Courier New, monospace', fontSize: '8.5pt', fontWeight: 800, color: '#000000' }}>NIP. {employee.nip}</div>
                  <div style={{ fontSize: '8pt', color: '#1e293b', fontWeight: 700 }}>{employee.jabatan}</div>
                </td>
                <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top', border: 'none', padding: '0 15px', fontSize: '9pt' }}>
                  <div style={{ fontWeight: 700, color: '#000000' }}>{config.kopSurat.kotaSurat}, {config.kopSurat.tanggalSurat}</div>
                  <div style={{ fontWeight: 800, color: '#000000' }}>Kepala {config.kopSurat.namaSekolah}</div>
                  <div className="signature-space" style={{ height: '55px' }}></div>
                  <div style={{ fontWeight: 950, textDecoration: 'underline', color: '#000000', fontSize: '10pt' }}>{config.kopSurat.namaKepalaSekolah}</div>
                  <div style={{ fontSize: '8pt', fontWeight: 700, color: '#1e293b' }}>{config.kopSurat.pangkatKepalaSekolah}</div>
                  <div style={{ fontFamily: 'Courier New, monospace', fontSize: '8.5pt', fontWeight: 800, color: '#000000' }}>NIP. {config.kopSurat.nipKepalaSekolah}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
