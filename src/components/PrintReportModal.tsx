import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Printer, 
  FileText, 
  Download, 
  Check, 
  Settings, 
  Building, 
  Image as ImageIcon,
  Calendar,
  LayoutTemplate,
  RotateCcw,
  Sparkles,
  Table as TableIcon,
  ListFilter,
  Sliders,
  CheckCircle2,
  Upload,
  Trash2,
  UserCheck,
  ChevronDown,
  User
} from 'lucide-react';
import { Employee, DailyAttendance, AttendanceConfig, KopSuratConfig, HolidayItem } from '../types/attendance';
import { calculateEmployeeSummary, formatRupiah, isDateNonWorkingDay } from '../utils/attendanceCalculations';
import { KopLogoRenderer } from './Logos';
import { ATTENDANCE_LEGEND_ITEMS } from '../data/attendanceLegend';
import { printDocumentToPdf, downloadStandaloneHtmlReport } from '../utils/printPdfHelper';
import { 
  DAFTAR_PANGKAT_PNS, 
  DAFTAR_JABATAN_VERIFIKATOR, 
  findPangkatPnsByGolongan 
} from '../data/pangkatPnsData';

interface PrintReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  onUpdateKopSurat: (newKop: KopSuratConfig) => void;
  selectedMonth: number;
  selectedYear: number;
}

export const PrintReportModal: React.FC<PrintReportModalProps> = ({
  isOpen,
  onClose,
  employees,
  attendanceMap,
  config,
  onUpdateKopSurat,
  selectedMonth,
  selectedYear,
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'edit-kop'>('preview');
  const [reportFormat, setReportFormat] = useState<'matrix' | 'summary'>('matrix');
  const [paperSize, setPaperSize] = useState<'A4' | 'F4' | 'Legal'>('A4');
  const [printScale, setPrintScale] = useState<number>(90);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [includeLegendInPrint, setIncludeLegendInPrint] = useState<boolean>(true);
  const [includeSignatures, setIncludeSignatures] = useState<boolean>(true);
  const [kopForm, setKopForm] = useState<KopSuratConfig>({ ...config.kopSurat });

  const logoKiriInputRef = useRef<HTMLInputElement>(null);
  const logoKananInputRef = useRef<HTMLInputElement>(null);

  const handleUploadLogoKiri = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setKopForm(prev => ({
          ...prev,
          logoPreset: 'custom',
          logoUrl: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadLogoKanan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        setKopForm(prev => ({
          ...prev,
          logoKananPreset: 'custom',
          logoKananUrl: reader.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  // Helper untuk auto-populate Kepala Sekolah dari daftar pegawai
  const handleSelectKepalaSekolah = (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    const pInfo = findPangkatPnsByGolongan(emp.golongan);
    const pLabel = pInfo ? `${pInfo.pangkat} (${pInfo.golongan})` : (emp.golongan ? `Golongan ${emp.golongan}` : '');
    setKopForm(prev => ({
      ...prev,
      namaKepalaSekolah: emp.nama,
      nipKepalaSekolah: emp.nip,
      pangkatKepalaSekolah: pLabel || prev.pangkatKepalaSekolah,
    }));
  };

  // Helper untuk auto-populate Verifikator Kehadiran dari daftar pegawai
  const handleSelectVerifikator = (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    setKopForm(prev => ({
      ...prev,
      namaVerifikator: emp.nama,
      nipVerifikator: emp.nip,
      jabatanVerifikator: emp.jabatan || 'Kepala Tata Usaha / Pengelola Kepegawaian',
    }));
  };

  useEffect(() => {
    setKopForm({ ...config.kopSurat });
  }, [config.kopSurat, isOpen]);

  // Otomatis atur skala rekomendasi saat beralih format:
  // - Matriks Harian (43 kolom) lebih pas di 90% atau 85%
  // - Rekapitulasi Disiplin (14 kolom) sangat pas di 95% atau 100%
  useEffect(() => {
    if (reportFormat === 'matrix') {
      setPrintScale(90);
    } else {
      setPrintScale(95);
    }
  }, [reportFormat]);

  if (!isOpen) return null;

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const monthName = monthNames[selectedMonth - 1];
  const daysInMonth = new Date(selectedYear, selectedMonth, 0).getDate();

  const filteredEmployees = employees.filter(emp => {
    if (statusFilter === 'ALL') return true;
    return emp.status === statusFilter;
  });

  const summaries = filteredEmployees.map(emp => 
    calculateEmployeeSummary(emp, attendanceMap[emp.id], config, selectedYear, selectedMonth)
  );

  const handleSaveKop = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateKopSurat(kopForm);
    setActiveTab('preview');
  };

  const reportTitle = `Rekapitulasi_Presensi_${config.kopSurat.namaSekolah.replace(/\s+/g, '_')}_${monthName}_${selectedYear}`;

  const handlePrint = () => {
    printDocumentToPdf(
      'printable-official-report',
      `Laporan Rekapitulasi Presensi - ${config.kopSurat.namaSekolah} (${monthName} ${selectedYear})`,
      { 
        orientation: 'landscape', 
        documentType: reportFormat === 'matrix' ? 'matriks' : 'rekap', 
        paperSize,
        scalePercent: printScale 
      }
    );
  };

  const handleDownloadOfflineHTML = () => {
    downloadStandaloneHtmlReport(
      'printable-official-report',
      `${reportTitle}.html`,
      `Laporan Rekapitulasi Presensi - ${config.kopSurat.namaSekolah} (${monthName} ${selectedYear})`,
      'landscape',
      paperSize,
      printScale
    );
  };

  // Helper kode presensi resmi 1-2 huruf agar muat sempurna di sel tanggal tanpa teks terpotong / berantakan
  const getDailyAttendanceCode = (emp: Employee, day: number) => {
    const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const { isWeekend, isHoliday, holiday } = isDateNonWorkingDay(dateStr, config.holidays);
    const rec = attendanceMap[emp.id]?.[dateStr];

    if (isHoliday) {
      return { 
        code: 'L', 
        label: holiday?.type === 'NASIONAL' ? 'Libur Nasional' : 'Libur Khusus/Instansi', 
        isHoliday: true, 
        isNasional: holiday?.type === 'NASIONAL' 
      };
    }
    if (isWeekend) {
      return { 
        code: 'L', 
        label: 'Akhir Pekan', 
        isWeekend: true 
      };
    }
    if (!rec) {
      return { code: '-', label: 'Kosong' };
    }

    if (rec.status === 'TERLAMBAT' || (rec.menitTerlambat && rec.menitTerlambat > 0)) {
      return { code: 'T', label: `Telat ${rec.menitTerlambat || 0}m` };
    }
    switch (rec.status) {
      case 'HADIR': return { code: 'H', label: 'Hadir' };
      case 'PULANG_AWAL': return { code: 'PC', label: 'Pulang Cepat' };
      case 'DL_SETENGAH': return { code: 'DL', label: 'Dinas Luar Setengah' };
      case 'DL_PENUH': return { code: 'DL', label: 'Dinas Luar Penuh' };
      case 'CUTI_SAKIT': return { code: 'S', label: 'Sakit' };
      case 'CUTI_TAHUNAN': return { code: 'CT', label: 'Cuti Tahunan' };
      case 'CUTI_MELAHIRKAN': return { code: 'CM', label: 'Cuti Melahirkan' };
      case 'CUTI_ALASAN_PENTING': return { code: 'CP', label: 'Cuti Alasan Penting' };
      case 'IZIN': return { code: 'I', label: 'Izin' };
      case 'TAD': return { code: 'TD', label: 'Tidak Absen Datang' };
      case 'TAP': return { code: 'TP', label: 'Tidak Absen Pulang' };
      case 'ALPHA': return { code: 'A', label: 'Alpha' };
      case 'LIBUR': return { code: 'L', label: 'Libur', isHoliday: true };
      default: return { code: '-', label: '-' };
    }
  };

  // Lebar presisi kolom tanggal (51% dibagi jumlah hari)
  const dayColWidthPercent = (51.0 / daysInMonth).toFixed(2);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-7xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[96vh]">
        
        {/* Modal Toolbar (hidden during print) */}
        <div className="print:hidden bg-slate-900 text-white px-4 py-2.5 flex flex-col xl:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <Printer className="w-5 h-5 text-emerald-400" />
            <div>
              <h3 className="text-sm font-bold text-white leading-tight">
                Cetak Laporan Resmi Presensi Kedinasan
              </h3>
              <p className="text-[11px] text-slate-300">
                Standar Format Pemerintah Provinsi Jawa Timur, BKD & Kemdikbud
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-2 flex-wrap justify-end">
            <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'preview' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Pratinjau Cetak</span>
              </button>
              <button
                onClick={() => setActiveTab('edit-kop')}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'edit-kop' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                <span>KOP & Pengesahan</span>
              </button>
            </div>

            {activeTab === 'preview' && (
              <>
                {/* Format Pilihan: Matriks Lengkap vs Ringkasan Disiplin */}
                <div className="flex items-center bg-slate-800 p-0.5 rounded-lg border border-slate-700 text-xs">
                  <button
                    onClick={() => setReportFormat('matrix')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      reportFormat === 'matrix' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                    }`}
                    title="Tampilkan Matriks Harian Lengkap Tanggal 1 s/d 30/31"
                  >
                    Matriks Harian (1-{daysInMonth})
                  </button>
                  <button
                    onClick={() => setReportFormat('summary')}
                    className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                      reportFormat === 'summary' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-300 hover:text-white'
                    }`}
                    title="Tampilkan Rekapitulasi Disiplin & Potongan TPP Bulanan"
                  >
                    Rekap Disiplin TPP
                  </button>
                </div>

                {/* Ukuran Kertas */}
                <select
                  value={paperSize}
                  onChange={(e) => setPaperSize(e.target.value as any)}
                  className="bg-slate-800 text-white text-xs border border-slate-700 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-emerald-500 font-semibold cursor-pointer"
                  title="Pilih ukuran kertas cetak"
                >
                  <option value="A4">Kertas A4 (297×210 mm)</option>
                  <option value="F4">Kertas F4/Folio (330×215 mm)</option>
                  <option value="Legal">Kertas Legal (356×216 mm)</option>
                </select>

                {/* Skala Cetak / Zoom Optimizer */}
                <div className="flex items-center gap-1 bg-slate-800 px-2 py-1 rounded-lg border border-slate-700" title="Skala cetak agar pas dengan margin printer Anda">
                  <span className="text-[10px] text-slate-400 font-medium">Skala:</span>
                  <select
                    value={printScale}
                    onChange={(e) => setPrintScale(Number(e.target.value))}
                    className="bg-transparent text-white text-xs font-bold focus:outline-hidden cursor-pointer"
                  >
                    <option value={100} className="bg-slate-900 text-white">100% (Standar)</option>
                    <option value={95} className="bg-slate-900 text-white">95% (Pas Kertas)</option>
                    <option value={90} className="bg-slate-900 text-white">90% (Rekomendasi Rapi)</option>
                    <option value={85} className="bg-slate-900 text-white">85% (Kompak)</option>
                    <option value={80} className="bg-slate-900 text-white">80% (Ekstra Aman)</option>
                  </select>
                </div>

                {/* Filter Status Pegawai */}
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="bg-slate-800 text-white text-xs border border-slate-700 rounded-lg px-2 py-1.5 focus:ring-1 focus:ring-emerald-500 font-medium cursor-pointer"
                >
                  <option value="ALL">Semua ({employees.length})</option>
                  <option value="PNS">Hanya PNS</option>
                  <option value="PPPK">Hanya PPPK</option>
                  <option value="PPPK PW">Hanya PPPK PW</option>
                  <option value="GTT">Hanya GTT</option>
                  <option value="PTT">Hanya PTT</option>
                  <option value="Honorer">Hanya Honorer</option>
                </select>

                <div className="hidden lg:flex items-center gap-2 text-xs text-slate-300">
                  <label className="flex items-center gap-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeSignatures}
                      onChange={(e) => setIncludeSignatures(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>Pengesahan</span>
                  </label>
                  <label className="flex items-center gap-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={includeLegendInPrint}
                      onChange={(e) => setIncludeLegendInPrint(e.target.checked)}
                      className="rounded text-emerald-600 focus:ring-emerald-500 w-3.5 h-3.5 cursor-pointer"
                    />
                    <span>Pedoman</span>
                  </label>
                </div>

                <button
                  onClick={handleDownloadOfflineHTML}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium cursor-pointer"
                  title="Unduh file dokumen mandiri (.html) siap cetak kapan saja"
                >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span className="hidden sm:inline">HTML</span>
                </button>

                <button
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-xs cursor-pointer"
                  title="Cetak dokumen atau simpan sebagai PDF"
                >
                  <Printer className="w-4 h-4" />
                  <span>Cetak / PDF</span>
                </button>
              </>
            )}

            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Body */}
        {activeTab === 'edit-kop' ? (
          <form onSubmit={handleSaveKop} className="p-6 space-y-4 overflow-y-auto flex-1 bg-slate-50">
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <h4 className="font-bold text-slate-800 flex items-center gap-2 text-xs">
                <Building className="w-4 h-4 text-emerald-600" />
                Format Kepala Surat (KOP LEMBAGA RESMI)
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Logo Utama (Kiri) */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div>
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-emerald-600" />
                        Logo Utama (Sebelah Kiri)
                      </span>
                      <span className="text-[10px] text-slate-500">Logo Pemprov / Kemdikbud / Utama</span>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-white border border-slate-300 flex items-center justify-center p-1 shadow-inner shrink-0">
                      <KopLogoRenderer preset={kopForm.logoPreset} customUrl={kopForm.logoUrl} className="w-10 h-10" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                      Pilihan Preset Logo / Kustom:
                    </label>
                    <select
                      value={kopForm.logoPreset}
                      onChange={(e) => setKopForm({ ...kopForm, logoPreset: e.target.value as any })}
                      className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="jatim">Logo Provinsi Jawa Timur (Resmi)</option>
                      <option value="tutwuri">Logo Tut Wuri Handayani (Kemdikbud)</option>
                      <option value="garuda">Logo Garuda Pancasila</option>
                      <option value="kemenag">Logo Kementerian Agama (Ikhlas Beramal)</option>
                      <option value="korpri">Logo Korpri ASN Republik Indonesia</option>
                      <option value="sekolah">Logo SMAN 9 Surabaya</option>
                      <option value="custom">📁 Upload Gambar dari HP/PC / Masukkan URL</option>
                      <option value="none">Tanpa Logo Kiri (Kosongkan)</option>
                    </select>
                  </div>

                  {kopForm.logoPreset === 'custom' && (
                    <div className="space-y-2 pt-1 border-t border-slate-200 animate-in fade-in duration-100">
                      <div>
                        <input
                          type="file"
                          ref={logoKiriInputRef}
                          onChange={handleUploadLogoKiri}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => logoKiriInputRef.current?.click()}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Pilih Foto/Logo dari Komputer / HP</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                          Atau Masukkan Tautan / URL Web Gambar:
                        </label>
                        <input
                          type="text"
                          placeholder="https://contoh.com/logo-resmi.png"
                          value={kopForm.logoUrl || ''}
                          onChange={(e) => setKopForm({ ...kopForm, logoUrl: e.target.value })}
                          className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800"
                        />
                      </div>

                      {kopForm.logoUrl && (
                        <button
                          type="button"
                          onClick={() => setKopForm({ ...kopForm, logoUrl: '' })}
                          className="text-[10px] text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer font-medium"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus Logo Kustom Kiri
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* Logo Sekunder (Kanan) */}
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                    <div>
                      <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-emerald-600" />
                        Logo Sekunder (Sebelah Kanan)
                      </span>
                      <span className="text-[10px] text-slate-500">Logo Sekolah / Satuan Pendidikan</span>
                    </div>
                    <div className="w-12 h-12 rounded-lg bg-white border border-slate-300 flex items-center justify-center p-1 shadow-inner shrink-0">
                      <KopLogoRenderer preset={kopForm.logoKananPreset || 'sekolah'} customUrl={kopForm.logoKananUrl} className="w-10 h-10" />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                      Pilihan Preset Logo / Kustom:
                    </label>
                    <select
                      value={kopForm.logoKananPreset || 'sekolah'}
                      onChange={(e) => setKopForm({ ...kopForm, logoKananPreset: e.target.value as any })}
                      className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="sekolah">Logo SMAN 9 Surabaya</option>
                      <option value="tutwuri">Logo Tut Wuri Handayani (Kemdikbud)</option>
                      <option value="garuda">Logo Garuda Pancasila</option>
                      <option value="kemenag">Logo Kementerian Agama</option>
                      <option value="korpri">Logo Korpri ASN Republik Indonesia</option>
                      <option value="jatim">Logo Pemprov Jawa Timur</option>
                      <option value="custom">📁 Upload Gambar dari HP/PC / Masukkan URL</option>
                      <option value="none">Tanpa Logo Kanan (Kosongkan)</option>
                    </select>
                  </div>

                  {kopForm.logoKananPreset === 'custom' && (
                    <div className="space-y-2 pt-1 border-t border-slate-200 animate-in fade-in duration-100">
                      <div>
                        <input
                          type="file"
                          ref={logoKananInputRef}
                          onChange={handleUploadLogoKanan}
                          accept="image/*"
                          className="hidden"
                        />
                        <button
                          type="button"
                          onClick={() => logoKananInputRef.current?.click()}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-lg transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Pilih Foto/Logo dari Komputer / HP</span>
                        </button>
                      </div>

                      <div>
                        <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                          Atau Masukkan Tautan / URL Web Gambar:
                        </label>
                        <input
                          type="text"
                          placeholder="https://contoh.com/logo-sekolah.png"
                          value={kopForm.logoKananUrl || ''}
                          onChange={(e) => setKopForm({ ...kopForm, logoKananUrl: e.target.value })}
                          className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800"
                        />
                      </div>

                      {kopForm.logoKananUrl && (
                        <button
                          type="button"
                          onClick={() => setKopForm({ ...kopForm, logoKananUrl: '' })}
                          className="text-[10px] text-rose-600 hover:text-rose-700 flex items-center gap-1 cursor-pointer font-medium"
                        >
                          <Trash2 className="w-3 h-3" />
                          Hapus Logo Kustom Kanan
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Teks Baris KOP */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Baris 1 (Pemerintah)</label>
                  <input
                    type="text"
                    value={kopForm.baris1}
                    onChange={(e) => setKopForm({ ...kopForm, baris1: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Baris 2 (Dinas)</label>
                  <input
                    type="text"
                    value={kopForm.baris2}
                    onChange={(e) => setKopForm({ ...kopForm, baris2: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Baris 3 (Cabang Dinas)</label>
                  <input
                    type="text"
                    value={kopForm.baris3}
                    onChange={(e) => setKopForm({ ...kopForm, baris3: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-slate-700 mb-1">Nama Satuan Pendidikan / Sekolah</label>
                <input
                  type="text"
                  value={kopForm.namaSekolah}
                  onChange={(e) => setKopForm({ ...kopForm, namaSekolah: e.target.value })}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 font-extrabold uppercase"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Alamat Lengkap</label>
                  <input
                    type="text"
                    value={kopForm.alamat}
                    onChange={(e) => setKopForm({ ...kopForm, alamat: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-700 mb-1">Email & Website</label>
                  <input
                    type="text"
                    value={kopForm.emailWeb}
                    onChange={(e) => setKopForm({ ...kopForm, emailWeb: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* Pejabat Penandatangan */}
            <div className="bg-white p-4 rounded-xl border border-slate-200 space-y-3">
              <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4 text-emerald-600" />
                  Pengesahan Dokumen & Pejabat Penandatangan
                </h4>
                <span className="text-[10px] text-slate-500 font-medium">
                  Sesuai Standar Tata Naskah Dinas BKD
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Pihak 1: Verifikator Kehadiran */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                      <User className="w-3 h-3 text-emerald-600" />
                      Pihak 1: Verifikator Kehadiran
                    </span>
                    {employees.length > 0 && (
                      <select
                        onChange={(e) => {
                          if (e.target.value) handleSelectVerifikator(e.target.value);
                        }}
                        defaultValue=""
                        className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 rounded px-1.5 py-0.5 cursor-pointer max-w-[150px] truncate"
                        title="Pilih data pejabat dari daftar pegawai aktif"
                      >
                        <option value="" disabled>⚡ Pilih dari Pegawai</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>
                            {emp.nama} ({emp.status})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">Nama Pejabat Verifikator *</label>
                    <input
                      type="text"
                      value={kopForm.namaVerifikator}
                      onChange={(e) => setKopForm({ ...kopForm, namaVerifikator: e.target.value })}
                      placeholder="Contoh: Drs. BAMBANG SUTRISNO, M.Pd"
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800 font-bold focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">NIP Pejabat</label>
                    <input
                      type="text"
                      value={kopForm.nipVerifikator}
                      onChange={(e) => setKopForm({ ...kopForm, nipVerifikator: e.target.value })}
                      placeholder="Contoh: 197505122002121003"
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800 font-mono focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5 flex items-center justify-between">
                      <span>Jabatan Kedinasan Verifikator</span>
                      <span className="text-[9px] text-emerald-700">Pilihan Standar / Ketik Bebas</span>
                    </label>
                    <div className="space-y-1">
                      <select
                        value={DAFTAR_JABATAN_VERIFIKATOR.includes(kopForm.jabatanVerifikator) ? kopForm.jabatanVerifikator : 'CUSTOM'}
                        onChange={(e) => {
                          if (e.target.value !== 'CUSTOM') {
                            setKopForm({ ...kopForm, jabatanVerifikator: e.target.value });
                          }
                        }}
                        className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                      >
                        {DAFTAR_JABATAN_VERIFIKATOR.map(j => (
                          <option key={j} value={j}>{j}</option>
                        ))}
                        <option value="CUSTOM">-- Ketik Jabatan Bebas / Lainnya --</option>
                      </select>
                      <input
                        type="text"
                        value={kopForm.jabatanVerifikator}
                        onChange={(e) => setKopForm({ ...kopForm, jabatanVerifikator: e.target.value })}
                        placeholder="Contoh: Kepala Tata Usaha / Pengelola Kepegawaian"
                        className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Pihak 2: Kepala Satuan Kerja */}
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                  <div className="flex items-center justify-between pb-1 border-b border-slate-200">
                    <span className="text-[10px] font-bold text-emerald-800 uppercase flex items-center gap-1">
                      <User className="w-3 h-3 text-emerald-600" />
                      Pihak 2: Kepala Satuan Kerja
                    </span>
                    {employees.length > 0 && (
                      <select
                        onChange={(e) => {
                          if (e.target.value) handleSelectKepalaSekolah(e.target.value);
                        }}
                        defaultValue=""
                        className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 rounded px-1.5 py-0.5 cursor-pointer max-w-[150px] truncate"
                        title="Pilih Kepala Sekolah dari daftar pegawai aktif"
                      >
                        <option value="" disabled>⚡ Pilih dari Pegawai</option>
                        {employees.map(emp => (
                          <option key={emp.id} value={emp.id}>
                            {emp.nama} ({emp.status} - {emp.golongan})
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">Nama Kepala Sekolah & Gelar *</label>
                    <input
                      type="text"
                      value={kopForm.namaKepalaSekolah}
                      onChange={(e) => setKopForm({ ...kopForm, namaKepalaSekolah: e.target.value })}
                      placeholder="Contoh: Dr. Hj. SUHARTINI, M.Pd"
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800 font-bold focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">NIP Kepala Sekolah</label>
                    <input
                      type="text"
                      value={kopForm.nipKepalaSekolah}
                      onChange={(e) => setKopForm({ ...kopForm, nipKepalaSekolah: e.target.value })}
                      placeholder="Contoh: 196803151992032007"
                      className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800 font-mono focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-slate-700 mb-0.5 flex items-center justify-between">
                      <span>Pangkat / Golongan PNS</span>
                      <span className="text-[9px] text-emerald-800 font-bold bg-emerald-100 px-1 py-0.2 rounded border border-emerald-300">
                        Opsi Tingkat Bawah s/d Tingkat Atas (17 Pangkat)
                      </span>
                    </label>
                    <div className="space-y-1">
                      <select
                        value={
                          DAFTAR_PANGKAT_PNS.find(p => kopForm.pangkatKepalaSekolah?.includes(p.golongan) || kopForm.pangkatKepalaSekolah === p.label)?.label || 'CUSTOM'
                        }
                        onChange={(e) => {
                          if (e.target.value !== 'CUSTOM') {
                            setKopForm({ ...kopForm, pangkatKepalaSekolah: e.target.value });
                          }
                        }}
                        className="w-full text-xs font-bold bg-white border border-emerald-400 rounded-md px-2 py-1 text-slate-800 focus:ring-1 focus:ring-emerald-500 shadow-2xs"
                      >
                        <optgroup label="🔰 Golongan I (Juru) — Tingkat Bawah">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('I/')).map(p => (
                            <option key={p.golongan} value={p.label}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="🔷 Golongan II (Pengatur) — Tingkat Menengah Bawah">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('II/')).map(p => (
                            <option key={p.golongan} value={p.label}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="🔶 Golongan III (Penata) — Tingkat Menengah Atas">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('III/')).map(p => (
                            <option key={p.golongan} value={p.label}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="👑 Golongan IV (Pembina) — Tingkat Atas / Pangkat Tertinggi">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('IV/')).map(p => (
                            <option key={p.golongan} value={p.label}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <option value="CUSTOM">-- Ketik Format Pangkat Bebas --</option>
                      </select>
                      <input
                        type="text"
                        value={kopForm.pangkatKepalaSekolah}
                        onChange={(e) => setKopForm({ ...kopForm, pangkatKepalaSekolah: e.target.value })}
                        placeholder="Contoh: Pembina Tingkat I (IV/b)"
                        className="w-full text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-800 font-semibold"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Kota Pengesahan</label>
                  <input
                    type="text"
                    value={kopForm.kotaSurat}
                    onChange={(e) => setKopForm({ ...kopForm, kotaSurat: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">Tanggal Surat</label>
                  <input
                    type="text"
                    value={kopForm.tanggalSurat}
                    onChange={(e) => setKopForm({ ...kopForm, tanggalSurat: e.target.value })}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1 text-slate-800"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setActiveTab('preview')}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                Kembali ke Pratinjau
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Simpan Perubahan KOP</span>
              </button>
            </div>
          </form>
        ) : (
          /* Printable Paper Canvas (Pristine Standar Kedinasan Indonesia) */
          <div className="overflow-y-auto flex-1 bg-slate-100 p-4 sm:p-6 flex justify-center">
            <div 
              className="bg-white text-slate-900 font-serif shadow-md p-6 sm:p-8 w-full max-w-[1240px] print:p-0 print:m-0 print:shadow-none print:w-full" 
              id="printable-official-report"
              style={{ zoom: `${printScale}%` }}
            >
              {/* 1. KOP SURAT 3-KOLOM TABEL DENGAN GARIS GANDA KEDINASAN */}
              <table className="kop-table" style={{ width: '100%', borderCollapse: 'collapse', border: 'none', margin: '0 0 4px 0', tableLayout: 'fixed' }}>
                <colgroup>
                  <col style={{ width: '12%' }} />
                  <col style={{ width: '76%' }} />
                  <col style={{ width: '12%' }} />
                </colgroup>
                <tbody>
                  <tr>
                    {/* Logo Kiri */}
                    <td className="kop-logo-cell" style={{ width: '12%', textAlign: 'center', verticalAlign: 'middle', border: 'none' }}>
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

                    {/* Teks KOP Tengah */}
                    <td className="kop-text-cell" style={{ width: '76%', textAlign: 'center', verticalAlign: 'middle', border: 'none', lineHeight: '1.2' }}>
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

                    {/* Logo Kanan */}
                    <td className="kop-logo-cell" style={{ width: '12%', textAlign: 'center', verticalAlign: 'middle', border: 'none' }}>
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

              {/* Garis KOP Ganda Standar Kedinasan */}
              <div className="kop-double-divider" style={{ borderBottom: '4px double #000000', marginBottom: '10px', width: '100%' }}></div>

              {/* 2. JUDUL DOKUMEN LAPORAN */}
              <div className="doc-title-box" style={{ textAlign: 'center', marginBottom: '8px' }}>
                <h2 className="doc-title" style={{ fontSize: '10.5pt', fontWeight: 800, textTransform: 'uppercase', textDecoration: 'underline', margin: 0, letterSpacing: '0.5px' }}>
                  {reportFormat === 'matrix' 
                    ? 'DAFTAR MATRIKS PRESENSI KEHADIRAN PEGAWAI BULANAN'
                    : 'DAFTAR REKAPITULASI PRESENSI & PERHITUNGAN DISIPLIN PEGAWAI'}
                </h2>
                <div className="doc-subtitle" style={{ fontSize: '7.5pt', fontWeight: 700, marginTop: '2px' }}>
                  PERIODE BULAN: {monthName.toUpperCase()} {selectedYear} • UNIT: {config.namaInstansi} ({config.zonaWaktu})
                </div>
                {config.kopSurat.nomorSurat && (
                  <div style={{ fontSize: '7pt', fontFamily: 'Courier New, monospace', marginTop: '1px' }}>
                    Nomor: {config.kopSurat.nomorSurat}
                  </div>
                )}
              </div>

              {/* 3. TABEL DATA RESMI */}
              {summaries.length === 0 ? (
                <div className="p-8 text-center text-slate-500 border border-slate-300 rounded-lg text-xs">
                  Tidak ada data pegawai untuk ditampilkan.
                </div>
              ) : reportFormat === 'matrix' ? (
                /* FORMAT A: MATRIKS PRESENSI HARIAN LENGKAP (TANGGAL 1 S/D 30/31) */
                <table className="official-data-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '6.5pt' }}>
                  <colgroup>
                    <col style={{ width: '2.5%' }} />
                    <col style={{ width: '10.5%' }} />
                    <col style={{ width: '15.0%' }} />
                    <col style={{ width: '4.5%' }} />
                    <col style={{ width: '2.5%' }} />
                    {Array.from({ length: daysInMonth }).map((_, i) => (
                      <col key={`col-day-${i}`} style={{ width: `${dayColWidthPercent}%` }} />
                    ))}
                    <col style={{ width: '2.2%' }} />
                    <col style={{ width: '2.2%' }} />
                    <col style={{ width: '2.2%' }} />
                    <col style={{ width: '2.2%' }} />
                    <col style={{ width: '2.2%' }} />
                    <col style={{ width: '2.8%' }} />
                    <col style={{ width: '6.7%' }} />
                  </colgroup>
                  <thead>
                    <tr style={{ backgroundColor: '#f0f2f5' }}>
                      <th style={{ width: '2.5%' }} rowSpan={2}>NO</th>
                      <th style={{ width: '10.5%' }} rowSpan={2}>NIP</th>
                      <th style={{ width: '15.0%' }} rowSpan={2}>NAMA LENGKAP</th>
                      <th style={{ width: '4.5%' }} rowSpan={2}>STATUS</th>
                      <th style={{ width: '2.5%' }} rowSpan={2}>GOL</th>
                      <th colSpan={daysInMonth} style={{ textAlign: 'center' }}>
                        TANGGAL BULAN {monthName.toUpperCase()} {selectedYear}
                      </th>
                      <th colSpan={5} style={{ textAlign: 'center' }}>REKAP PRESENSI</th>
                      <th colSpan={2} style={{ textAlign: 'center' }}>DISIPLIN & TPP</th>
                    </tr>
                    <tr style={{ backgroundColor: '#f0f2f5' }}>
                      {/* Header Kolom Tanggal 1 s.d 30/31 */}
                      {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                        const dateStr = `${selectedYear}-${String(selectedMonth).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                        const { isWeekend, isHoliday } = isDateNonWorkingDay(dateStr, config.holidays);
                        return (
                          <th 
                            key={`date-head-${day}`} 
                            style={{ 
                              textAlign: 'center',
                              padding: '1px 0px',
                              backgroundColor: isHoliday ? '#ffe4e6' : isWeekend ? '#e2e8f0' : '#f0f2f5',
                              color: isHoliday ? '#9f1239' : isWeekend ? '#475569' : '#000000',
                              fontWeight: isHoliday ? 900 : 700,
                              fontSize: '6pt'
                            }}
                          >
                            {day}
                          </th>
                        );
                      })}
                      <th style={{ width: '2.2%', padding: '1px 0' }} title="Hadir">H</th>
                      <th style={{ width: '2.2%', padding: '1px 0' }} title="Terlambat">TL</th>
                      <th style={{ width: '2.2%', padding: '1px 0' }} title="Dinas Luar">DL</th>
                      <th style={{ width: '2.2%', padding: '1px 0' }} title="Cuti/Izin">C/I</th>
                      <th style={{ width: '2.2%', padding: '1px 0' }} title="Alpha">A</th>
                      <th style={{ width: '2.8%', padding: '1px 0' }} title="Tingkat Kehadiran">%</th>
                      <th style={{ width: '6.7%', textAlign: 'right', padding: '1px 2px' }}>TPP BERSIH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaries.map((s, idx) => (
                      <tr key={s.employee.id}>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace', fontSize: '6.5pt' }}>{idx + 1}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace', fontSize: '6pt', whiteSpace: 'nowrap' }}>
                          {s.employee.nip}
                        </td>
                        <td style={{ padding: '1px 3px', lineHeight: 1.15 }}>
                          <div style={{ fontWeight: 700, fontSize: '6.5pt', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {s.employee.nama}
                          </div>
                          <div style={{ fontSize: '5.5pt', color: '#444', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {s.employee.jabatan}
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600, fontSize: '6pt' }}>{s.employee.status}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace', fontSize: '6pt' }}>{s.employee.golongan}</td>

                        {/* Kolom Tanggal Harian */}
                        {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
                          const item = getDailyAttendanceCode(s.employee, day);
                          let cellBg = 'transparent';
                          let textColor = '#000000';
                          let fontWeight = 'normal';

                          if (item.isHoliday) {
                            cellBg = item.isNasional ? '#ffe4e6' : '#e0e7ff';
                            textColor = item.isNasional ? '#9f1239' : '#312e81';
                            fontWeight = 'bold';
                          } else if (item.isWeekend) {
                            cellBg = '#f1f5f9';
                            textColor = '#64748b';
                            fontWeight = 'bold';
                          } else if (item.code === 'T') {
                            textColor = '#b45309';
                            fontWeight = 'bold';
                          } else if (item.code === 'A' || item.code === 'TD' || item.code === 'TP') {
                            textColor = '#b91c1c';
                            fontWeight = 'bold';
                          } else if (item.code === 'DL') {
                            textColor = '#0369a1';
                            fontWeight = 'bold';
                          } else if (item.code === 'H') {
                            textColor = '#047857';
                            fontWeight = 'bold';
                          }

                          return (
                            <td 
                              key={`daily-cell-${s.employee.id}-${day}`}
                              style={{ 
                                textAlign: 'center', 
                                backgroundColor: cellBg, 
                                color: textColor,
                                fontWeight: fontWeight as any,
                                fontFamily: 'Courier New, monospace',
                                fontSize: '6pt',
                                padding: '1px 0px',
                                letterSpacing: '-0.3px'
                              }}
                              title={`${day} ${monthName}: ${item.label}`}
                            >
                              {item.code}
                            </td>
                          );
                        })}

                        {/* Total Rekapitulasi */}
                        <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '6.5pt', padding: '1px 0' }}>{s.totalHadir}</td>
                        <td style={{ textAlign: 'center', color: s.totalTerlambatMenit > 0 ? '#b45309' : '#000', fontSize: '6.5pt', padding: '1px 0' }}>
                          {s.totalTerlambatMenit > 0 ? `${s.totalTerlambatMenit}m` : '-'}
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '6.5pt', padding: '1px 0' }}>
                          {s.totalDL || '-'}
                        </td>
                        <td style={{ textAlign: 'center', fontSize: '6.5pt', padding: '1px 0' }}>
                          {s.totalCuti || '-'}
                        </td>
                        <td style={{ textAlign: 'center', color: s.totalAlpha > 0 ? '#b91c1c' : '#000', fontWeight: s.totalAlpha > 0 ? 800 : 400, fontSize: '6.5pt', padding: '1px 0' }}>
                          {s.totalAlpha || '-'}
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '6.5pt', padding: '1px 0' }}>
                          {s.totalHariKerja > 0 ? Math.round((s.totalHadir / s.totalHariKerja) * 100) : 100}%
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'Courier New, monospace', fontWeight: 700, fontSize: '6pt', padding: '1px 2px', whiteSpace: 'nowrap' }}>
                          {formatRupiah(s.tppBersihRp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                /* FORMAT B: LAPORAN REKAPITULASI DISIPLIN & POTONGAN TPP */
                <table className="official-data-table" style={{ width: '100%', borderCollapse: 'collapse', tableLayout: 'fixed', fontSize: '7pt' }}>
                  <colgroup>
                    <col style={{ width: '3%' }} />
                    <col style={{ width: '12%' }} />
                    <col style={{ width: '19%' }} />
                    <col style={{ width: '6%' }} />
                    <col style={{ width: '3.5%' }} />
                    <col style={{ width: '5.5%' }} />
                    <col style={{ width: '6.5%' }} />
                    <col style={{ width: '4%' }} />
                    <col style={{ width: '4%' }} />
                    <col style={{ width: '4%' }} />
                    <col style={{ width: '9.5%' }} />
                    <col style={{ width: '6.5%' }} />
                    <col style={{ width: '8.5%' }} />
                    <col style={{ width: '8.5%' }} />
                  </colgroup>
                  <thead>
                    <tr style={{ backgroundColor: '#f0f2f5' }}>
                      <th style={{ width: '3%' }}>NO</th>
                      <th style={{ width: '12%' }}>NIP</th>
                      <th style={{ width: '19%' }}>NAMA LENGKAP & JABATAN</th>
                      <th style={{ width: '6%' }}>STATUS</th>
                      <th style={{ width: '3.5%' }}>GOL</th>
                      <th style={{ width: '5.5%' }}>JAM KTR</th>
                      <th style={{ width: '6.5%' }}>TERLAMBAT</th>
                      <th style={{ width: '4%' }}>TAD</th>
                      <th style={{ width: '4%' }}>TAP</th>
                      <th style={{ width: '4%' }}>ALPHA</th>
                      <th style={{ width: '9.5%' }}>PREDIKAT</th>
                      <th style={{ width: '6.5%', textAlign: 'right' }}>POTONGAN</th>
                      <th style={{ width: '8.5%', textAlign: 'right' }}>TOTAL DENDA</th>
                      <th style={{ width: '8.5%', textAlign: 'right' }}>TPP BERSIH</th>
                    </tr>
                  </thead>
                  <tbody>
                    {summaries.map((s, idx) => (
                      <tr key={s.employee.id}>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>{idx + 1}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace', whiteSpace: 'nowrap' }}>{s.employee.nip}</td>
                        <td style={{ padding: '2px 4px', lineHeight: 1.2 }}>
                          <div style={{ fontWeight: 700 }}>{s.employee.nama}</div>
                          <div style={{ fontSize: '6.5pt', color: '#444' }}>{s.employee.jabatan}</div>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>{s.employee.status}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>{s.employee.golongan}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>{s.totalDiKantorJam}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>
                          {s.totalTerlambatMenit > 0 ? `${s.totalTerlambatMenit}m` : '-'}
                        </td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>{s.totalTAD || '-'}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>{s.totalTAP || '-'}</td>
                        <td style={{ textAlign: 'center', fontFamily: 'Courier New, monospace' }}>{s.totalAlpha || '-'}</td>
                        <td style={{ textAlign: 'center', fontWeight: 700, fontSize: '6.5pt' }}>{s.predikatInfo.label}</td>
                        <td style={{ textAlign: 'right', fontFamily: 'Courier New, monospace' }}>
                          {s.totalPotonganPersen > 0 ? `${s.totalPotonganPersen.toFixed(2)}%` : '0,00%'}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'Courier New, monospace', fontWeight: 700 }}>
                          {formatRupiah(s.totalPotonganRp)}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'Courier New, monospace', fontWeight: 700, color: '#065f46' }}>
                          {formatRupiah(s.tppBersihRp)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              {/* 4. RINGKASAN DISIPLIN BULAN INI */}
              <div className="summary-info-box" style={{ border: '0.75pt solid #000000', backgroundColor: '#f8fafc', padding: '3px 6px', fontSize: '7pt', marginTop: '6px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div><strong>Jumlah Pegawai:</strong> {summaries.length} Orang</div>
                <div><strong>Kumulatif Terlambat:</strong> {summaries.reduce((a, c) => a + c.totalTerlambatMenit, 0)} Menit</div>
                <div><strong>Kasus TAD/TAP:</strong> {summaries.reduce((a, c) => a + c.totalTAD + c.totalTAP, 0)} Kasus</div>
                <div><strong>Total Potongan Disiplin:</strong> {formatRupiah(summaries.reduce((a, c) => a + c.totalPotonganRp, 0))}</div>
              </div>

              {/* 5. TANDA TANGAN PENGESAHAN KEDINASAN (2 KOLOM RESMI TANPA BORDER) */}
              {includeSignatures && (
                <table className="signature-table" style={{ width: '100%', borderCollapse: 'collapse', border: 'none', marginTop: '14px', pageBreakInside: 'avoid', breakInside: 'avoid', tableLayout: 'fixed' }}>
                  <colgroup>
                    <col style={{ width: '50%' }} />
                    <col style={{ width: '50%' }} />
                  </colgroup>
                  <tbody>
                    <tr>
                      {/* Pihak 1: Verifikator */}
                      <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top', border: 'none', padding: '0 15px', fontSize: '8pt' }}>
                        <div>Mengetahui,</div>
                        <div style={{ fontWeight: 700 }}>{config.kopSurat.jabatanVerifikator}</div>
                        <div className="signature-space" style={{ height: '52px' }}></div>
                        <div style={{ fontWeight: 800, textDecoration: 'underline' }}>{config.kopSurat.namaVerifikator}</div>
                        <div style={{ fontFamily: 'Courier New, monospace', fontSize: '7.5pt' }}>NIP. {config.kopSurat.nipVerifikator}</div>
                      </td>

                      {/* Pihak 2: Kepala Satuan Kerja */}
                      <td style={{ width: '50%', textAlign: 'center', verticalAlign: 'top', border: 'none', padding: '0 15px', fontSize: '8pt' }}>
                        <div>{config.kopSurat.kotaSurat}, {config.kopSurat.tanggalSurat}</div>
                        <div style={{ fontWeight: 700 }}>Kepala {config.kopSurat.namaSekolah}</div>
                        <div className="signature-space" style={{ height: '52px' }}></div>
                        <div style={{ fontWeight: 800, textDecoration: 'underline' }}>{config.kopSurat.namaKepalaSekolah}</div>
                        <div style={{ fontSize: '7pt' }}>{config.kopSurat.pangkatKepalaSekolah}</div>
                        <div style={{ fontFamily: 'Courier New, monospace', fontSize: '7.5pt' }}>NIP. {config.kopSurat.nipKepalaSekolah}</div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              )}

              {/* 6. PEDOMAN MEMBACA KODE PRESENSI RESMI BKD */}
              {includeLegendInPrint && (
                <div className="legend-box" style={{ marginTop: '10px', paddingTop: '4px', borderTop: '0.75pt solid #000000', fontSize: '6.5pt', pageBreakInside: 'avoid', breakInside: 'avoid' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                    <strong style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                      PEDOMAN KODE REKAPITULASI PRESENSI BKD / PEMERINTAH PROVINSI:
                    </strong>
                    <span style={{ fontSize: '6pt', color: '#555' }}>
                      [H: Hadir] [T: Terlambat] [PC: Pulang Cepat] [DL: Dinas Luar] [S: Sakit] [CT: Cuti Tahunan] [I: Izin] [TD: Tidak Absen Datang] [TP: Tidak Absen Pulang] [A: Alpha] [L: Hari Libur / Akhir Pekan]
                    </span>
                  </div>
                  <div className="legend-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2px 4px' }}>
                    {ATTENDANCE_LEGEND_ITEMS.slice(0, 20).map((item) => (
                      <div key={item.code} style={{ display: 'flex', gap: '3px', lineHeight: '1.15' }}>
                        <span style={{ fontFamily: 'Courier New, monospace', fontWeight: 800, minWidth: '28px' }}>
                          [{item.code}]
                        </span>
                        <span style={{ color: '#222' }}>: {item.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
};
