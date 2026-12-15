import React, { useRef, useState } from 'react';
import { 
  X, 
  Download, 
  Upload, 
  RotateCcw, 
  Database, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { Employee, DailyAttendance, AttendanceConfig } from '../types/attendance';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  onRestore: (data: {
    employees: Employee[];
    attendanceMap: Record<string, Record<string, DailyAttendance>>;
    config: AttendanceConfig;
  }) => void;
  onResetToDefault: () => void;
}

export const BackupRestoreModal: React.FC<BackupRestoreModalProps> = ({
  isOpen,
  onClose,
  employees,
  attendanceMap,
  config,
  onRestore,
  onResetToDefault,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  if (!isOpen) return null;

  const handleDownloadBackup = () => {
    const backupData = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      config,
      employees,
      attendanceMap,
    };

    const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_Database_Presensi_${config.kodeUnitKerja}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);

    setStatusMsg({ type: 'success', text: 'Cadangan database (JSON) berhasil diunduh!' });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!parsed.employees || !parsed.attendanceMap) {
          throw new Error('Format file backup tidak valid.');
        }

        onRestore({
          employees: parsed.employees,
          attendanceMap: parsed.attendanceMap,
          config: parsed.config || config,
        });

        setStatusMsg({ type: 'success', text: 'Database berhasil dipulihkan dari file cadangan!' });
        setTimeout(() => {
          onClose();
        }, 1200);
      } catch (err) {
        setStatusMsg({ type: 'error', text: 'Gagal memulihkan file: Format JSON tidak sesuai.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white p-4 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Pencadangan & Pemulihan
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
              <Database className="w-4 h-4 text-emerald-300" />
              Kelola File Database Presensi
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {statusMsg && (
            <div className={`p-3 rounded-xl text-xs flex items-center gap-2 font-medium ${
              statusMsg.type === 'success' 
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-300' 
                : 'bg-rose-50 text-rose-800 border border-rose-300'
            }`}>
              {statusMsg.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              )}
              <span>{statusMsg.text}</span>
            </div>
          )}

          {/* 1. Unduh Backup */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <h4 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5 text-emerald-600" />
              Unduh Cadangan Database (JSON)
            </h4>
            <p className="text-[11px] text-slate-500 mb-2.5">
              Simpan seluruh data pegawai, rekap absensi harian, dan pengaturan ke file JSON lokal.
            </p>
            <button
              onClick={handleDownloadBackup}
              className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh File Cadangan (.json)</span>
            </button>
          </div>

          {/* 2. Pulihkan Backup */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl">
            <h4 className="text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-sky-600" />
              Pulihkan dari File Cadangan
            </h4>
            <p className="text-[11px] text-slate-500 mb-2.5">
              Muat kembali data dari file JSON cadangan yang pernah diunduh sebelumnya.
            </p>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileUpload}
              accept=".json"
              className="hidden"
            />
            <button
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2 px-3 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Pilih File Backup (.json)</span>
            </button>
          </div>

          {/* 3. Reset ke Data Bawaan E-Presensi */}
          <div className="p-3.5 bg-amber-50/50 border border-amber-200 rounded-xl">
            <h4 className="text-xs font-bold text-amber-900 mb-1 flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-amber-600" />
              Reset ke Data Bawaan (SMAN 9 Surabaya)
            </h4>
            <p className="text-[11px] text-amber-700 mb-2.5">
              Kembalikan ke data awal contoh terperinci sesuai format tangkapan layar (NIP 197811022022212013).
            </p>
            <button
              onClick={() => {
                if (confirm('Apakah Anda yakin ingin mengatur ulang data ke data awal?')) {
                  onResetToDefault();
                  setStatusMsg({ type: 'success', text: 'Database berhasil direset ke data contoh awal!' });
                  setTimeout(() => onClose(), 1200);
                }
              }}
              className="w-full py-2 px-3 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data Bawaan</span>
            </button>
          </div>
        </div>

        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
