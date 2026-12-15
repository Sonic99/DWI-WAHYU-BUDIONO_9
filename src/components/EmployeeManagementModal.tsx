import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  UserPlus, 
  Edit3, 
  Trash2, 
  Search, 
  Users, 
  Building2, 
  Award,
  AlertCircle
} from 'lucide-react';
import { Employee, EmployeeStatus, AttendanceConfig } from '../types/attendance';
import { 
  DAFTAR_PANGKAT_PNS, 
  DAFTAR_GOLONGAN_PPPK, 
  DAFTAR_JABATAN_GURU_ASN, 
  findPangkatPnsByGolongan 
} from '../data/pangkatPnsData';

interface EmployeeManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  employees: Employee[];
  initialEmployeeToEdit?: Employee | null;
  config: AttendanceConfig;
  onSaveEmployee: (employee: Employee) => void;
  onDeleteEmployee: (employeeId: string) => void;
}

export const EmployeeManagementModal: React.FC<EmployeeManagementModalProps> = ({
  isOpen,
  onClose,
  employees,
  initialEmployeeToEdit,
  config,
  onSaveEmployee,
  onDeleteEmployee,
}) => {
  const [mode, setMode] = useState<'list' | 'form'>('list');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [nip, setNip] = useState('');
  const [nama, setNama] = useState('');
  const [status, setStatus] = useState<EmployeeStatus>('PPPK');
  const [unitKerja, setUnitKerja] = useState('');
  const [jabatan, setJabatan] = useState('');
  const [golongan, setGolongan] = useState('IX');
  const [jamKerja, setJamKerja] = useState('SEKOLAH 5 HARI_DIKDIK');
  const [tppNominal, setTppNominal] = useState<number>(4200000);
  const [email, setEmail] = useState('');
  const [telepon, setTelepon] = useState('');
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  useEffect(() => {
    if (initialEmployeeToEdit) {
      setMode('form');
      setEditingId(initialEmployeeToEdit.id);
      setNip(initialEmployeeToEdit.nip);
      setNama(initialEmployeeToEdit.nama);
      setStatus(initialEmployeeToEdit.status);
      setUnitKerja(initialEmployeeToEdit.unitKerja);
      setJabatan(initialEmployeeToEdit.jabatan);
      setGolongan(initialEmployeeToEdit.golongan);
      setJamKerja(initialEmployeeToEdit.jamKerja);
      setTppNominal(initialEmployeeToEdit.tppNominal);
      setEmail(initialEmployeeToEdit.email || '');
      setTelepon(initialEmployeeToEdit.telepon || '');
    } else {
      setEditingId(null);
      setUnitKerja(`${config.kodeUnitKerja} ${config.namaInstansi} - ${config.namaSubUnit}`);
    }
  }, [initialEmployeeToEdit, config, isOpen]);

  if (!isOpen) return null;

  const resetForm = () => {
    setEditingId(null);
    setNip('');
    setNama('');
    setStatus('PPPK');
    setUnitKerja(`${config.kodeUnitKerja} ${config.namaInstansi} - ${config.namaSubUnit}`);
    setJabatan('Guru Mata Pelajaran');
    setGolongan('IX');
    setJamKerja('SEKOLAH 5 HARI_DIKDIK');
    setTppNominal(4200000);
    setEmail('');
    setTelepon('');
  };

  const handleStartCreate = () => {
    resetForm();
    setMode('form');
  };

  const handleStartEdit = (emp: Employee) => {
    setEditingId(emp.id);
    setNip(emp.nip);
    setNama(emp.nama);
    setStatus(emp.status);
    setUnitKerja(emp.unitKerja);
    setJabatan(emp.jabatan);
    setGolongan(emp.golongan);
    setJamKerja(emp.jamKerja);
    setTppNominal(emp.tppNominal);
    setEmail(emp.email || '');
    setTelepon(emp.telepon || '');
    setMode('form');
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nip.trim() || !nama.trim()) {
      alert('NIP dan Nama Pegawai wajib diisi!');
      return;
    }

    const employeeToSave: Employee = {
      id: editingId || `emp-${Date.now()}`,
      nip: nip.trim(),
      nama: nama.trim(),
      status,
      unitKerja: unitKerja.trim(),
      jabatan: jabatan.trim(),
      golongan: golongan.trim(),
      jamKerja: jamKerja.trim(),
      tppNominal: Number(tppNominal) || 0,
      email: email.trim(),
      telepon: telepon.trim(),
    };

    onSaveEmployee(employeeToSave);
    setMode('list');
    resetForm();
  };

  const filtered = employees.filter(e => {
    const matchesQuery = 
      e.nama.toLowerCase().includes(searchFilter.toLowerCase()) ||
      e.nip.toLowerCase().includes(searchFilter.toLowerCase()) ||
      e.jabatan.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesStatus = statusFilter === 'ALL' || e.status === statusFilter;
    return matchesQuery && matchesStatus;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-800 text-white p-4 flex items-center justify-between shrink-0">
          <div>
            <span className="text-[10px] font-semibold tracking-wider uppercase text-emerald-300">
              Master Data Pegawai
            </span>
            <h3 className="text-base font-bold text-white flex items-center gap-2 mt-0.5">
              <Users className="w-4 h-4 text-emerald-300" />
              Kelola Database Pegawai & Guru
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switch Bar */}
        <div className="px-5 py-2.5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setMode('list')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                mode === 'list'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              Daftar Pegawai ({employees.length})
            </button>
            <button
              onClick={handleStartCreate}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'form' && !editingId
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-200'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Tambah Pegawai Baru</span>
            </button>
          </div>

          {mode === 'list' && (
            <div className="flex items-center gap-2 flex-wrap">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="text-xs bg-white border border-slate-300 rounded-md px-2 py-1 text-slate-700 font-medium focus:ring-1 focus:ring-emerald-500"
              >
                <option value="ALL">Semua Status</option>
                <option value="PNS">PNS</option>
                <option value="PPPK">PPPK (Penuh Waktu)</option>
                <option value="PPPK PW">PPPK PW (Paruh Waktu)</option>
                <option value="GTT">GTT</option>
                <option value="PTT">PTT</option>
                <option value="Honorer">Honorer</option>
              </select>

              <div className="relative w-36 sm:w-48">
                <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari NIP / nama..."
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  className="w-full pl-8 pr-2.5 py-1 text-xs bg-white border border-slate-300 rounded-md focus:ring-1 focus:ring-emerald-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Content Body */}
        <div className="p-5 overflow-y-auto flex-1">
          {mode === 'list' ? (
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
              {filtered.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Tidak ada data pegawai yang sesuai dengan pencarian.
                </div>
              ) : (
                filtered.map((emp) => (
                  <div key={emp.id} className="p-3.5 hover:bg-slate-50 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 truncate">
                          {emp.nama}
                        </span>
                        <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                          emp.status === 'PNS'
                            ? 'bg-emerald-100 text-emerald-800'
                            : emp.status === 'PPPK'
                            ? 'bg-blue-100 text-blue-800'
                            : emp.status === 'PPPK PW'
                            ? 'bg-cyan-100 text-cyan-900 border border-cyan-400 font-extrabold'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {emp.status}
                        </span>
                        <span className="text-[10px] text-slate-400 font-mono">
                          Gol. {emp.golongan}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 font-mono mt-0.5">
                        NIP: {emp.nip} • {emp.jabatan}
                      </div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {emp.unitKerja} • TPP: Rp {emp.tppNominal.toLocaleString('id-ID')}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => handleStartEdit(emp)}
                        className="p-1.5 text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                        title="Edit Pegawai"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Yakin ingin menghapus data pegawai "${emp.nama}"?`)) {
                            onDeleteEmployee(emp.id);
                          }
                        }}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        title="Hapus Pegawai"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* NIP */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Induk Pegawai (NIP) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: 197811022022212013"
                    value={nip}
                    onChange={(e) => setNip(e.target.value)}
                    className="w-full text-xs font-mono bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Status Kepegawaian */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Status Kepegawaian *
                  </label>
                  <select
                    value={status}
                    onChange={(e) => {
                      const newStatus = e.target.value as EmployeeStatus;
                      setStatus(newStatus);
                      if (!editingId) {
                        if (newStatus === 'PNS') {
                          setGolongan('IV/a');
                          setTppNominal(5000000);
                        } else if (newStatus === 'PPPK') {
                          setGolongan('IX');
                          setTppNominal(4200000);
                        } else if (newStatus === 'PPPK PW') {
                          setGolongan('IX');
                          setTppNominal(2500000);
                        } else {
                          setGolongan('-');
                          setTppNominal(2000000);
                        }
                      }
                    }}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="PNS">PNS (Pegawai Negeri Sipil)</option>
                    <option value="PPPK">PPPK (Pegawai Pemerintah dg Perjanjian Kerja - Penuh Waktu)</option>
                    <option value="PPPK PW">PPPK PW (Pegawai Pemerintah dg Perjanjian Kerja - Paruh Waktu)</option>
                    <option value="GTT">GTT (Guru Tidak Tetap)</option>
                    <option value="PTT">PTT (Pegawai Tidak Tetap / Staf TU)</option>
                    <option value="Honorer">Honorer Sekolah</option>
                  </select>
                </div>

                {/* Nama Lengkap & Gelar */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap beserta Gelar *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: SITTI RAMLAH, S.Pd"
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>

                {/* Jabatan */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                    <span>Jabatan Fungsional / Tugas Kedinasan *</span>
                    <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                      Opsi Tingkat Bawah s/d Atas
                    </span>
                  </label>
                  <div className="space-y-1.5">
                    {/* Dropdown Pilihan Jabatan Hierarkis */}
                    <select
                      value={DAFTAR_JABATAN_GURU_ASN.find(j => j.namaJabatan === jabatan)?.namaJabatan || 'CUSTOM'}
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val !== 'CUSTOM') {
                          setJabatan(val);
                          // Auto set golongan & tpp saran jika status PNS
                          if (status === 'PNS') {
                            if (val.includes('Utama')) {
                              setGolongan('IV/d');
                              setTppNominal(6500000);
                            } else if (val.includes('Madya') || val.includes('Kepala Sekolah')) {
                              setGolongan('IV/a');
                              setTppNominal(5500000);
                            } else if (val.includes('Muda') || val.includes('Subbagian Tata Usaha')) {
                              setGolongan('III/c');
                              setTppNominal(4500000);
                            } else if (val.includes('Pertama')) {
                              setGolongan('III/a');
                              setTppNominal(4000000);
                            } else if (val.includes('Terampil') || val.includes('Pengadministrasi')) {
                              setGolongan('II/c');
                              setTppNominal(3000000);
                            } else if (val.includes('Umum') || val.includes('Layanan Khusus')) {
                              setGolongan('I/c');
                              setTppNominal(2200000);
                            }
                          }
                        }
                      }}
                      className="w-full text-xs font-semibold bg-emerald-50/60 border border-emerald-400 rounded-lg px-2.5 py-1.5 text-slate-800 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                    >
                      <option value="CUSTOM">-- Pilih dari Daftar Jabatan Resmi (Bawah s/d Atas) --</option>
                      <optgroup label="🔰 1. Tingkat Bawah (Pelaksana Administrasi & TU)">
                        {DAFTAR_JABATAN_GURU_ASN.filter(j => j.kelompok.startsWith('1.')).map(j => (
                          <option key={j.namaJabatan} value={j.namaJabatan}>
                            {j.namaJabatan} — ({j.standarGolongan})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="🔷 2. Tingkat Menengah (Ahli Pertama - Gol. III/a s/d III/b)">
                        {DAFTAR_JABATAN_GURU_ASN.filter(j => j.kelompok.startsWith('2.')).map(j => (
                          <option key={j.namaJabatan} value={j.namaJabatan}>
                            {j.namaJabatan} — ({j.standarGolongan})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="🔶 3. Tingkat Lanjutan (Ahli Muda - Gol. III/c s/d III/d)">
                        {DAFTAR_JABATAN_GURU_ASN.filter(j => j.kelompok.startsWith('3.')).map(j => (
                          <option key={j.namaJabatan} value={j.namaJabatan}>
                            {j.namaJabatan} — ({j.standarGolongan})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="👑 4. Tingkat Atas (Ahli Madya & Pimpinan - Gol. IV/a s/d IV/c)">
                        {DAFTAR_JABATAN_GURU_ASN.filter(j => j.kelompok.startsWith('4.')).map(j => (
                          <option key={j.namaJabatan} value={j.namaJabatan}>
                            {j.namaJabatan} — ({j.standarGolongan})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="🏆 5. Tingkat Tertinggi (Ahli Utama - Gol. IV/d s/d IV/e)">
                        {DAFTAR_JABATAN_GURU_ASN.filter(j => j.kelompok.startsWith('5.')).map(j => (
                          <option key={j.namaJabatan} value={j.namaJabatan}>
                            {j.namaJabatan} — ({j.standarGolongan})
                          </option>
                        ))}
                      </optgroup>
                    </select>

                    <input
                      type="text"
                      list="jabatan-asn-options"
                      placeholder="Contoh: Guru Ahli Madya - Matematika"
                      value={jabatan}
                      onChange={(e) => setJabatan(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500 font-medium"
                      required
                    />
                    <datalist id="jabatan-asn-options">
                      {DAFTAR_JABATAN_GURU_ASN.map((j) => (
                        <option key={j.namaJabatan} value={j.namaJabatan}>
                          {j.tingkat} ({j.standarGolongan})
                        </option>
                      ))}
                    </datalist>

                    {/* Quick Select Jenjang Jabatan Guru */}
                    <div className="flex items-center gap-1 flex-wrap text-[10px]">
                      <span className="text-slate-400 font-medium">Cepat:</span>
                      <button
                        type="button"
                        onClick={() => {
                          setJabatan('Guru Ahli Pertama');
                          if (status === 'PNS') setGolongan('III/a');
                        }}
                        className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 border border-slate-200 transition-colors cursor-pointer"
                      >
                        Ahli Pertama (III/a)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setJabatan('Guru Ahli Muda');
                          if (status === 'PNS') setGolongan('III/c');
                        }}
                        className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 border border-slate-200 transition-colors cursor-pointer"
                      >
                        Ahli Muda (III/c)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setJabatan('Guru Ahli Madya');
                          if (status === 'PNS') setGolongan('IV/a');
                        }}
                        className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 border border-slate-200 transition-colors cursor-pointer"
                      >
                        Ahli Madya (IV/a)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setJabatan('Guru Ahli Utama');
                          if (status === 'PNS') setGolongan('IV/d');
                        }}
                        className="px-1.5 py-0.5 rounded bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-800 border border-slate-200 transition-colors cursor-pointer"
                      >
                        Ahli Utama (IV/d)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setJabatan('Kepala Sekolah (Guru dengan Tugas Tambahan)');
                          if (status === 'PNS') setGolongan('IV/b');
                        }}
                        className="px-1.5 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 transition-colors cursor-pointer"
                      >
                        Kepala Sekolah (IV/b)
                      </button>
                    </div>
                  </div>
                </div>

                {/* Golongan / Pangkat PNS & PPPK */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                    <span>Pangkat & Golongan/Ruang *</span>
                    {status === 'PNS' && (
                      <span className="text-[10px] text-emerald-800 font-bold bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300">
                        Opsi Tingkat Bawah s/d Atas
                      </span>
                    )}
                  </label>

                  {status === 'PNS' ? (
                    <div className="space-y-1.5">
                      <select
                        value={golongan}
                        onChange={(e) => {
                          const newGol = e.target.value;
                          setGolongan(newGol);
                          // Auto set jabatan saran bila kosong atau masih default
                          if (!editingId && (!jabatan || jabatan.startsWith('Guru Ahli'))) {
                            if (newGol.startsWith('IV/')) {
                              setJabatan('Guru Ahli Madya');
                            } else if (newGol === 'III/c' || newGol === 'III/d') {
                              setJabatan('Guru Ahli Muda');
                            } else if (newGol === 'III/a' || newGol === 'III/b') {
                              setJabatan('Guru Ahli Pertama');
                            } else if (newGol.startsWith('II/')) {
                              setJabatan('Pengadministrasi Perkantoran / Layanan');
                            }
                          }
                        }}
                        className="w-full text-xs font-bold bg-white border border-emerald-400 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500 shadow-2xs"
                      >
                        <optgroup label="🔰 Golongan I (Juru) — Tingkat Bawah">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('I/')).map(p => (
                            <option key={p.golongan} value={p.golongan}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="🔷 Golongan II (Pengatur) — Tingkat Menengah Bawah">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('II/')).map(p => (
                            <option key={p.golongan} value={p.golongan}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="🔶 Golongan III (Penata) — Tingkat Pertama / Sarjana S-1">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('III/')).map(p => (
                            <option key={p.golongan} value={p.golongan}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                        <optgroup label="👑 Golongan IV (Pembina) — Tingkat Atas / Pangkat Tertinggi">
                          {DAFTAR_PANGKAT_PNS.filter(p => p.golongan.startsWith('IV/')).map(p => (
                            <option key={p.golongan} value={p.golongan}>
                              {p.label} — {p.tingkatKualifikasi}
                            </option>
                          ))}
                        </optgroup>
                      </select>

                      {/* Info Pangkat Terpilih */}
                      {(() => {
                        const info = findPangkatPnsByGolongan(golongan);
                        if (info) {
                          return (
                            <div className="text-[10px] text-emerald-800 bg-emerald-50/80 px-2 py-1 rounded-md border border-emerald-200 flex items-center justify-between font-medium">
                              <span>Pangkat: <strong>{info.pangkat}</strong></span>
                              <span className="font-bold">{info.kategori}</span>
                            </div>
                          );
                        }
                        return null;
                      })()}
                    </div>
                  ) : status === 'PPPK' || status === 'PPPK PW' ? (
                    <div className="space-y-1">
                      <select
                        value={golongan}
                        onChange={(e) => setGolongan(e.target.value)}
                        className="w-full text-xs font-bold bg-white border border-blue-400 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-blue-500"
                      >
                        {DAFTAR_GOLONGAN_PPPK.map(p => (
                          <option key={p.golongan} value={p.golongan}>
                            {p.label} — {p.kualifikasiPendidikan}
                          </option>
                        ))}
                      </select>
                      <span className="text-[10px] text-slate-400 block">
                        Standar Guru PPPK adalah Golongan IX (Setara Penata Muda III/a)
                      </span>
                    </div>
                  ) : (
                    <input
                      type="text"
                      placeholder="Contoh: - atau GTT/PTT"
                      value={golongan}
                      onChange={(e) => setGolongan(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                    />
                  )}
                </div>

                {/* Pola Jam Kerja */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pola Jam Kerja E-Presensi
                  </label>
                  <select
                    value={jamKerja}
                    onChange={(e) => setJamKerja(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  >
                    <option value="SEKOLAH 5 HARI_DIKDIK">SEKOLAH 5 HARI_DIKDIK (06:45 - 15:30)</option>
                    <option value="SEKOLAH 6 HARI">SEKOLAH 6 HARI (06:45 - 14:00)</option>
                    <option value="REGULER KANTOR 5 HARI">REGULER KANTOR 5 HARI (07:00 - 15:30)</option>
                  </select>
                </div>

                {/* Dasar Nominal TPP */}
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Dasar Nominal TPP / Kinerja (Rp)
                  </label>
                  <input
                    type="number"
                    value={tppNominal}
                    onChange={(e) => setTppNominal(Number(e.target.value))}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                  <span className="text-[10px] text-slate-400 mt-0.5 block">
                    Digunakan untuk kalkulasi potongan persen TAD/TAP/Alpha
                  </span>
                </div>

                {/* Unit Kerja */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Unit Kerja / Satuan Pendidikan
                  </label>
                  <input
                    type="text"
                    value={unitKerja}
                    onChange={(e) => setUnitKerja(e.target.value)}
                    className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMode('list')}
                  className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingId ? 'Simpan Perubahan' : 'Tambahkan Pegawai'}</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 shrink-0">
          <span>Total Pegawai Terdaftar: {employees.length} Orang</span>
          <button
            onClick={onClose}
            className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-medium transition-colors cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
