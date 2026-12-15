import React, { useRef, useState } from 'react';
import { 
  X, 
  Upload, 
  Download, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight,
  Info,
  Layers,
  FileCheck,
  FileText,
  Table as TableIcon,
  Users,
  BookOpen,
  Sparkles,
  HelpCircle
} from 'lucide-react';
import { Employee, DailyAttendance, AttendanceConfig } from '../types/attendance';
import { 
  parseExcelOrCsvFile, 
  downloadComprehensiveSampleTemplate, 
  downloadBlankExcelTemplate, 
  downloadCsvTemplate, 
  downloadMasterEmployeeTemplate 
} from '../utils/excelExport';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
  existingEmployees?: Employee[];
  attendanceMap?: Record<string, Record<string, DailyAttendance>>;
  onImportComplete: (
    importedEmployees: Employee[],
    importedAttendanceMap: Record<string, Record<string, DailyAttendance>>,
    mode: 'replace' | 'merge'
  ) => void;
}

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  config,
  selectedMonth,
  selectedYear,
  existingEmployees = [],
  attendanceMap,
  onImportComplete,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'upload' | 'templates' | 'guidelines'>('upload');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<{
    employees: Employee[];
    attendanceMap: Record<string, Record<string, DailyAttendance>>;
    countEmployees: number;
    countRecords: number;
  } | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'merge'>('replace');

  if (!isOpen) return null;

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const monthName = monthNames[selectedMonth - 1];

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSelectedFile(file);
    setErrorMessage(null);
    setIsProcessing(true);

    try {
      const result = await parseExcelOrCsvFile(
        file,
        selectedYear,
        selectedMonth,
        config,
        existingEmployees
      );
      if (result.countEmployees === 0) {
        throw new Error('Tidak ada baris data pegawai yang valid ditemukan dalam file.');
      }
      setPreviewData(result);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || 'Gagal membaca file Excel. Pastikan format kolom sesuai.');
      setPreviewData(null);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleApplyImport = () => {
    if (!previewData) return;
    onImportComplete(previewData.employees, previewData.attendanceMap, importMode);
    onClose();
  };

  const triggerDownload = (name: string, fn: () => void) => {
    fn();
    setDownloadNotice(name);
    setTimeout(() => {
      setDownloadNotice(null);
    }, 4500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-4 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Integrasi Data Spreadsheet
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
              <FileSpreadsheet className="w-4 h-4 text-emerald-300" />
              Impor & Pusat Template File Presensi
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="bg-slate-100 border-b border-slate-200 px-4 flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab('upload')}
            className={`py-2.5 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'upload'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Unggah & Impor File</span>
          </button>

          <button
            onClick={() => setActiveTab('templates')}
            className={`py-2.5 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'templates'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Download className="w-3.5 h-3.5 text-emerald-600" />
            <span>Unduh Template Siap Pakai</span>
            <span className="bg-emerald-100 text-emerald-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold">
              4 File
            </span>
          </button>

          <button
            onClick={() => setActiveTab('guidelines')}
            className={`py-2.5 px-3.5 text-xs font-bold border-b-2 flex items-center gap-1.5 transition-colors cursor-pointer ${
              activeTab === 'guidelines'
                ? 'border-emerald-600 text-emerald-800 bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Format Kolom & Validasi</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Toast Download Notice */}
          {downloadNotice && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Berhasil Mengunduh:</strong> Berkas <em>{downloadNotice}</em> telah diunduh ke komputer Anda.
              </span>
            </div>
          )}

          {/* TAB 1: UPLOAD FILE */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              {/* Quick Template Callout */}
              <div className="p-3.5 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-600" />
                    Belum memiliki template yang sesuai?
                  </div>
                  <p className="text-[11px] text-emerald-700 mt-0.5">
                    Unduh template resmi dengan Sheet Pedoman 41 Singkatan & contoh 11 pegawai nyata.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab('templates')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-xs shrink-0 transition-colors cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Pilih Template</span>
                </button>
              </div>

              {/* Upload Drop Zone */}
              <div className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 text-center transition-colors bg-slate-50/50">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".xlsx, .xls, .csv"
                  className="hidden"
                />
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-2 shadow-xs">
                  <Upload className="w-6 h-6" />
                </div>
                <div className="text-xs font-bold text-slate-800">
                  {selectedFile ? selectedFile.name : 'Pilih File Excel (.xlsx, .xls) atau .csv'}
                </div>
                <p className="text-[11px] text-slate-500 mt-1 max-w-sm mx-auto">
                  Sistem otomatis mendeteksi kolom NIP, Nama, Status, serta riwayat harian tanggal 1 s/d 31 {monthName} {selectedYear}.
                </p>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="mt-3 px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  {selectedFile ? 'Ganti File Lain' : 'Cari File di Komputer'}
                </button>
              </div>

              {/* Error Notice */}
              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong>Gagal Membaca File:</strong> {errorMessage}
                  </div>
                </div>
              )}

              {/* Preview Details */}
              {previewData && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 animate-in fade-in">
                  <div className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    File Berhasil Dianalisis & Terbaca dengan Sempurna!
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-500 block uppercase font-medium">Jumlah Pegawai</span>
                      <span className="text-base font-bold text-slate-800">{previewData.countEmployees} Orang</span>
                    </div>
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                      <span className="text-[10px] text-slate-500 block uppercase font-medium">Log Kehadiran Terbaca</span>
                      <span className="text-base font-bold text-emerald-700">{previewData.countRecords} Catatan</span>
                    </div>
                  </div>

                  {/* Sample names preview */}
                  <div className="bg-white p-2.5 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-500 font-semibold uppercase block mb-1">
                      Contoh Pegawai Terbaca:
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {previewData.employees.slice(0, 5).map((emp) => (
                        <span key={emp.id} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded border border-slate-200">
                          {emp.nama} ({emp.nip})
                        </span>
                      ))}
                      {previewData.employees.length > 5 && (
                        <span className="text-[11px] text-slate-400 self-center">
                          +{previewData.employees.length - 5} lainnya
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Import Mode Selection */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Pilihan Metode Penyimpanan ke Database:
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className={`p-2.5 rounded-lg border text-xs cursor-pointer flex items-center gap-2 ${
                        importMode === 'replace'
                          ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}>
                        <input
                          type="radio"
                          name="importMode"
                          value="replace"
                          checked={importMode === 'replace'}
                          onChange={() => setImportMode('replace')}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <span className="block font-bold">Gantikan Data Lama</span>
                          <span className="text-[10px] text-slate-500">Reset presensi bulan ini dengan isi file</span>
                        </div>
                      </label>

                      <label className={`p-2.5 rounded-lg border text-xs cursor-pointer flex items-center gap-2 ${
                        importMode === 'merge'
                          ? 'border-emerald-600 bg-emerald-50/50 text-emerald-950 font-semibold'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}>
                        <input
                          type="radio"
                          name="importMode"
                          value="merge"
                          checked={importMode === 'merge'}
                          onChange={() => setImportMode('merge')}
                          className="text-emerald-600 focus:ring-emerald-500"
                        />
                        <div>
                          <span className="block font-bold">Gabungkan (Merge)</span>
                          <span className="text-[10px] text-slate-500">Update data tanpa menghapus yang ada</span>
                        </div>
                      </label>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: TEMPLATE DOWNLOAD CENTER */}
          {activeTab === 'templates' && (
            <div className="space-y-3.5">
              <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2">
                <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <p>
                  Pilih dan unduh template file yang paling cocok untuk pengisian presensi Anda. Seluruh file Excel telah dilengkapi dengan <strong>Sheet Panduan 41 Kode Singkatan</strong> dan <strong>Sheet Petunjuk Pengisian</strong>.
                </p>
              </div>

              {/* Template Cards */}
              <div className="space-y-3">
                {/* 1. Template Contoh Lengkap 11 Pegawai */}
                <div className="p-3.5 bg-white border border-emerald-300 rounded-xl hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                      <FileSpreadsheet className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-slate-900">
                          Template Excel Berisi Contoh 11 Pegawai SMAN 9 (.xlsx)
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                          Sangat Direkomendasikan
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Memuat 3 Sheet: <strong>DATA_PRESENSI</strong> (terisi 11 pegawai resmi dengan berbagai contoh nyata: Hadir, Terlambat, Lupa Absen, Force Majeur, Dinas Luar, Sakit), <strong>KODE_SINGKATAN_41</strong>, dan <strong>PETUNJUK_PENGISIAN</strong>.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => triggerDownload('Template Contoh 11 Pegawai', () => downloadComprehensiveSampleTemplate(config, selectedYear, selectedMonth, existingEmployees, attendanceMap))}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs self-end sm:self-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Template Contoh</span>
                  </button>
                </div>

                {/* 2. Template Kosong Siap Isi */}
                <div className="p-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center shrink-0">
                      <TableIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-slate-900">
                          Template Excel Kosong Siap Isi (.xlsx)
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 border border-sky-300">
                          Form Bersih
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Header kolom tanggal 1 s/d {monthName} {selectedYear} telah terpasang rapi dengan 5 baris template kosong siap diisi langsung oleh staf kepegawaian sekolah.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => triggerDownload('Template Kosong Siap Isi', () => downloadBlankExcelTemplate(config, selectedYear, selectedMonth))}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs self-end sm:self-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Template Kosong</span>
                  </button>
                </div>

                {/* 3. Template Format CSV */}
                <div className="p-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-slate-900">
                          Template Format CSV Standar (.csv)
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-300">
                          Format Universal UTF-8
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Format file CSV berstandar UTF-8 dengan BOM (aman dibuka di Excel Indonesia), cocok untuk Google Sheets, LibreOffice, atau sistem integrasi otomatis.
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => triggerDownload('Template Format CSV', () => downloadCsvTemplate(config, selectedYear, selectedMonth))}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs self-end sm:self-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Template CSV</span>
                  </button>
                </div>

                {/* 4. Template Master Data Pegawai */}
                <div className="p-3.5 bg-white border border-slate-200 hover:border-slate-300 rounded-xl hover:shadow-xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                      <Users className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-slate-900">
                          Template Impor Master Data Pegawai (.xlsx)
                        </h4>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                          Master Pegawai
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        Template khusus untuk menambah atau memperbarui profil pegawai lengkap (NIP, Nama, Jabatan, Golongan, Unit Kerja, Jam Kerja, dan TPP Nominal).
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => triggerDownload('Template Master Pegawai', () => downloadMasterEmployeeTemplate(config))}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs self-end sm:self-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Template Pegawai</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: GUIDELINES & VALIDATION */}
          {activeTab === 'guidelines' && (
            <div className="space-y-3.5 text-xs text-slate-700">
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  1. Struktur Kolom Wajib pada Baris Header:
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 font-mono text-[11px]">
                  <div className="bg-white p-2 rounded border border-slate-200"><strong className="text-emerald-700">No</strong> : Nomor urut</div>
                  <div className="bg-white p-2 rounded border border-slate-200"><strong className="text-emerald-700">NIP</strong> : NIP Pegawai</div>
                  <div className="bg-white p-2 rounded border border-slate-200"><strong className="text-emerald-700">Nama</strong> : Nama lengkap</div>
                  <div className="bg-white p-2 rounded border border-slate-200"><strong className="text-emerald-700">Status</strong> : PNS/PPPK/PPPK PW/GTT/PTT</div>
                  <div className="bg-white p-2 rounded border border-slate-200"><strong className="text-emerald-700">Unit Kerja</strong> : Instansi</div>
                  <div className="bg-white p-2 rounded border border-slate-200"><strong className="text-emerald-700">Jam Kerja</strong> : Pola dinas</div>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  2. Format Header Kolom Tanggal yang Didukung Otomatis:
                </h4>
                <p className="text-[11px] text-slate-600">
                  Sistem sangat fleksibel dan dapat mengenali berbagai format penamaan kolom tanggal:
                </p>
                <div className="flex flex-wrap gap-1.5 font-mono text-[10px]">
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">1/9/26 ... 30/9/26</span>
                  <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded">01/09/2026</span>
                  <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded">2026-09-01</span>
                  <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded">Tgl 1 ... Tgl 31</span>
                  <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded">1 ... 31</span>
                </div>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 flex items-center gap-1.5 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  3. Format Pengisian Nilai Sel Presensi Harian:
                </h4>
                <div className="space-y-1.5 text-[11px] text-slate-600">
                  <p>• <strong>Log Lengkap:</strong> <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">datang: 06:01 pulang: 15:35 SEKOLAH 5 HARI_DIKDIK</code></p>
                  <p>• <strong>Format Jam Singkat:</strong> <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">06:05</code> atau rentang <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">06:00 - 15:35</code></p>
                  <p>• <strong>Kode Singkatan Resmi (41 Kode):</strong> Langsung ketik kode seperti <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">Y</code> (Hadir/Libur), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">T</code> (Terlambat), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">PC</code> (Pulang Cepat), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">LA</code> (Lupa Absen Masuk+Pulang), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">KFM-S</code> (Force Majeur Setengah Hari), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">DL</code> (Dinas Luar), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">S</code> (Sakit), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">CT</code> (Cuti Tahunan), <code className="bg-slate-200 px-1 py-0.5 rounded font-mono text-slate-800">X</code> (Alpha).</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between shrink-0">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>

          {activeTab === 'upload' && (
            <button
              onClick={handleApplyImport}
              disabled={!previewData || isProcessing}
              className={`inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg shadow-xs transition-colors cursor-pointer ${
                previewData && !isProcessing
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-slate-300 text-slate-500 cursor-not-allowed'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Terapkan ke Database Presensi</span>
            </button>
          )}

          {activeTab === 'templates' && (
            <button
              onClick={() => setActiveTab('upload')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Sudah Isi? Unggah Sekarang</span>
            </button>
          )}

          {activeTab === 'guidelines' && (
            <button
              onClick={() => setActiveTab('templates')}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Template Sekarang</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
