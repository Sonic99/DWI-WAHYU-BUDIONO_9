import React, { useState } from 'react';
import { 
  BookOpen, 
  ChevronDown, 
  ChevronUp, 
  Search, 
  Maximize2, 
  HelpCircle,
  Sparkles,
  Info
} from 'lucide-react';
import { 
  ATTENDANCE_LEGEND_ITEMS, 
  searchLegendItems, 
  AttendanceLegendItem 
} from '../data/attendanceLegend';

interface AttendanceLegendSectionProps {
  onOpenFullModal?: () => void;
}

export const AttendanceLegendSection: React.FC<AttendanceLegendSectionProps> = ({
  onOpenFullModal,
}) => {
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('epresensi_legend_expanded');
      return saved !== null ? JSON.parse(saved) : true;
    } catch {
      return true;
    }
  });

  const [filterQuery, setFilterQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'ringkas' | 'lengkap'>('ringkas');

  const toggleExpand = () => {
    setIsExpanded((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('epresensi_legend_expanded', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const displayedItems = searchLegendItems(filterQuery, 'Semua');

  // Most common/critical items for the quick summary view
  const quickHighlightCodes = [
    'HK', 'Y', 'T', 'PC', 'TAD', 'TAP', 'ET', 'EPC', 'X', 'I', 'S', 
    'CS', 'CT', 'CAP', 'CM', 'DL', 'DLDK-P', 'DLLK', 'BT', 'DK', 'P5', 'TOL5', 'V'
  ];

  const quickItems = ATTENDANCE_LEGEND_ITEMS.filter((i) =>
    quickHighlightCodes.includes(i.code)
  );

  const itemsToRender = activeTab === 'ringkas' && !filterQuery ? quickItems : displayedItems;

  return (
    <div className="mt-4 bg-white rounded-2xl border border-slate-300 shadow-2xs overflow-hidden transition-all">
      {/* Header bar */}
      <div className="bg-slate-50/90 px-4 py-3 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-2.5">
        <div 
          onClick={toggleExpand}
          className="flex items-center gap-2.5 cursor-pointer select-none group w-full sm:w-auto"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center text-xs shadow-2xs font-bold">
            <BookOpen className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-bold text-slate-900 group-hover:text-emerald-900 transition-colors">
                Keterangan Singkatan Tabel Presensi
              </h4>
              <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
                41 Singkatan Resmi
              </span>
            </div>
            <p className="text-[10px] text-slate-500">
              Pedoman membaca kode status kehadiran, cuti, dinas luar, & sanksi kedinasan
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {isExpanded && (
            <div className="flex items-center gap-1.5">
              <div className="inline-flex rounded-lg bg-slate-200/80 p-0.5 text-[10px] font-semibold border border-slate-300">
                <button
                  onClick={() => setActiveTab('ringkas')}
                  className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                    activeTab === 'ringkas'
                      ? 'bg-white text-emerald-900 font-bold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Populer
                </button>
                <button
                  onClick={() => setActiveTab('lengkap')}
                  className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                    activeTab === 'lengkap'
                      ? 'bg-white text-emerald-900 font-bold shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Semua (41)
                </button>
              </div>

              {onOpenFullModal && (
                <button
                  onClick={onOpenFullModal}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-[11px] font-bold border border-emerald-300 transition-colors cursor-pointer"
                  title="Buka Lembar Lengkap Panduan Singkatan"
                >
                  <Maximize2 className="w-3 h-3 text-emerald-700" />
                  <span className="hidden md:inline">Buka Panduan Lengkap</span>
                </button>
              )}
            </div>
          )}

          <button
            onClick={toggleExpand}
            className="p-1 rounded-lg hover:bg-slate-200 text-slate-600 cursor-pointer transition-colors"
            title={isExpanded ? 'Sembunyikan Keterangan' : 'Tampilkan Keterangan'}
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Expanded body */}
      {isExpanded && (
        <div className="p-4 bg-slate-50/40">
          {/* Quick search input */}
          <div className="mb-3 flex items-center justify-between gap-3">
            <div className="relative flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={filterQuery}
                onChange={(e) => setFilterQuery(e.target.value)}
                placeholder="Cari kode / arti singkatan..."
                className="w-full pl-8 pr-7 py-1 text-[11px] bg-white border border-slate-300 rounded-lg text-slate-800 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
              />
              {filterQuery && (
                <button
                  onClick={() => setFilterQuery('')}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-[10px]"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="text-[11px] text-slate-500 hidden sm:block">
              {filterQuery ? (
                <span>Hasil pencarian: <strong>{itemsToRender.length}</strong> singkatan</span>
              ) : activeTab === 'ringkas' ? (
                <span>Menampilkan <strong>{itemsToRender.length}</strong> singkatan utama (Klik <em>Semua</em> untuk melihat seluruh 41 kode)</span>
              ) : (
                <span>Menampilkan seluruh <strong>41</strong> singkatan resmi</span>
              )}
            </div>
          </div>

          {/* Abbreviation Pills / Mini-Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
            {itemsToRender.map((item) => (
              <div
                key={item.code}
                className="bg-white p-2 rounded-xl border border-slate-200/90 shadow-2xs hover:border-emerald-300 hover:shadow-xs transition-all flex flex-col justify-between"
                title={`${item.code} = ${item.label}\n${item.description}${item.keteranganPotongan ? `\n(${item.keteranganPotongan})` : ''}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`px-1.5 py-0.5 rounded-md text-[11px] font-mono font-black border ${item.badgeBg} ${item.badgeText} ${item.badgeBorder}`}
                    >
                      {item.code}
                    </span>
                    <span className="text-[9px] text-slate-400 truncate max-w-[70px]">
                      {item.category}
                    </span>
                  </div>
                  <div className="text-[11px] font-bold text-slate-800 line-clamp-1 leading-snug">
                    {item.label}
                  </div>
                </div>

                <div className="mt-1 text-[9px] text-slate-500 line-clamp-1">
                  {item.description}
                </div>
              </div>
            ))}
          </div>

          {/* Quick Notice Footer */}
          <div className="mt-3 pt-2.5 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between text-[10px] text-slate-500 gap-2">
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>
                Singkatan di atas digunakan pada tabel matriks bulanan, ekspor file Excel/CSV, dan lembar laporan resmi.
              </span>
            </div>

            {onOpenFullModal && (
              <button
                onClick={onOpenFullModal}
                className="text-emerald-800 hover:text-emerald-950 font-bold underline cursor-pointer"
              >
                Lihat pedoman lengkap 41 singkatan & tabel sanksi kedinasan →
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
