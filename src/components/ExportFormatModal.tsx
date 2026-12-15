import React, { useState } from 'react';
import { 
  X, 
  Download, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  Table as TableIcon, 
  Users, 
  ShieldCheck, 
  Layers, 
  Sparkles,
  Info
} from 'lucide-react';
import { Employee, DailyAttendance, AttendanceConfig, BuktiIzinItem } from '../types/attendance';
import { 
  exportAttendanceToExcel, 
  exportAttendanceMatrixOnlyExcel, 
  exportAttendanceToCSV, 
  exportBuktiIzinExcel, 
  exportMasterEmployeesExcel 
} from '../utils/excelExport';

interface ExportFormatModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  selectedMonth: number;
  selectedYear: number;
  buktiList: BuktiIzinItem[];
}

export const ExportFormatModal: React.FC<ExportFormatModalProps> = ({
  isOpen,
  onClose,
  employees,
  attendanceMap,
  config,
  selectedMonth,
  selectedYear,
  buktiList,
}) => {
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);

  if (!isOpen) return null;

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  const monthName = monthNames[selectedMonth - 1];

  const handleDownload = (type: string, fn: () => void) => {
    fn();
    setDownloadSuccess(type);
    setTimeout(() => {
      setDownloadSuccess(null);
    }, 4000);
  };

  const exportOptions = [
    {
      id: 'excel-full',
      title: 'Excel Rekapitulasi Lengkap Standar BKD (.xlsx)',
      badge: 'Format Utama Resmi',
      badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-300',
      description: 'Memuat data lengkap pegawai, matriks presensi harian tanggal 1 s/d akhir bulan, total jam kerja, akumulasi keterlambatan menit, potongan TAD (0.7%), TAP (0.7%), Alpha (2%), dan kalkulasi TPP bersih.',
      icon: FileSpreadsheet,
      iconBg: 'bg-emerald-500/15 text-emerald-600',
      action: () => exportAttendanceToExcel(employees, attendanceMap, config, selectedYear, selectedMonth),
    },
    {
      id: 'excel-matrix',
      title: 'Excel Matriks Presensi Ringkas (.xlsx)',
      badge: 'Matriks Bersih',
      badgeColor: 'bg-sky-100 text-sky-800 border-sky-300',
      description: 'Format ringan berfokus pada data hadir: NIP, Nama, Unit Kerja, dan kolom tanggal 1 s/d akhir bulan berisi teks jam datang/pulang serta kode singkatan resmi (Y, T, PC, DL, S, dll) beserta Sheet Pedoman 41 Singkatan.',
      icon: TableIcon,
      iconBg: 'bg-sky-500/15 text-sky-600',
      action: () => exportAttendanceMatrixOnlyExcel(employees, attendanceMap, config, selectedYear, selectedMonth),
    },
    {
      id: 'excel-bukti',
      title: 'Excel Rekapitulasi Bukti Izin & SPTJM (.xlsx)',
      badge: `${buktiList.length} Berkas Bukti`,
      badgeColor: 'bg-purple-100 text-purple-800 border-purple-300',
      description: 'Laporan khusus bukti dukung dispensasi, lupa absen, force majeur, tugas lapangan, dan surat dokter. Lengkap dengan nomor surat SPTJM, status verifikasi pimpinan, dan keterangan kronologi.',
      icon: ShieldCheck,
      iconBg: 'bg-purple-500/15 text-purple-600',
      action: () => exportBuktiIzinExcel(buktiList, config),
    },
    {
      id: 'excel-master',
      title: 'Excel Master Data Pegawai (.xlsx)',
      badge: `${employees.length} Pegawai`,
      badgeColor: 'bg-amber-100 text-amber-800 border-amber-300',
      description: 'Basis data pegawai lengkap: NIP, Nama, Status (PNS/PPPK/PPPK PW/GTT/PTT), Jabatan, Golongan, Unit Kerja, Pola Jam Kerja, Nominal TPP Pokok, Email dinas, dan nomor telepon.',
      icon: Users,
      iconBg: 'bg-amber-500/15 text-amber-600',
      action: () => exportMasterEmployeesExcel(employees, config),
    },
    {
      id: 'csv-std',
      title: 'File CSV Standar Presensi (.csv)',
      badge: 'UTF-8 with BOM',
      badgeColor: 'bg-slate-100 text-slate-700 border-slate-300',
      description: 'Format data tabular teks universal berstandar UTF-8 dengan BOM (aman dibuka langsung di Excel Indonesia tanpa teks berantakan), kompatibel dengan Google Sheets & sistem database eksternal.',
      icon: FileText,
      iconBg: 'bg-slate-500/15 text-slate-700',
      action: () => exportAttendanceToCSV(employees, attendanceMap, config, selectedYear, selectedMonth),
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-slate-900 text-white p-4 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Pusat Unduhan & Format Ekspor
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
              <Download className="w-4 h-4 text-emerald-300" />
              Pilih Format Ekspor Data E-Presensi ({monthName} {selectedYear})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 space-y-3.5 overflow-y-auto flex-1">
          {downloadSuccess && (
            <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-center gap-2 animate-in fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>
                <strong>Berhasil Mengunduh:</strong> Berkas <em>{downloadSuccess}</em> telah disimpan ke perangkat Anda.
              </span>
            </div>
          )}

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-600 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p>
              Pilih format ekspor yang sesuai dengan kebutuhan pelaporan kedinasan Anda. Setiap file Excel telah dilengkapi dengan format nomor, header yang rapi, dan sheet kamus <strong>41 kode singkatan tabel</strong>.
            </p>
          </div>

          <div className="space-y-3">
            {exportOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <div
                  key={opt.id}
                  className="p-3.5 bg-white border border-slate-200 hover:border-emerald-400 rounded-xl transition-all hover:shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl ${opt.iconBg} flex items-center justify-center shrink-0`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-800 transition-colors">
                          {opt.title}
                        </h4>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${opt.badgeColor}`}>
                          {opt.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                        {opt.description}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDownload(opt.title, opt.action)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-emerald-700 text-white text-xs font-bold shrink-0 transition-colors cursor-pointer shadow-2xs self-end sm:self-center"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh File</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between shrink-0 text-xs text-slate-500">
          <span>Unit Kerja: <strong>{config.namaSubUnit}</strong></span>
          <button
            onClick={onClose}
            className="px-4 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 font-semibold rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
