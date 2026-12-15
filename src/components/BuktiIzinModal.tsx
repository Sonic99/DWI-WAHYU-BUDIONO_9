import React, { useState } from 'react';
import { 
  X, 
  FileCheck, 
  Search, 
  Filter, 
  Plus, 
  Printer, 
  Download, 
  FileText, 
  CheckCircle2, 
  Clock, 
  AlertTriangle,
  Building2,
  Calendar,
  Eye,
  Trash2,
  Edit,
  ShieldCheck,
  Paperclip,
  Check
} from 'lucide-react';
import { Employee, DailyAttendance, AttendanceConfig, BuktiIzinItem } from '../types/attendance';
import { DEFAULT_BUKTI_IZIN_LIST, JENIS_IJIN_OPTIONS, getBuktiIzinBadgeStyle } from '../data/buktiIzinData';
import { KopLogoRenderer } from './Logos';

interface BuktiIzinModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  attendanceMap: Record<string, Record<string, DailyAttendance>>;
  config: AttendanceConfig;
  buktiList: BuktiIzinItem[];
  onAddBukti: (item: BuktiIzinItem) => void;
  onUpdateBukti: (item: BuktiIzinItem) => void;
  onDeleteBukti: (id: string) => void;
}

export const BuktiIzinModal: React.FC<BuktiIzinModalProps> = ({
  isOpen,
  onClose,
  employees,
  attendanceMap,
  config,
  buktiList,
  onAddBukti,
  onUpdateBukti,
  onDeleteBukti,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKategori, setSelectedKategori] = useState<string>('Semua');
  const [selectedStatus, setSelectedStatus] = useState<string>('Semua');
  const [activeTab, setActiveTab] = useState<'daftar' | 'preview-sptjm'>('daftar');
  
  // Selected item for viewing/printing official SPTJM
  const [selectedBukti, setSelectedBukti] = useState<BuktiIzinItem | null>(() => buktiList[0] || DEFAULT_BUKTI_IZIN_LIST[0]);
  
  // New / Edit Form modal state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formEmployeeId, setFormEmployeeId] = useState<string>('');
  const [formTanggal, setFormTanggal] = useState<string>('2026-09-15');
  const [formJenisIjin, setFormJenisIjin] = useState<string>(JENIS_IJIN_OPTIONS[0]);
  const [formNomorSurat, setFormNomorSurat] = useState<string>('800/SPTJM/SMAN9/IX/2026');
  const [formKeterangan, setFormKeterangan] = useState<string>('');
  const [formStatusVerifikasi, setFormStatusVerifikasi] = useState<'TERVERIFIKASI' | 'MENUNGGU' | 'DITOLAK'>('TERVERIFIKASI');

  if (!isOpen) return null;

  const categories = [
    'Semua',
    'Lupa Absen',
    'Force Majeur',
    'Tugas Lapangan',
    'Tidak Masuk Dengan Keterangan',
    'Cuti'
  ];

  const filteredList = buktiList.filter((item) => {
    const matchesSearch = 
      item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nip.includes(searchQuery) ||
      item.ijin.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.nomorSuratBukti.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCat = selectedKategori === 'Semua' || item.kategoriIjin === selectedKategori;
    const matchesStat = selectedStatus === 'Semua' || item.statusVerifikasi === selectedStatus;

    return matchesSearch && matchesCat && matchesStat;
  });

  const handleOpenAddForm = () => {
    setEditingId(null);
    setFormEmployeeId(employees[0]?.id || '');
    setFormTanggal('2026-09-15');
    setFormJenisIjin(JENIS_IJIN_OPTIONS[0]);
    setFormNomorSurat(`800/SPTJM-${String(buktiList.length + 1).padStart(2, '0')}/SMAN9/IX/2026`);
    setFormKeterangan('');
    setFormStatusVerifikasi('TERVERIFIKASI');
    setIsFormOpen(true);
  };

  const handleOpenEditForm = (item: BuktiIzinItem) => {
    setEditingId(item.id);
    const emp = employees.find(e => e.nip === item.nip) || employees[0];
    setFormEmployeeId(emp ? emp.id : '');
    setFormTanggal(item.tanggal);
    setFormJenisIjin(item.ijin);
    setFormNomorSurat(item.nomorSuratBukti);
    setFormKeterangan(item.keteranganRinci || '');
    setFormStatusVerifikasi(item.statusVerifikasi);
    setIsFormOpen(true);
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    const emp = employees.find(e => e.id === formEmployeeId) || {
      id: 'emp-custom',
      nip: '198001012024011000',
      nama: 'Pegawai',
    };

    let kategori: BuktiIzinItem['kategoriIjin'] = 'Lainnya';
    if (formJenisIjin.includes('Force Majeur')) kategori = 'Force Majeur';
    else if (formJenisIjin.includes('Lupa Absen')) kategori = 'Lupa Absen';
    else if (formJenisIjin.includes('Tugas Lapangan')) kategori = 'Tugas Lapangan';
    else if (formJenisIjin.includes('Tidak Masuk Kerja')) kategori = 'Tidak Masuk Dengan Keterangan';
    else if (formJenisIjin.includes('Cuti')) kategori = 'Cuti';

    if (editingId) {
      const existing = buktiList.find(b => b.id === editingId);
      if (existing) {
        const updated: BuktiIzinItem = {
          ...existing,
          nip: emp.nip,
          nama: emp.nama,
          employeeId: emp.id,
          ijin: formJenisIjin,
          kategoriIjin: kategori,
          tanggal: formTanggal,
          nomorSuratBukti: formNomorSurat,
          keteranganRinci: formKeterangan,
          statusVerifikasi: formStatusVerifikasi,
        };
        onUpdateBukti(updated);
        setSelectedBukti(updated);
      }
    } else {
      const newItem: BuktiIzinItem = {
        id: `bukti-${Date.now()}`,
        no: buktiList.length + 1,
        nip: emp.nip,
        nama: emp.nama,
        employeeId: emp.id,
        ijin: formJenisIjin,
        kategoriIjin: kategori,
        tanggal: formTanggal,
        nomorSuratBukti: formNomorSurat,
        keteranganRinci: formKeterangan,
        statusVerifikasi: formStatusVerifikasi,
        verifikator: `${config.kopSurat.namaKepalaSekolah} (Kepala Sekolah)`,
        lampiranFile: `SPTJM_${emp.nama.replace(/\s+/g, '_')}_${formTanggal}.pdf`,
      };
      onAddBukti(newItem);
      setSelectedBukti(newItem);
    }

    setIsFormOpen(false);
  };

  const handlePrintSPTJM = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-2 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-6xl overflow-hidden flex flex-col max-h-[94vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white px-5 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0 border-b border-emerald-500/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-wide">
                  Manajemen Bukti Izin, Cuti & Dispensasi Presensi
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/30 text-emerald-300 border border-emerald-400/40">
                  {buktiList.length} Bukti Terdaftar
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Surat Pernyataan Tanggung Jawab Mutlak (SPTJM), Bukti Lupa Absen, Force Majeur & Surat Izin Kedinasan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* Tab switch */}
            <div className="flex bg-slate-800 p-0.5 rounded-xl text-xs font-semibold">
              <button
                onClick={() => setActiveTab('daftar')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'daftar' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Daftar Bukti Izin ({buktiList.length})
              </button>
              <button
                onClick={() => setActiveTab('preview-sptjm')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'preview-sptjm' ? 'bg-emerald-600 text-white shadow-2xs' : 'text-slate-300 hover:text-white'
                }`}
              >
                Format Lembar SPTJM
              </button>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-white/10 hover:bg-rose-600/80 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              title="Tutup (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab 1: Daftar Bukti Izin */}
        {activeTab === 'daftar' && (
          <div className="flex flex-col flex-1 overflow-hidden">
            {/* Toolbar & Filters */}
            <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2 flex-1 max-w-xl">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari NIP, nama guru, jenis ijin, nomor SPTJM..."
                    className="w-full pl-8 pr-7 py-1.5 text-xs bg-white border border-slate-300 rounded-xl text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-emerald-500"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Filter Kategori */}
                <select
                  value={selectedKategori}
                  onChange={(e) => setSelectedKategori(e.target.value)}
                  className="text-xs bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-500"
                >
                  {categories.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>

                {/* Filter Status Verifikasi */}
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="text-xs bg-white border border-slate-300 rounded-xl px-2.5 py-1.5 font-semibold text-slate-700 focus:ring-2 focus:ring-emerald-500"
                >
                  <option value="Semua">Semua Status</option>
                  <option value="TERVERIFIKASI">Terverifikasi</option>
                  <option value="MENUNGGU">Menunggu</option>
                  <option value="DITOLAK">Ditolak</option>
                </select>
              </div>

              <div className="flex items-center gap-2 justify-end">
                <button
                  onClick={handleOpenAddForm}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah Bukti Izin</span>
                </button>
              </div>
            </div>

            {/* Table of Evidence */}
            <div className="flex-1 overflow-y-auto p-4 bg-slate-100/60">
              <div className="bg-white rounded-2xl border border-slate-300 shadow-2xs overflow-hidden">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-100/90 border-b border-slate-300 text-slate-800 font-bold">
                      <th className="py-2.5 px-3 w-10 text-center">No</th>
                      <th className="py-2.5 px-3 w-40">NIP</th>
                      <th className="py-2.5 px-3">Nama Pegawai & Jabatan</th>
                      <th className="py-2.5 px-3 w-64">Jenis Izin / Keterangan Dispensasi</th>
                      <th className="py-2.5 px-3 w-44">Nomor Surat / Dokumen</th>
                      <th className="py-2.5 px-3 w-28 text-center">Tanggal</th>
                      <th className="py-2.5 px-3 w-28 text-center">Status</th>
                      <th className="py-2.5 px-3 w-28 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {filteredList.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="p-8 text-center text-slate-500 text-xs">
                          Tidak ada bukti izin yang sesuai dengan kriteria pencarian.
                        </td>
                      </tr>
                    ) : (
                      filteredList.map((item, index) => {
                        const badgeStyle = getBuktiIzinBadgeStyle(item.kategoriIjin);
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                            <td className="py-2.5 px-3 text-center font-mono font-medium text-slate-500">
                              {index + 1}
                            </td>
                            <td className="py-2.5 px-3 font-mono text-slate-800 font-medium">
                              {item.nip}
                            </td>
                            <td className="py-2.5 px-3">
                              <div className="font-bold text-slate-900">{item.nama}</div>
                              {item.keteranganRinci && (
                                <div className="text-[10px] text-slate-500 line-clamp-1 mt-0.5" title={item.keteranganRinci}>
                                  {item.keteranganRinci}
                                </div>
                              )}
                            </td>
                            <td className="py-2.5 px-3">
                              <span className={`inline-block px-2 py-0.5 rounded-lg text-[11px] font-bold border ${badgeStyle.bg} ${badgeStyle.text} ${badgeStyle.border}`}>
                                {item.ijin}
                              </span>
                            </td>
                            <td className="py-2.5 px-3 font-mono text-[11px] text-slate-700">
                              <div className="flex items-center gap-1">
                                <FileText className="w-3 h-3 text-emerald-700 shrink-0" />
                                <span className="truncate" title={item.nomorSuratBukti}>{item.nomorSuratBukti}</span>
                              </div>
                            </td>
                            <td className="py-2.5 px-3 text-center text-[11px] font-mono text-slate-600">
                              {item.tanggal}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              {item.statusVerifikasi === 'TERVERIFIKASI' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>Sah / Disetujui</span>
                                </span>
                              ) : item.statusVerifikasi === 'MENUNGGU' ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-300">
                                  <Clock className="w-3 h-3" />
                                  <span>Menunggu</span>
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-300">
                                  <AlertTriangle className="w-3 h-3" />
                                  <span>Ditolak</span>
                                </span>
                              )}
                            </td>
                            <td className="py-2.5 px-3 text-center">
                              <div className="flex items-center justify-center gap-1">
                                <button
                                  onClick={() => {
                                    setSelectedBukti(item);
                                    setActiveTab('preview-sptjm');
                                  }}
                                  className="p-1 rounded-lg hover:bg-emerald-50 text-emerald-700 cursor-pointer transition-colors"
                                  title="Lihat Lembar SPTJM Resmi"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleOpenEditForm(item)}
                                  className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer transition-colors"
                                  title="Ubah data bukti"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => onDeleteBukti(item.id)}
                                  className="p-1 rounded-lg hover:bg-rose-50 text-rose-600 cursor-pointer transition-colors"
                                  title="Hapus bukti"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Notice text */}
              <div className="mt-3.5 p-3 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>
                    Seluruh <strong>11 bukti izin kedinasan</strong> di atas telah disinkronkan langsung dengan tabel matriks presensi bulanan dan lembar presensi perorangan pegawai.
                  </span>
                </div>
                <div className="text-[11px] font-mono text-slate-500 shrink-0">
                  Total: {filteredList.length} data
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Pratinjau Lembar Resmi SPTJM (Surat Pernyataan Tanggung Jawab Mutlak) */}
        {activeTab === 'preview-sptjm' && selectedBukti && (
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100 flex flex-col items-center">
            <div className="max-w-3xl w-full bg-white rounded-2xl shadow-lg border border-slate-300 p-6 sm:p-8 text-slate-900">
              {/* Toolbar atas SPTJM */}
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200 print:hidden">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-slate-700">Pilih Pegawai SPTJM:</span>
                  <select
                    value={selectedBukti.id}
                    onChange={(e) => {
                      const found = buktiList.find(b => b.id === e.target.value);
                      if (found) setSelectedBukti(found);
                    }}
                    className="text-xs bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1 font-semibold text-slate-800"
                  >
                    {buktiList.map(b => (
                      <option key={b.id} value={b.id}>
                        {b.no}. {b.nama} - {b.ijin}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrintSPTJM}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-2xs cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Cetak Lembar SPTJM</span>
                  </button>
                </div>
              </div>

              {/* KOP SURAT */}
              <div className="border-b-4 border-double border-slate-900 pb-3 mb-6 flex items-center justify-between">
                <div className="w-16 flex justify-center shrink-0">
                  <KopLogoRenderer preset={config.kopSurat.logoPreset} className="w-14 h-14" />
                </div>
                <div className="text-center flex-1 px-2">
                  <div className="text-xs uppercase tracking-wider font-semibold text-slate-800">
                    {config.kopSurat.baris1}
                  </div>
                  <div className="text-xs uppercase tracking-wider font-bold text-slate-900">
                    {config.kopSurat.baris2}
                  </div>
                  <div className="text-[11px] uppercase tracking-wider font-semibold text-slate-800">
                    {config.kopSurat.baris3}
                  </div>
                  <div className="text-sm uppercase tracking-wide font-black text-slate-950 mt-0.5">
                    {config.kopSurat.namaSekolah}
                  </div>
                  <div className="text-[9px] text-slate-600 mt-0.5">
                    {config.kopSurat.alamat} • {config.kopSurat.telepon}
                  </div>
                </div>
                <div className="w-16 flex justify-center shrink-0">
                  <KopLogoRenderer preset={config.kopSurat.logoKananPreset || 'sekolah'} className="w-14 h-14" />
                </div>
              </div>

              {/* JUDUL SURAT */}
              <div className="text-center mb-6">
                <h4 className="text-xs font-black uppercase tracking-wider underline">
                  SURAT PERNYATAAN TANGGUNG JAWAB MUTLAK (SPTJM)
                </h4>
                <div className="text-[11px] font-bold text-slate-700 mt-0.5">
                  BUKTI KETERANGAN DISPENSASI E-PRESENSI ASN
                </div>
                <div className="text-[10px] font-mono text-slate-600 mt-0.5">
                  Nomor: {selectedBukti.nomorSuratBukti}
                </div>
              </div>

              {/* ISI PERNYATAAN */}
              <div className="space-y-3.5 text-xs text-slate-800 leading-relaxed">
                <p>Yang bertanda tangan di bawah ini:</p>

                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-1.5 font-sans">
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-slate-600">Nama Lengkap</span>
                    <span className="col-span-3 font-bold text-slate-900">: {selectedBukti.nama}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-slate-600">N I P</span>
                    <span className="col-span-3 font-mono font-medium text-slate-900">: {selectedBukti.nip}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-slate-600">Unit Kerja</span>
                    <span className="col-span-3 text-slate-900">: {config.kopSurat.namaSekolah}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-slate-600">Instansi Pembina</span>
                    <span className="col-span-3 text-slate-900">: {config.namaInstansi}</span>
                  </div>
                </div>

                <p>
                  Dengan ini menyatakan dengan sesungguhnya dan penuh tanggung jawab bahwa pada:
                </p>

                <div className="bg-emerald-50/50 p-3 rounded-lg border border-emerald-200 space-y-1.5 font-sans">
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-emerald-950">Hari / Tanggal</span>
                    <span className="col-span-3 font-bold text-emerald-950">: {selectedBukti.tanggal}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-emerald-950">Jenis Keterangan / Izin</span>
                    <span className="col-span-3 font-extrabold text-emerald-900">: {selectedBukti.ijin}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-emerald-950">Kategori Regulasi</span>
                    <span className="col-span-3 text-emerald-900">: {selectedBukti.kategoriIjin}</span>
                  </div>
                  <div className="grid grid-cols-4">
                    <span className="font-semibold text-emerald-950">Uraian / Alasan</span>
                    <span className="col-span-3 text-emerald-900 leading-normal">: {selectedBukti.keteranganRinci}</span>
                  </div>
                </div>

                <p className="text-justify text-[11px] text-slate-700">
                  Demikian Surat Pernyataan Tanggung Jawab Mutlak (SPTJM) ini saya buat dengan sebenarnya sebagai bukti sah pemenuhan administrasi disiplin kehadiran E-Presensi Pemerintah Provinsi Jawa Timur. Apabila di kemudian hari terbukti pernyataan ini tidak benar, saya bersedia menerima sanksi disiplin sesuai peraturan perundang-undangan yang berlaku.
                </p>
              </div>

              {/* TANDA TANGAN */}
              <div className="mt-8 grid grid-cols-2 text-center text-xs text-slate-900 break-inside-avoid">
                <div>
                  <p>Mengetahui & Menyetujui,</p>
                  <p className="font-bold">{config.kopSurat.jabatanVerifikator}</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{config.kopSurat.namaVerifikator}</p>
                  <p className="font-mono text-[10px]">NIP. {config.kopSurat.nipVerifikator}</p>
                </div>

                <div>
                  <p>{config.kopSurat.kotaSurat}, {selectedBukti.tanggal}</p>
                  <p className="font-bold">Pegawai yang Menyatakan,</p>
                  <div className="h-16"></div>
                  <p className="font-bold underline">{selectedBukti.nama}</p>
                  <p className="font-mono text-[10px]">NIP. {selectedBukti.nip}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal Form Tambah / Edit Bukti Izin */}
        {isFormOpen && (
          <div className="fixed inset-0 z-60 flex items-center justify-center bg-slate-900/60 p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-150">
              <div className="bg-slate-900 text-white px-5 py-3 flex items-center justify-between">
                <h4 className="text-sm font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <span>{editingId ? 'Ubah Data Bukti Izin' : 'Tambah Bukti Izin / Dispensasi'}</span>
                </h4>
                <button
                  onClick={() => setIsFormOpen(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSaveForm} className="p-5 space-y-3.5 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Pilih Pegawai
                  </label>
                  <select
                    value={formEmployeeId}
                    onChange={(e) => setFormEmployeeId(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                    required
                  >
                    {employees.map((e) => (
                      <option key={e.id} value={e.id}>
                        {e.nip} - {e.nama} ({e.status})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Tanggal Izin
                    </label>
                    <input
                      type="date"
                      value={formTanggal}
                      onChange={(e) => setFormTanggal(e.target.value)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-mono"
                      required
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      Status Verifikasi
                    </label>
                    <select
                      value={formStatusVerifikasi}
                      onChange={(e) => setFormStatusVerifikasi(e.target.value as any)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-semibold"
                    >
                      <option value="TERVERIFIKASI">Terverifikasi (Sah)</option>
                      <option value="MENUNGGU">Menunggu Persetujuan</option>
                      <option value="DITOLAK">Ditolak</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Jenis Izin / Keterangan Dispensasi
                  </label>
                  <select
                    value={formJenisIjin}
                    onChange={(e) => setFormJenisIjin(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 font-medium focus:ring-2 focus:ring-emerald-500"
                  >
                    {JENIS_IJIN_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>{opt}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Nomor Dokumen / Surat SPTJM
                  </label>
                  <input
                    type="text"
                    value={formNomorSurat}
                    onChange={(e) => setFormNomorSurat(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800 font-mono"
                    placeholder="Contoh: 800/SPTJM-01/SMAN9/IX/2026"
                    required
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Alasan / Keterangan Rinci
                  </label>
                  <textarea
                    rows={3}
                    value={formKeterangan}
                    onChange={(e) => setFormKeterangan(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-800"
                    placeholder="Tuliskan kendala teknis, musibah bencana, atau alasan tugas lapangan..."
                  />
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 font-semibold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold cursor-pointer"
                  >
                    Simpan Bukti Izin
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
