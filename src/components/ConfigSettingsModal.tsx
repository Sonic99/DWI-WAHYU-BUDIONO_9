import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Check, 
  Settings, 
  Building, 
  Clock, 
  Percent, 
  FileText,
  Upload,
  Image as ImageIcon,
  RotateCcw,
  Sparkles,
  Eye,
  Calendar,
  AlertCircle,
  Plus,
  Trash2,
  Edit3,
  Search,
  Filter,
  CalendarDays,
  ShieldCheck,
  CheckCircle2,
  CalendarOff,
  UserCheck,
  User
} from 'lucide-react';
import { AttendanceConfig, KopSuratConfig, HolidayItem, HolidayType, Employee } from '../types/attendance';
import { KopLogoRenderer } from './Logos';
import { getCurrentIndonesianTime } from '../utils/attendanceCalculations';
import { DEFAULT_HOLIDAYS } from '../data/initialData';
import { 
  DAFTAR_PANGKAT_PNS, 
  DAFTAR_JABATAN_VERIFIKATOR, 
  findPangkatPnsByGolongan 
} from '../data/pangkatPnsData';

interface ConfigSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: AttendanceConfig;
  onSaveConfig: (newConfig: AttendanceConfig) => void;
  initialTab?: 'jam' | 'holidays' | 'kop' | 'potongan';
  employees?: Employee[];
}

export const ConfigSettingsModal: React.FC<ConfigSettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSaveConfig,
  initialTab = 'holidays',
  employees = [],
}) => {
  const [formData, setFormData] = useState<AttendanceConfig>({ ...config });
  const [activeTab, setActiveTab] = useState<'jam' | 'holidays' | 'kop' | 'potongan'>(initialTab);
  const [currentTime, setCurrentTime] = useState<string>('');
  const logoKiriInputRef = useRef<HTMLInputElement>(null);
  const logoKananInputRef = useRef<HTMLInputElement>(null);

  // Holiday Management State
  const [holidaySearch, setHolidaySearch] = useState<string>('');
  const [holidayFilterType, setHolidayFilterType] = useState<'ALL' | 'NASIONAL' | 'INSTITUSIONAL'>('ALL');
  const [isFormOpen, setIsFormOpen] = useState<boolean>(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formDate, setFormDate] = useState<string>('2026-09-01');
  const [formType, setFormType] = useState<HolidayType>('NASIONAL');
  const [formName, setFormName] = useState<string>('');
  const [formDescription, setFormDescription] = useState<string>('');

  // Update real-time Indonesian date & time
  useEffect(() => {
    const updateTime = () => {
      const res = getCurrentIndonesianTime(formData.zonaWaktu || 'WIB');
      setCurrentTime(`${res.dateStr} pukul ${res.timeStr} ${formData.zonaWaktu || 'WIB'}`);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, [formData.zonaWaktu]);

  useEffect(() => {
    setFormData({ 
      ...config,
      holidays: config.holidays && Array.isArray(config.holidays) && config.holidays.length > 0
        ? [...config.holidays]
        : [...DEFAULT_HOLIDAYS]
    });
  }, [config, isOpen]);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveConfig(formData);
    onClose();
  };

  // Preset Jam Kerja Kedinasan
  const applyPreset = (type: 'sekolah5' | 'dinas5' | 'sekolah6') => {
    if (type === 'sekolah5') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '06:45',
        defaultJamPulang: '15:30',
        defaultJamPulangJumat: '15:00',
        jamBukaMasuk: '05:30',
        jamTutupMasuk: '11:00',
        jamBukaPulang: '14:00',
        jamTutupPulang: '19:00',
        toleransiKeterlambatanMenit: 0,
      }));
    } else if (type === 'dinas5') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '07:30',
        defaultJamPulang: '16:00',
        defaultJamPulangJumat: '15:30',
        jamBukaMasuk: '06:00',
        jamTutupMasuk: '11:30',
        jamBukaPulang: '15:00',
        jamTutupPulang: '20:00',
        toleransiKeterlambatanMenit: 15,
      }));
    } else if (type === 'sekolah6') {
      setFormData(prev => ({
        ...prev,
        defaultJamMasuk: '07:00',
        defaultJamPulang: '13:30',
        defaultJamPulangJumat: '11:30',
        jamBukaMasuk: '06:00',
        jamTutupMasuk: '10:30',
        jamBukaPulang: '12:00',
        jamTutupPulang: '17:00',
        toleransiKeterlambatanMenit: 0,
      }));
    }
  };

  // Upload Logo Handler
  const handleUploadLogoKiri = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormData(prev => ({
            ...prev,
            kopSurat: {
              ...prev.kopSurat,
              logoPreset: 'custom',
              logoUrl: reader.result as string,
            }
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadLogoKanan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setFormData(prev => ({
            ...prev,
            kopSurat: {
              ...prev.kopSurat,
              logoKananPreset: 'custom',
              logoKananUrl: reader.result as string,
            }
          }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectKepalaSekolah = (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    const pInfo = findPangkatPnsByGolongan(emp.golongan);
    const pLabel = pInfo ? `${pInfo.pangkat} (${pInfo.golongan})` : (emp.golongan ? `Golongan ${emp.golongan}` : '');
    setFormData(prev => ({
      ...prev,
      kopSurat: {
        ...prev.kopSurat,
        namaKepalaSekolah: emp.nama,
        nipKepalaSekolah: emp.nip,
        pangkatKepalaSekolah: pLabel || prev.kopSurat.pangkatKepalaSekolah,
      }
    }));
  };

  const handleSelectVerifikator = (empId: string) => {
    const emp = employees.find(e => e.id === empId);
    if (!emp) return;
    setFormData(prev => ({
      ...prev,
      kopSurat: {
        ...prev.kopSurat,
        namaVerifikator: emp.nama,
        nipVerifikator: emp.nip,
        jabatanVerifikator: emp.jabatan || 'Kepala Tata Usaha / Pengelola Kepegawaian',
      }
    }));
  };

  // Holiday CRUD Handlers
  const allHolidays = formData.holidays || [];
  const nasionalCount = allHolidays.filter(h => h.type === 'NASIONAL').length;
  const institusionalCount = allHolidays.filter(h => h.type === 'INSTITUSIONAL').length;

  const filteredHolidays = allHolidays
    .filter(h => {
      const matchesType = holidayFilterType === 'ALL' || h.type === holidayFilterType;
      const q = holidaySearch.toLowerCase().trim();
      const matchesSearch = !q || 
        h.name.toLowerCase().includes(q) || 
        h.date.includes(q) || 
        (h.description && h.description.toLowerCase().includes(q));
      return matchesType && matchesSearch;
    })
    .sort((a, b) => a.date.localeCompare(b.date));

  const handleOpenAddHoliday = () => {
    setEditingId(null);
    setFormDate('2026-09-01');
    setFormType('NASIONAL');
    setFormName('');
    setFormDescription('');
    setIsFormOpen(true);
  };

  const handleEditHoliday = (holiday: HolidayItem) => {
    setEditingId(holiday.id);
    setFormDate(holiday.date);
    setFormType(holiday.type);
    setFormName(holiday.name);
    setFormDescription(holiday.description || '');
    setIsFormOpen(true);
  };

  const handleCancelForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleSaveHoliday = () => {
    if (!formDate || !formName.trim()) {
      alert('Mohon isi tanggal dan nama hari libur.');
      return;
    }

    setFormData(prev => {
      const currentList = prev.holidays ? [...prev.holidays] : [];
      let updatedList: HolidayItem[];

      if (editingId) {
        updatedList = currentList.map(h => 
          h.id === editingId 
            ? {
                ...h,
                date: formDate,
                type: formType,
                name: formName.trim(),
                description: formDescription.trim(),
              }
            : h
        );
      } else {
        const newHol: HolidayItem = {
          id: `hol-${Date.now()}`,
          date: formDate,
          type: formType,
          name: formName.trim(),
          description: formDescription.trim(),
        };
        updatedList = [...currentList, newHol];
      }

      updatedList.sort((a, b) => a.date.localeCompare(b.date));
      return {
        ...prev,
        holidays: updatedList,
      };
    });

    setIsFormOpen(false);
    setEditingId(null);
  };

  const handleDeleteHoliday = (id: string) => {
    setFormData(prev => ({
      ...prev,
      holidays: (prev.holidays || []).filter(h => h.id !== id),
    }));
  };

  const handleResetToDefaultHolidays = () => {
    setFormData(prev => ({
      ...prev,
      holidays: [...DEFAULT_HOLIDAYS],
    }));
  };

  const handleClearAllHolidays = () => {
    if (confirm('Yakin ingin mengosongkan seluruh daftar hari libur?')) {
      setFormData(prev => ({
        ...prev,
        holidays: [],
      }));
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-3xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 text-white p-4 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Konfigurasi Standar E-Presensi & Kedinasan
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
              <Settings className="w-4 h-4 text-emerald-400" />
              Pengaturan Aturan, Hari Libur & KOP Surat
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Real-time DateTime Wilayah Indonesia Indicator Bar */}
        <div className="bg-emerald-50 border-b border-emerald-200 px-4 py-2.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-emerald-700 text-white flex items-center justify-center shrink-0">
              <Clock className="w-3.5 h-3.5" />
            </div>
            <div className="text-xs font-semibold text-slate-800">
              <span className="text-slate-500 mr-1.5">Waktu Presensi:</span>
              <strong className="font-mono text-emerald-950">{currentTime || 'Memuat waktu...'}</strong>
            </div>
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-center">
            <span className="text-[11px] font-semibold text-slate-600">Zona:</span>
            <select
              value={formData.zonaWaktu || 'WIB'}
              onChange={(e) => setFormData({ ...formData, zonaWaktu: e.target.value as any })}
              className="bg-white border border-emerald-400 rounded-md px-2 py-0.5 text-xs font-bold text-emerald-900 shadow-2xs focus:ring-2 focus:ring-emerald-500"
            >
              <option value="WIB">WIB (UTC+7)</option>
              <option value="WITA">WITA (UTC+8)</option>
              <option value="WIT">WIT (UTC+9)</option>
            </select>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-slate-100 p-1.5 border-b border-slate-200 overflow-x-auto shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('holidays')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'holidays'
                ? 'bg-rose-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span>Hari Libur ({allHolidays.length})</span>
            <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold ${
              activeTab === 'holidays' ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-900'
            }`}>
              Nas & Inst
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('jam')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'jam'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Jam Kerja & Toleransi</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('kop')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'kop'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>KOP Surat & Pejabat</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('potongan')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'potongan'
                ? 'bg-emerald-700 text-white shadow-xs'
                : 'text-slate-700 hover:bg-slate-200 hover:text-slate-900'
            }`}
          >
            <Percent className="w-3.5 h-3.5" />
            <span>Sanksi Potongan TPP</span>
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* TAB 1: HARI LIBUR NASIONAL & INSTITUSIONAL */}
          {activeTab === 'holidays' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Explanation Callout Banner */}
              <div className="bg-gradient-to-r from-rose-50 via-red-50 to-amber-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-3 shadow-2xs">
                <div className="w-9 h-9 rounded-xl bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-xs font-bold text-rose-950">
                      Penetapan Hari Libur Nasional & Libur Institusional Sekolah
                    </h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-200 text-rose-900 border border-rose-300">
                      Otomatis Non-Kerja
                    </span>
                  </div>
                  <p className="text-[11px] text-rose-900/90 mt-1 leading-relaxed">
                    Setiap tanggal yang terdaftar di bawah secara otomatis ditetapkan sebagai <strong>hari non-kerja</strong> pada matriks presensi harian, <strong>dikurangkan dari total Hari Kerja Efektif (HK)</strong>, dan <strong>tidak dikenakan denda potongan keterlambatan maupun Alpha</strong> pada perhitungan TPP.
                  </p>
                </div>
              </div>

              {/* Toolbar: Stats Badges, Filter Buttons & Action Buttons */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
                {/* Filter Buttons */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setHolidayFilterType('ALL')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border ${
                      holidayFilterType === 'ALL'
                        ? 'bg-slate-800 text-white border-slate-900 shadow-2xs'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    Semua ({allHolidays.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setHolidayFilterType('NASIONAL')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border flex items-center gap-1 ${
                      holidayFilterType === 'NASIONAL'
                        ? 'bg-rose-600 text-white border-rose-700 shadow-2xs'
                        : 'bg-rose-50 text-rose-800 border-rose-300 hover:bg-rose-100'
                    }`}
                  >
                    <span>🔴 Nasional</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-rose-200 text-rose-900 text-[10px]">
                      {nasionalCount}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setHolidayFilterType('INSTITUSIONAL')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer border flex items-center gap-1 ${
                      holidayFilterType === 'INSTITUSIONAL'
                        ? 'bg-indigo-600 text-white border-indigo-700 shadow-2xs'
                        : 'bg-indigo-50 text-indigo-800 border-indigo-300 hover:bg-indigo-100'
                    }`}
                  >
                    <span>🏛️ Institusional</span>
                    <span className="px-1.5 py-0.2 rounded-full bg-indigo-200 text-indigo-900 text-[10px]">
                      {institusionalCount}
                    </span>
                  </button>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                  <button
                    type="button"
                    onClick={handleOpenAddHoliday}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah Hari Libur</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetToDefaultHolidays}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold transition-colors cursor-pointer"
                    title="Muat Ulang Kalender Hari Libur Resmi 2026 (SKB 3 Menteri + SMAN 9 Surabaya)"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                    <span>Standar 2026</span>
                  </button>
                </div>
              </div>

              {/* Add / Edit Form Panel */}
              {isFormOpen && (
                <div className="bg-emerald-50/50 p-4 rounded-xl border-2 border-emerald-500 shadow-md animate-in fade-in slide-in-from-top-2 duration-150 space-y-3">
                  <div className="flex items-center justify-between border-b border-emerald-200 pb-2">
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-emerald-700" />
                      <span>{editingId ? 'Ubah Rincian Hari Libur' : 'Definisikan Hari Libur Baru'}</span>
                    </h4>
                    <button
                      type="button"
                      onClick={handleCancelForm}
                      className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-800 mb-1">
                        Tanggal Libur *
                      </label>
                      <input
                        type="date"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="w-full text-xs font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-800 mb-1">
                        Kategori Hari Libur *
                      </label>
                      <select
                        value={formType}
                        onChange={(e) => setFormType(e.target.value as HolidayType)}
                        className="w-full text-xs font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="NASIONAL">🔴 Hari Libur Nasional (SKB 3 Menteri)</option>
                        <option value="INSTITUSIONAL">🏛️ Hari Libur Institusional (Sekolah / Dinas)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-slate-800 mb-1">
                        Nama Hari Libur *
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: Maulid Nabi Muhammad SAW atau HUT Sekolah"
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full text-xs font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                    </div>

                    <div className="sm:col-span-3">
                      <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                        Keterangan / Dasar Penetapan / Dispensasi (Opsional)
                      </label>
                      <input
                        type="text"
                        placeholder="Contoh: SKB 3 Menteri No. 1022 / SK Kepala Sekolah No. 421.3 atau Dispensasi Dies Natalis"
                        value={formDescription}
                        onChange={(e) => setFormDescription(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-2 border-t border-emerald-200">
                    <button
                      type="button"
                      onClick={handleCancelForm}
                      className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-200 rounded-lg cursor-pointer"
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveHoliday}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg shadow-2xs transition-colors cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan Hari Libur'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Search Box */}
              <div className="flex items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Cari nama hari libur, tanggal (YYYY-MM-DD), atau keterangan..."
                    value={holidaySearch}
                    onChange={(e) => setHolidaySearch(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
                <div className="text-[11px] text-slate-500 font-medium whitespace-nowrap">
                  Menampilkan <strong>{filteredHolidays.length}</strong> dari {allHolidays.length} libur
                </div>
              </div>

              {/* Holiday List Cards */}
              <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-200 max-h-[380px] overflow-y-auto bg-white shadow-2xs">
                {filteredHolidays.length === 0 ? (
                  <div className="p-8 text-center text-slate-500">
                    <CalendarOff className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-medium">Tidak ada hari libur yang cocok dengan pencarian.</p>
                    <button
                      type="button"
                      onClick={handleResetToDefaultHolidays}
                      className="mt-2 text-xs text-emerald-700 font-bold hover:underline cursor-pointer"
                    >
                      Muat Kembali Daftar Standar Libur 2026
                    </button>
                  </div>
                ) : (
                  filteredHolidays.map((holiday) => {
                    const dateObj = new Date(holiday.date);
                    const dayName = !isNaN(dateObj.getTime())
                      ? dateObj.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
                      : holiday.date;

                    return (
                      <div
                        key={holiday.id}
                        className="p-3 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 font-bold text-xs ${
                            holiday.type === 'NASIONAL'
                              ? 'bg-rose-100 text-rose-800 border border-rose-300'
                              : 'bg-indigo-100 text-indigo-800 border border-indigo-300'
                          }`}>
                            {holiday.type === 'NASIONAL' ? 'NAS' : 'INST'}
                          </div>

                          <div>
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-900">{holiday.name}</span>
                              <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                                holiday.type === 'NASIONAL'
                                  ? 'bg-rose-50 text-rose-800 border-rose-300'
                                  : 'bg-indigo-50 text-indigo-800 border-indigo-300'
                              }`}>
                                {holiday.type === 'NASIONAL' ? '🔴 Libur Nasional' : '🏛️ Libur Institusional'}
                              </span>
                            </div>

                            <div className="text-[11px] font-medium text-slate-700 flex items-center gap-2 mt-0.5">
                              <span className="font-mono text-slate-600 font-bold">{holiday.date}</span>
                              <span className="text-slate-400">•</span>
                              <span className="text-slate-800 font-medium">{dayName}</span>
                            </div>

                            {holiday.description && (
                              <p className="text-[10px] text-slate-500 italic mt-0.5">
                                {holiday.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleEditHoliday(holiday)}
                            className="p-1.5 text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                            title="Ubah rincian hari libur ini"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteHoliday(holiday.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                            title="Hapus hari libur ini"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* TAB 2: JAM KERJA & TOLERANSI */}
          {activeTab === 'jam' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 text-emerald-900">
                    <Clock className="w-4 h-4 text-emerald-700" />
                    Pengaturan Jam Datang & Jam Pulang Kerja
                  </div>

                  {/* Quick Presets */}
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-medium text-slate-500 mr-1">Preset Cepat:</span>
                    <button
                      type="button"
                      onClick={() => applyPreset('sekolah5')}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 hover:bg-emerald-200 text-emerald-800 border border-emerald-300 transition-colors cursor-pointer"
                    >
                      Sekolah 5 Hari
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset('dinas5')}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sky-100 hover:bg-sky-200 text-sky-800 border border-sky-300 transition-colors cursor-pointer"
                    >
                      Dinas / BKD
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset('sekolah6')}
                      className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-100 hover:bg-amber-200 text-amber-800 border border-amber-300 transition-colors cursor-pointer"
                    >
                      Sekolah 6 Hari
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Jam Masuk (Batas Datang Tepat Waktu) *
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        value={formData.defaultJamMasuk}
                        onChange={(e) => setFormData({ ...formData, defaultJamMasuk: e.target.value })}
                        className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded border border-emerald-300">
                        {formData.zonaWaktu}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Jam Pulang Reguler (Senin - Kamis) *
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        value={formData.defaultJamPulang}
                        onChange={(e) => setFormData({ ...formData, defaultJamPulang: e.target.value })}
                        className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded border border-emerald-300">
                        {formData.zonaWaktu}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-800 mb-1">
                      Jam Pulang Khusus Jumat *
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        value={formData.defaultJamPulangJumat || '15:00'}
                        onChange={(e) => setFormData({ ...formData, defaultJamPulangJumat: e.target.value })}
                        className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                        required
                      />
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-100 px-2 py-1 rounded border border-emerald-300">
                        {formData.zonaWaktu}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <div className="text-[11px] font-semibold text-slate-700 mb-1 flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                    Toleransi Keterlambatan Tanpa Denda:
                  </div>
                  <div className="flex items-center gap-2 max-w-xs">
                    <input
                      type="number"
                      min="0"
                      max="60"
                      value={formData.toleransiKeterlambatanMenit}
                      onChange={(e) => setFormData({ ...formData, toleransiKeterlambatanMenit: Number(e.target.value) })}
                      className="w-24 text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-xs font-semibold text-slate-700">menit</span>
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">
                    Keterlambatan di bawah toleransi ini tidak akan dikenakan sanksi pemotongan nominal TPP.
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: KOP SURAT & LOGO */}
          {activeTab === 'kop' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              {/* Logo Settings */}
              <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 text-emerald-900">
                  <Building className="w-4 h-4 text-emerald-700" />
                  Logo Instansi & KOP Surat Resmi
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Logo Kiri */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">1. Logo Primer (Sebelah Kiri)</span>
                        <span className="text-[10px] text-slate-500">Logo Pemprov / Kemdikbud / Utama</span>
                      </div>
                      <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 shadow-inner shrink-0">
                        <KopLogoRenderer preset={formData.kopSurat.logoPreset} customUrl={formData.kopSurat.logoUrl} className="w-10 h-10" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                        Pilihan Preset Logo / Kustom:
                      </label>
                      <select
                        value={formData.kopSurat.logoPreset}
                        onChange={(e) => setFormData({
                          ...formData,
                          kopSurat: { ...formData.kopSurat, logoPreset: e.target.value as any }
                        })}
                        className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="jatim">Logo Provinsi Jawa Timur (Resmi)</option>
                        <option value="tutwuri">Logo Tut Wuri Handayani (Kemdikbud)</option>
                        <option value="garuda">Logo Garuda Pancasila</option>
                        <option value="kemenag">Logo Kementerian Agama (Ikhlas Beramal)</option>
                        <option value="korpri">Logo Korpri ASN Republik Indonesia</option>
                        <option value="sekolah">Logo SMAN 9 Surabaya</option>
                        <option value="custom">📁 Upload Gambar / Masukkan URL Sendiri</option>
                        <option value="none">Tanpa Logo (Kosongkan)</option>
                      </select>
                    </div>

                    {formData.kopSurat.logoPreset === 'custom' && (
                      <div className="space-y-2 pt-1 border-t border-slate-100 animate-in fade-in duration-100">
                        <div>
                          <label className="block text-[10px] font-semibold text-emerald-800 mb-1 flex items-center gap-1">
                            <Upload className="w-3 h-3 text-emerald-600" />
                            <span>Unggah Berkas Gambar (PNG / JPG / SVG):</span>
                          </label>
                          <input
                            type="file"
                            ref={logoKiriInputRef}
                            onChange={handleUploadLogoKiri}
                            accept="image/*"
                            className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                            Atau Tautan / URL Gambar Web:
                          </label>
                          <input
                            type="text"
                            placeholder="https://contoh.com/logo-sekolah.png"
                            value={formData.kopSurat.logoUrl || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              kopSurat: { ...formData.kopSurat, logoUrl: e.target.value }
                            })}
                            className="w-full text-xs bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800"
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Logo Kanan */}
                  <div className="bg-white p-3.5 rounded-xl border border-slate-200 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                      <div>
                        <span className="text-xs font-bold text-slate-800 block">2. Logo Sekunder (Sebelah Kanan)</span>
                        <span className="text-[10px] text-slate-500">Logo Sekolah / Satuan Pendidikan</span>
                      </div>
                      <div className="w-12 h-12 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center p-1 shadow-inner shrink-0">
                        <KopLogoRenderer preset={formData.kopSurat.logoKananPreset || 'sekolah'} customUrl={formData.kopSurat.logoKananUrl} className="w-10 h-10" />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-600 mb-1">
                        Pilihan Preset Logo / Kustom:
                      </label>
                      <select
                        value={formData.kopSurat.logoKananPreset || 'sekolah'}
                        onChange={(e) => setFormData({
                          ...formData,
                          kopSurat: { ...formData.kopSurat, logoKananPreset: e.target.value as any }
                        })}
                        className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                      >
                        <option value="sekolah">Logo SMAN 9 Surabaya</option>
                        <option value="tutwuri">Logo Tut Wuri Handayani (Kemdikbud)</option>
                        <option value="garuda">Logo Garuda Pancasila</option>
                        <option value="kemenag">Logo Kementerian Agama</option>
                        <option value="korpri">Logo Korpri ASN Republik Indonesia</option>
                        <option value="jatim">Logo Provinsi Jawa Timur</option>
                        <option value="custom">📁 Upload Gambar / Masukkan URL Sendiri</option>
                        <option value="none">Tanpa Logo Kanan (Kosongkan)</option>
                      </select>
                    </div>

                    {formData.kopSurat.logoKananPreset === 'custom' && (
                      <div className="space-y-2 pt-1 border-t border-slate-100 animate-in fade-in duration-100">
                        <div>
                          <label className="block text-[10px] font-semibold text-emerald-800 mb-1 flex items-center gap-1">
                            <Upload className="w-3 h-3 text-emerald-600" />
                            <span>Unggah Berkas Gambar (PNG / JPG / SVG):</span>
                          </label>
                          <input
                            type="file"
                            ref={logoKananInputRef}
                            onChange={handleUploadLogoKanan}
                            accept="image/*"
                            className="block w-full text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[11px] file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100 cursor-pointer"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-semibold text-slate-600 mb-0.5">
                            Atau Tautan / URL Gambar Web:
                          </label>
                          <input
                            type="text"
                            placeholder="https://contoh.com/logo-organisasi.png"
                            value={formData.kopSurat.logoKananUrl || ''}
                            onChange={(e) => setFormData({
                              ...formData,
                              kopSurat: { ...formData.kopSurat, logoKananUrl: e.target.value }
                            })}
                            className="w-full text-xs bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Teks Lembaga & Alamat */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-slate-900 mb-1">
                      Nama Satuan Pendidikan / Sekolah *
                    </label>
                    <input
                      type="text"
                      value={formData.kopSurat.namaSekolah}
                      onChange={(e) => setFormData({
                        ...formData,
                        kopSurat: { ...formData.kopSurat, namaSekolah: e.target.value }
                      })}
                      className="w-full text-xs font-bold bg-white border border-emerald-400 rounded-lg px-2.5 py-1.5 text-slate-900 focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Header Baris 1 (Pemerintah Provinsi / Kota)
                    </label>
                    <input
                      type="text"
                      value={formData.kopSurat.baris1}
                      onChange={(e) => setFormData({
                        ...formData,
                        namaInstansi: e.target.value,
                        kopSurat: { ...formData.kopSurat, baris1: e.target.value }
                      })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Header Baris 2 (Dinas Pendidikan)
                    </label>
                    <input
                      type="text"
                      value={formData.kopSurat.baris2}
                      onChange={(e) => setFormData({
                        ...formData,
                        kopSurat: { ...formData.kopSurat, baris2: e.target.value }
                      })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Header Baris 3 (Cabang Dinas Wilayah)
                    </label>
                    <input
                      type="text"
                      value={formData.kopSurat.baris3}
                      onChange={(e) => setFormData({
                        ...formData,
                        namaSubUnit: e.target.value,
                        kopSurat: { ...formData.kopSurat, baris3: e.target.value }
                      })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Kode Satker / Unit Kerja BKD
                    </label>
                    <input
                      type="text"
                      value={formData.kodeUnitKerja}
                      onChange={(e) => setFormData({
                        ...formData,
                        kodeUnitKerja: e.target.value,
                        kopSurat: { ...formData.kopSurat, kodeUnitKerja: e.target.value }
                      })}
                      className="w-full text-xs font-mono font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                      Alamat Lengkap & Nomor Kontak
                    </label>
                    <input
                      type="text"
                      value={formData.kopSurat.alamat}
                      onChange={(e) => setFormData({
                        ...formData,
                        kopSurat: { ...formData.kopSurat, alamat: e.target.value }
                      })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Pejabat Penandatangan */}
              <div className="space-y-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between pb-1.5 border-b border-slate-200">
                  <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5 text-emerald-900">
                    <UserCheck className="w-4 h-4 text-emerald-700" />
                    Pejabat Pengesah & Penandatangan Dokumen Resmi
                  </div>
                  <span className="text-[10px] text-slate-500 font-medium">
                    Standar Tata Naskah Dinas & Presensi BKD
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Pihak 1: Verifikator Kehadiran */}
                  <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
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
                          className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 rounded px-1.5 py-0.5 cursor-pointer max-w-[140px] truncate"
                          title="Pilih data dari daftar pegawai aktif"
                        >
                          <option value="" disabled>⚡ Pilih Pegawai</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.nama} ({emp.status})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                        Nama Pejabat Verifikator *
                      </label>
                      <input
                        type="text"
                        value={formData.kopSurat.namaVerifikator}
                        onChange={(e) => setFormData({
                          ...formData,
                          kopSurat: { ...formData.kopSurat, namaVerifikator: e.target.value }
                        })}
                        placeholder="Contoh: Drs. BAMBANG SUTRISNO, M.Pd"
                        className="w-full text-xs font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                        NIP Pejabat
                      </label>
                      <input
                        type="text"
                        value={formData.kopSurat.nipVerifikator}
                        onChange={(e) => setFormData({
                          ...formData,
                          kopSurat: { ...formData.kopSurat, nipVerifikator: e.target.value }
                        })}
                        placeholder="Contoh: 197505122002121003"
                        className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5 flex items-center justify-between">
                        <span>Jabatan Kedinasan Verifikator</span>
                        <span className="text-[9px] text-emerald-700">Pilihan Standar / Ketik</span>
                      </label>
                      <div className="space-y-1">
                        <select
                          value={DAFTAR_JABATAN_VERIFIKATOR.includes(formData.kopSurat.jabatanVerifikator) ? formData.kopSurat.jabatanVerifikator : 'CUSTOM'}
                          onChange={(e) => {
                            if (e.target.value !== 'CUSTOM') {
                              setFormData({
                                ...formData,
                                kopSurat: { ...formData.kopSurat, jabatanVerifikator: e.target.value }
                              });
                            }
                          }}
                          className="w-full text-xs font-semibold bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                        >
                          {DAFTAR_JABATAN_VERIFIKATOR.map(j => (
                            <option key={j} value={j}>{j}</option>
                          ))}
                          <option value="CUSTOM">-- Ketik Jabatan Bebas / Lainnya --</option>
                        </select>
                        <input
                          type="text"
                          value={formData.kopSurat.jabatanVerifikator}
                          onChange={(e) => setFormData({
                            ...formData,
                            kopSurat: { ...formData.kopSurat, jabatanVerifikator: e.target.value }
                          })}
                          placeholder="Contoh: Kepala Tata Usaha / Pengelola Kepegawaian"
                          className="w-full text-xs bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Pihak 2: Kepala Satuan Kerja */}
                  <div className="p-3 bg-white rounded-xl border border-slate-200 space-y-2.5 shadow-2xs">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-100">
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
                          className="text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 rounded px-1.5 py-0.5 cursor-pointer max-w-[140px] truncate"
                          title="Pilih data dari daftar pegawai aktif"
                        >
                          <option value="" disabled>⚡ Pilih Pegawai</option>
                          {employees.map(emp => (
                            <option key={emp.id} value={emp.id}>
                              {emp.nama} ({emp.status} - {emp.golongan})
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                        Nama Kepala Sekolah & Gelar *
                      </label>
                      <input
                        type="text"
                        value={formData.kopSurat.namaKepalaSekolah}
                        onChange={(e) => setFormData({
                          ...formData,
                          kopSurat: { ...formData.kopSurat, namaKepalaSekolah: e.target.value }
                        })}
                        placeholder="Contoh: Dr. Hj. SUHARTINI, M.Pd"
                        className="w-full text-xs font-bold bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5">
                        NIP Kepala Sekolah
                      </label>
                      <input
                        type="text"
                        value={formData.kopSurat.nipKepalaSekolah}
                        onChange={(e) => setFormData({
                          ...formData,
                          kopSurat: { ...formData.kopSurat, nipKepalaSekolah: e.target.value }
                        })}
                        placeholder="Contoh: 196803151992032007"
                        className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-semibold text-slate-700 mb-0.5 flex items-center justify-between">
                        <span>Pangkat / Golongan PNS</span>
                        <span className="text-[9px] text-emerald-800 font-bold bg-emerald-100 px-1 py-0.2 rounded border border-emerald-300">
                          Opsi Tingkat Bawah s/d Atas (17 Pangkat)
                        </span>
                      </label>
                      <div className="space-y-1">
                        <select
                          value={
                            DAFTAR_PANGKAT_PNS.find(p => formData.kopSurat.pangkatKepalaSekolah?.includes(p.golongan) || formData.kopSurat.pangkatKepalaSekolah === p.label)?.label || 'CUSTOM'
                          }
                          onChange={(e) => {
                            if (e.target.value !== 'CUSTOM') {
                              setFormData({
                                ...formData,
                                kopSurat: { ...formData.kopSurat, pangkatKepalaSekolah: e.target.value }
                              });
                            }
                          }}
                          className="w-full text-xs font-bold bg-white border border-emerald-400 rounded-lg px-2 py-1.5 text-slate-800 focus:ring-1 focus:ring-emerald-500 shadow-2xs"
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
                          value={formData.kopSurat.pangkatKepalaSekolah}
                          onChange={(e) => setFormData({
                            ...formData,
                            kopSurat: { ...formData.kopSurat, pangkatKepalaSekolah: e.target.value }
                          })}
                          placeholder="Contoh: Pembina Tingkat I (IV/b)"
                          className="w-full text-xs bg-slate-50 border border-slate-300 rounded-md px-2 py-1 text-slate-800 font-semibold"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-200">
                  <label className="block text-[10px] font-semibold text-slate-700 mb-1">
                    Kota & Tanggal Surat Resmi Dokumen Laporan
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Kota (Surabaya)"
                      value={formData.kopSurat.kotaSurat}
                      onChange={(e) => setFormData({
                        ...formData,
                        kopSurat: { ...formData.kopSurat, kotaSurat: e.target.value }
                      })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                    <input
                      type="text"
                      placeholder="Tanggal surat (Contoh: 30 September 2026)"
                      value={formData.kopSurat.tanggalSurat}
                      onChange={(e) => setFormData({
                        ...formData,
                        kopSurat: { ...formData.kopSurat, tanggalSurat: e.target.value }
                      })}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2.5 py-1.5 text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SANKSI POTONGAN TPP */}
          {activeTab === 'potongan' && (
            <div className="space-y-4 animate-in fade-in duration-150">
              <div className="space-y-3 bg-rose-50/50 p-4 rounded-xl border border-rose-200">
                <div className="text-xs font-bold text-rose-900 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <Percent className="w-4 h-4 text-rose-700" />
                    Persentase Sanksi Pemotongan TPP / Kinerja ASN
                  </span>
                  <span className="text-[10px] text-rose-700 font-medium">Regulasi BKD & Pergub Jatim</span>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-semibold text-rose-800 mb-1">
                      Potongan TAD (%)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={formData.potonganTADPersen}
                        onChange={(e) => setFormData({ ...formData, potonganTADPersen: Number(e.target.value) })}
                        className="w-full text-xs font-bold bg-white border border-rose-300 rounded-lg px-2 py-1.5 text-rose-900"
                      />
                      <span className="text-xs font-bold text-rose-700">%</span>
                    </div>
                    <span className="text-[9px] text-rose-600 block mt-0.5">Standar: 0.7%</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-rose-800 mb-1">
                      Potongan TAP (%)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={formData.potonganTAPPersen}
                        onChange={(e) => setFormData({ ...formData, potonganTAPPersen: Number(e.target.value) })}
                        className="w-full text-xs font-bold bg-white border border-rose-300 rounded-lg px-2 py-1.5 text-rose-900"
                      />
                      <span className="text-xs font-bold text-rose-700">%</span>
                    </div>
                    <span className="text-[9px] text-rose-600 block mt-0.5">Standar: 0.7%</span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold text-rose-800 mb-1">
                      Potongan Alpha (%)
                    </label>
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        max="10"
                        value={formData.potonganAlphaPersen}
                        onChange={(e) => setFormData({ ...formData, potonganAlphaPersen: Number(e.target.value) })}
                        className="w-full text-xs font-bold bg-white border border-rose-300 rounded-lg px-2 py-1.5 text-rose-900"
                      />
                      <span className="text-xs font-bold text-rose-700">%</span>
                    </div>
                    <span className="text-[9px] text-rose-600 block mt-0.5">Standar: 2.0%</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-rose-200">
                  <label className="block text-[10px] font-semibold text-rose-800 mb-1">
                    Tarif Pemotongan Keterlambatan Per Menit (Rp)
                  </label>
                  <div className="flex items-center gap-2 max-w-xs">
                    <span className="text-xs font-bold text-rose-800">Rp</span>
                    <input
                      type="number"
                      step="100"
                      min="0"
                      value={formData.tarifPotonganPerMenitRp}
                      onChange={(e) => setFormData({ ...formData, tarifPotonganPerMenitRp: Number(e.target.value) })}
                      className="w-full text-xs font-mono font-bold bg-white border border-rose-300 rounded-lg px-2 py-1.5 text-rose-900"
                    />
                  </div>
                  <span className="text-[9px] text-rose-600 block mt-0.5">Standar: Rp 1.000 / menit keterlambatan netto</span>
                </div>
              </div>
            </div>
          )}

          {/* Footer Submit Buttons */}
          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
            <div className="text-[11px] text-slate-500 font-medium">
              💡 Seluruh perubahan akan otomatis memperbarui matriks kehadiran dan rekapitulasi.
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Simpan Konfigurasi & Kalender</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
