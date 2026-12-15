import React, { useState, useEffect } from 'react';
import { 
  X, 
  Share2, 
  Smartphone, 
  Monitor, 
  Copy, 
  Check, 
  ExternalLink, 
  Download, 
  QrCode, 
  Sparkles, 
  ShieldCheck, 
  Laptop,
  CheckCircle2,
  Globe
} from 'lucide-react';

interface ShareAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  appName?: string;
}

export const ShareAppModal: React.FC<ShareAppModalProps> = ({
  isOpen,
  onClose,
  appName = 'Database Presensi Kehadiran Pegawai'
}) => {
  const [activeTab, setActiveTab] = useState<'android' | 'ios' | 'desktop'>('android');
  const [copied, setCopied] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstallable, setIsInstallable] = useState(false);
  const [installSuccess, setInstallSuccess] = useState(false);

  // Link Web Resmi dari environment metadata (Shared App URL)
  const sharedUrl = 'https://ais-pre-h2rl5z54zep2xkogwv5cmt-924155175107.asia-east1.run.app';
  
  // Deteksi URL aktif jika berjalan di browser
  const currentUrl = typeof window !== 'undefined' && window.location.origin.includes('run.app') 
    ? window.location.origin 
    : sharedUrl;

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setIsInstallable(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    // Cek jika sudah terpasang
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstallable(false);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  if (!isOpen) return null;

  const handleCopy = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(currentUrl);
      } else {
        const input = document.createElement('input');
        input.value = currentUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch (err) {
      console.warn('Gagal menyalin link:', err);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: appName,
          text: 'Akses Sistem Database & Rekapitulasi E-Presensi Kehadiran Pegawai',
          url: currentUrl,
        });
      } catch (e) {
        // user cancelled or share failed
      }
    } else {
      handleCopy();
    }
  };

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallSuccess(true);
      setIsInstallable(false);
    }
    setDeferredPrompt(null);
  };

  // QR Code URL generator
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(currentUrl)}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/65 backdrop-blur-xs p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-300 w-full max-w-2xl overflow-hidden flex flex-col max-h-[94vh]">
        
        {/* Header Modal */}
        <div className="bg-gradient-to-r from-emerald-950 via-teal-950 to-slate-950 text-white px-5 py-3.5 flex items-center justify-between shrink-0 border-b border-emerald-500/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/30 flex items-center justify-center text-emerald-400">
              <Globe className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white tracking-wide">
                  Link Web & Pasang di HP / Desktop
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/30 text-emerald-300 border border-emerald-400/40">
                  PWA Ready
                </span>
              </div>
              <p className="text-[11px] text-emerald-200 mt-0.5">
                Buka link web di peramban apa pun atau pasang sebagai aplikasi mandiri di HP Android, iPhone, & Laptop
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-rose-600/80 text-slate-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            title="Tutup (Esc)"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 bg-slate-50 flex-1">
          
          {/* Card Link Web Utama */}
          <div className="bg-white p-4 rounded-xl border border-slate-300 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-600" />
                <span>Link Web Telusur Resmi (Bisa Diakses di Mana Saja)</span>
              </label>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200">
                Online 24/7
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="flex-1 bg-slate-100 border border-slate-300 rounded-xl px-3 py-2 text-xs font-mono text-slate-800 break-all select-all focus-within:ring-2 focus-within:ring-emerald-500">
                {currentUrl}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleCopy}
                  className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold shadow-xs transition-colors cursor-pointer ${
                    copied 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                  }`}
                  title="Salin link URL ke clipboard"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>

                <a
                  href={currentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors"
                  title="Buka di Tab Baru"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                {typeof navigator !== 'undefined' && 'share' in navigator && (
                  <button
                    type="button"
                    onClick={handleNativeShare}
                    className="inline-flex items-center justify-center p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 transition-colors cursor-pointer"
                    title="Bagikan melalui WhatsApp, Telegram, dll"
                  >
                    <Share2 className="w-4 h-4 text-emerald-700" />
                  </button>
                )}
              </div>
            </div>

            <p className="text-[11px] text-slate-500">
              💡 Kirim tautan di atas ke grup WhatsApp, Telegram sekolah, atau bookmark di browser Anda.
            </p>
          </div>

          {/* Grid QR Code & Tombol Pasang Cepat */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Bagian Scan QR Code untuk Buka di HP */}
            <div className="bg-white p-4 rounded-xl border border-slate-300 shadow-2xs flex flex-col items-center text-center justify-between">
              <div className="space-y-1 mb-3">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800">
                  <QrCode className="w-4 h-4 text-emerald-600" />
                  <span>Pindai QR untuk Buka di HP</span>
                </div>
                <p className="text-[11px] text-slate-500">
                  Buka kamera HP Android / iPhone Anda dan arahkan ke kode berikut:
                </p>
              </div>

              <div className="bg-white p-2.5 rounded-xl border-2 border-emerald-500/40 shadow-inner inline-block my-1">
                <img 
                  src={qrCodeUrl} 
                  alt="QR Code Akses Web E-Presensi" 
                  className="w-36 h-36 object-contain"
                  loading="lazy"
                />
              </div>

              <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200 mt-2">
                Otomatis membuka web di browser ponsel
              </span>
            </div>

            {/* Bagian Install PWA Langsung */}
            <div className="bg-gradient-to-br from-emerald-50 via-teal-50/60 to-white p-4 rounded-xl border border-emerald-200 shadow-2xs flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
                    <Download className="w-4 h-4" />
                  </div>
                  <h4 className="text-xs font-bold text-emerald-950 uppercase tracking-wide">
                    Pasang Aplikasi Mandiri (PWA)
                  </h4>
                </div>

                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Pasang halaman ini agar tampil seperti aplikasi resmi tanpa bilah alamat browser, bekerja lebih cepat, dan dapat diakses langsung dari beranda HP atau desktop komputer Anda.
                </p>

                {isInstallable && (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Pasang ke Perangkat Ini Sekarang</span>
                  </button>
                )}

                {installSuccess && (
                  <div className="flex items-center gap-2 text-xs text-emerald-800 bg-emerald-100 p-2.5 rounded-xl border border-emerald-300 font-semibold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>Aplikasi berhasil dipasang di perangkat Anda!</span>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-200/80 text-[11px] text-emerald-900 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Keunggulan Aplikasi Terpasang:</span>
                </div>
                <ul className="list-disc list-inside text-[10px] text-slate-600 space-y-0.5">
                  <li>Tampilan layar penuh (Full Screen standalone)</li>
                  <li>Ikon resmi E-Presensi di Layar Utama HP / Desktop</li>
                  <li>Tidak perlu mengetik alamat URL setiap saat</li>
                </ul>
              </div>
            </div>

          </div>

          {/* Panduan Langkah Demi Langkah Cara Menyetel (Tabs) */}
          <div className="bg-white p-4 rounded-xl border border-slate-300 shadow-2xs space-y-3">
            <h4 className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Petunjuk Menambahkan ke Layar Utama (Set di HP / Desktop)</span>
            </h4>

            {/* Tab Selector */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
              <button
                type="button"
                onClick={() => setActiveTab('android')}
                className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'android' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>HP Android (Chrome)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('ios')}
                className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'ios' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>iPhone / iPad (Safari)</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('desktop')}
                className={`flex-1 py-1.5 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  activeTab === 'desktop' ? 'bg-emerald-700 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Komputer / PC / Laptop</span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs text-slate-700">
              {activeTab === 'android' && (
                <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                  <li>
                    Buka tautan web ini menggunakan browser <strong>Google Chrome</strong> di ponsel Android Anda.
                  </li>
                  <li>
                    Ketuk menu titik tiga (<strong>⋮</strong>) di pojok kanan atas browser Chrome.
                  </li>
                  <li>
                    Pilih opsi <strong>"Tambahkan ke Layar Utama" (Add to Home screen)</strong> atau <strong>"Instal Aplikasi"</strong>.
                  </li>
                  <li>
                    Beri konfirmasi dengan menekan tombol <strong>"Instal" / "Tambah"</strong>.
                  </li>
                  <li>
                    Selesai! Ikon <strong>E-Presensi</strong> kini telah terpasang di layar utama HP Anda dan dapat dibuka kapan saja layaknya aplikasi Android asli.
                  </li>
                </ol>
              )}

              {activeTab === 'ios' && (
                <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                  <li>
                    Buka tautan web ini menggunakan browser resmi <strong>Safari</strong> di iPhone atau iPad Anda.
                  </li>
                  <li>
                    Ketuk tombol <strong>Bagikan (Share)</strong> di bilah menu bawah layar (ikon persegi dengan panah ke atas <span className="font-mono bg-white px-1 border rounded">↑</span>).
                  </li>
                  <li>
                    Gulir ke bawah dan pilih opsi <strong>"Tambah ke Layar Utama" (Add to Home Screen)</strong> bertanda [<span className="font-bold">+</span>].
                  </li>
                  <li>
                    Ketuk tombol <strong>"Tambah" (Add)</strong> di pojok kanan atas layar.
                  </li>
                  <li>
                    Selesai! Ikon aplikasi akan langsung terpasang di beranda iPhone Anda dan berjalan secara mulus tanpa bar navigasi Safari.
                  </li>
                </ol>
              )}

              {activeTab === 'desktop' && (
                <ol className="list-decimal list-inside space-y-2 leading-relaxed">
                  <li>
                    Buka link web ini di <strong>Google Chrome</strong> atau <strong>Microsoft Edge</strong> di komputer/laptop Anda.
                  </li>
                  <li>
                    Lihat ke bilah alamat (URL bar) di sebelah kanan atas: klik ikon <strong>"Instal aplikasi"</strong> (gambar monitor dengan panah ke bawah).
                  </li>
                  <li>
                    Atau klik menu titik tiga (<strong>⋮</strong>) &rarr; pilih <strong>"Simpan dan bagikan"</strong> &rarr; pilih <strong>"Pasang halaman ini sebagai aplikasi..."</strong>.
                  </li>
                  <li>
                    Klik <strong>"Instal"</strong>. Jendela aplikasi mandiri akan terbuka dan ikon pintasan akan muncul di Desktop serta siap di-pin ke Taskbar Windows / Mac Dock.
                  </li>
                </ol>
              )}
            </div>

          </div>

        </div>

        {/* Footer Modal */}
        <div className="p-4 bg-white border-t border-slate-200 flex items-center justify-between shrink-0">
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            Aplikasi PWA responsif menyesuaikan layar HP, Tablet, maupun Layar Lebar PC.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>

      </div>
    </div>
  );
};
