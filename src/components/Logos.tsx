import React from 'react';

export const LogoJatim: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Perisai Luar Hijau & Kuning */}
    <path
      d="M50 4 C24 4 14 16 14 36 C14 65 35 90 50 96 C65 90 86 65 86 36 C86 16 76 4 50 4 Z"
      fill="#0B6623"
      stroke="#D4AF37"
      strokeWidth="3"
    />
    {/* Lapisan Emas Dalam */}
    <path
      d="M50 8 C27 8 18 19 18 37 C18 62 37 86 50 91 C63 86 82 62 82 37 C82 19 73 8 50 8 Z"
      fill="#137547"
    />
    {/* Gunung Merapi / Bromo Biru */}
    <path d="M50 24 L26 68 L74 68 Z" fill="#1C3F94" stroke="#FFFFFF" strokeWidth="1.5" />
    {/* Tugu Pahlawan Surabaya Emas */}
    <path d="M48 20 L52 20 L53 68 L47 68 Z" fill="#FFD700" stroke="#000" strokeWidth="0.5" />
    <polygon points="50,14 46,20 54,20" fill="#FFE066" />
    {/* Bintang Emas */}
    <polygon
      points="50,12 52,18 58,18 53,22 55,28 50,24 45,28 47,22 42,18 48,18"
      fill="#FFD700"
      stroke="#B38600"
      strokeWidth="0.5"
    />
    {/* Padi & Kapas */}
    <path d="M30 40 Q22 58 35 74" stroke="#FFD700" strokeWidth="2.5" strokeLinecap="round" />
    <path d="M70 40 Q78 58 65 74" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
    {/* Gelombang Air */}
    <path d="M30 73 Q40 68 50 73 T70 73" stroke="#FFFFFF" strokeWidth="2" fill="none" />
    <path d="M32 78 Q42 73 50 78 T68 78" stroke="#FFFFFF" strokeWidth="2" fill="none" />
    {/* Pita Semboyan Jer Basuki Mawa Beya */}
    <path d="M22 84 Q50 94 78 84 L76 78 Q50 86 24 78 Z" fill="#FFFFFF" stroke="#000" strokeWidth="0.8" />
    <text x="50" y="83" textAnchor="middle" fontSize="3.8" fontWeight="bold" fill="#000" fontFamily="sans-serif">
      JER BASUKI MAWA BEYA
    </text>
  </svg>
);

export const LogoTutWuri: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Lingkaran / Segilima Luar Biru Kemdikbud */}
    <polygon
      points="50,4 96,37 79,93 21,93 4,37"
      fill="#005BAA"
      stroke="#FFD700"
      strokeWidth="2.5"
    />
    {/* Sayap Emas Tut Wuri */}
    <path
      d="M50 48 Q30 30 14 44 Q28 65 50 68 Q72 65 86 44 Q70 30 50 48 Z"
      fill="#FFD700"
      stroke="#E5A900"
      strokeWidth="1.2"
    />
    {/* Lidah Api Merah Semangat Pendidikan */}
    <path
      d="M50 20 C46 28 42 34 44 42 C46 48 50 52 50 52 C50 52 54 48 56 42 C58 34 54 28 50 20 Z"
      fill="#E60000"
      stroke="#FFFFFF"
      strokeWidth="1"
    />
    {/* Belencong Emas */}
    <ellipse cx="50" cy="52" rx="7" ry="4" fill="#FFCC00" stroke="#B38600" strokeWidth="0.8" />
    {/* Buku Terbuka Putih */}
    <path
      d="M50 72 C42 66 32 66 25 69 L25 79 C32 76 42 76 50 81 C58 76 68 76 75 79 L75 69 C68 66 58 66 50 72 Z"
      fill="#FFFFFF"
      stroke="#003366"
      strokeWidth="1"
    />
    <line x1="50" y1="72" x2="50" y2="81" stroke="#003366" strokeWidth="1.2" />
  </svg>
);

export const LogoGaruda: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Garuda Emas Stylized */}
    <circle cx="50" cy="50" r="46" fill="#FFFDF0" stroke="#D4AF37" strokeWidth="2" />
    <path
      d="M50 12 L56 26 L44 26 Z M50 24 Q30 30 16 48 Q35 56 42 60 L50 82 L58 60 Q65 56 84 48 Q70 30 50 24 Z"
      fill="#D4AF37"
      stroke="#997A15"
      strokeWidth="1"
    />
    {/* Perisai Pancasila Merah Putih */}
    <path
      d="M50 38 C42 38 34 42 34 52 C34 66 50 76 50 76 C50 76 66 66 66 52 C66 42 58 38 50 38 Z"
      fill="#FFFFFF"
      stroke="#000"
      strokeWidth="1.2"
    />
    <path d="M34 52 C34 42 42 38 50 38 L50 54 L34 54 Z" fill="#D80000" />
    <path d="M50 54 L66 54 C66 66 50 76 50 76 Z" fill="#D80000" />
    {/* Bintang Tengah */}
    <polygon points="50,44 52,48 56,48 53,51 54,55 50,53 46,55 47,51 44,48 48,48" fill="#FFD700" />
    {/* Pita Bhinneka Tunggal Ika */}
    <path d="M30 84 Q50 90 70 84 L68 80 Q50 85 32 80 Z" fill="#FFFFFF" stroke="#000" strokeWidth="0.8" />
    <text x="50" y="84" textAnchor="middle" fontSize="3.5" fontWeight="bold" fill="#000" fontFamily="sans-serif">
      BHINNEKA TUNGGAL IKA
    </text>
  </svg>
);

export const LogoKemenag: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Segilima Luar Hijau Kemenag */}
    <polygon
      points="50,5 95,38 78,92 22,92 5,38"
      fill="#0B6623"
      stroke="#FFD700"
      strokeWidth="2.5"
    />
    <polygon
      points="50,9 90,39 75,88 25,88 10,39"
      fill="#128238"
    />
    {/* Bintang Bersudut Lima */}
    <polygon
      points="50,14 53,24 64,24 55,30 58,40 50,34 42,40 45,30 36,24 47,24"
      fill="#FFD700"
      stroke="#B38600"
      strokeWidth="0.6"
    />
    {/* Kitab Suci Terbuka */}
    <path
      d="M50 48 C42 42 32 42 26 45 L26 57 C32 54 42 54 50 60 C58 54 68 54 74 57 L74 45 C68 42 58 42 50 48 Z"
      fill="#FFFFFF"
      stroke="#FFD700"
      strokeWidth="1"
    />
    {/* Neraca / Timbangan Keadilan */}
    <line x1="50" y1="36" x2="50" y2="68" stroke="#FFD700" strokeWidth="1.5" />
    <line x1="38" y1="42" x2="62" y2="42" stroke="#FFD700" strokeWidth="1.5" />
    <polygon points="36,46 40,46 38,49" fill="#FFD700" />
    <polygon points="60,46 64,46 62,49" fill="#FFD700" />
    {/* Pita Slogan IKHLAS BERAMAL */}
    <path d="M22 84 Q50 92 78 84 L76 78 Q50 85 24 78 Z" fill="#FFFFFF" stroke="#000" strokeWidth="0.7" />
    <text x="50" y="83" textAnchor="middle" fontSize="3.6" fontWeight="bold" fill="#0B6623" fontFamily="sans-serif">
      IKHLAS BERAMAL
    </text>
  </svg>
);

export const LogoKorpri: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Dasar Bulat Biru Tua */}
    <circle cx="50" cy="50" r="46" fill="#003366" stroke="#D4AF37" strokeWidth="2.5" />
    <circle cx="50" cy="50" r="42" fill="#004080" />
    {/* Pohon Beringin Rimbun Korpri Emas */}
    <path
      d="M50 16 C38 16 32 24 32 34 C26 36 24 44 28 50 C26 56 30 64 38 65 C40 65 42 64 44 63 L44 76 L56 76 L56 63 C58 64 60 65 62 65 C70 64 74 56 72 50 C76 44 74 36 68 34 C68 24 62 16 50 16 Z"
      fill="#FFD700"
      stroke="#B38600"
      strokeWidth="1.2"
    />
    {/* Balairung / Rumah Tradisional */}
    <polygon points="50,42 38,54 62,54" fill="#FFFFFF" stroke="#B38600" strokeWidth="0.8" />
    <rect x="42" y="54" width="16" height="12" fill="#FFFFFF" stroke="#B38600" strokeWidth="0.8" />
    {/* Sayap Korpri Melingkar */}
    <path
      d="M20 54 Q14 74 36 84 Q50 88 64 84 Q86 74 80 54"
      stroke="#FFD700"
      strokeWidth="2.5"
      fill="none"
      strokeLinecap="round"
    />
    <text x="50" y="92" textAnchor="middle" fontSize="3.8" fontWeight="bold" fill="#FFD700" fontFamily="sans-serif">
      KORPRI
    </text>
  </svg>
);

export const LogoSman9: React.FC<{ className?: string }> = ({ className = 'w-16 h-16' }) => (
  <svg
    viewBox="0 0 100 100"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Segilima Luar Hijau SMANIX */}
    <polygon
      points="50,5 95,38 78,92 22,92 5,38"
      fill="#0F5132"
      stroke="#FFD700"
      strokeWidth="3"
    />
    <polygon
      points="50,9 90,39 75,88 25,88 10,39"
      fill="#146C43"
    />
    {/* Angka 9 Surabaya Ikonik */}
    <circle cx="50" cy="44" r="15" stroke="#FFD700" strokeWidth="4.5" fill="none" />
    <path d="M63 44 C63 64 50 72 38 72" stroke="#FFD700" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    {/* Obor Prestasi */}
    <polygon points="50,22 47,28 53,28" fill="#DC3545" />
    <ellipse cx="50" cy="28" rx="4" ry="2" fill="#FFC107" />
    {/* Pita SMAN 9 */}
    <path d="M22 84 Q50 90 78 84 L76 78 Q50 83 24 78 Z" fill="#FFD700" stroke="#000" strokeWidth="0.6" />
    <text x="50" y="83" textAnchor="middle" fontSize="4.2" fontWeight="extrabold" fill="#0F5132" fontFamily="sans-serif">
      SMAN 9 SURABAYA
    </text>
  </svg>
);

export const KopLogoRenderer: React.FC<{
  preset?: string;
  customUrl?: string;
  className?: string;
}> = ({ preset = 'jatim', customUrl, className = 'w-16 h-16 shrink-0' }) => {
  if (preset === 'custom' && customUrl) {
    return (
      <img
        src={customUrl}
        alt="Logo Lembaga"
        className={`${className} object-contain`}
        onError={(e) => {
          // Fallback to Jatim logo if custom image fails to load
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }
  if (preset === 'jatim') {
    return <LogoJatim className={className} />;
  }
  if (preset === 'tutwuri') {
    return <LogoTutWuri className={className} />;
  }
  if (preset === 'garuda') {
    return <LogoGaruda className={className} />;
  }
  if (preset === 'kemenag') {
    return <LogoKemenag className={className} />;
  }
  if (preset === 'korpri') {
    return <LogoKorpri className={className} />;
  }
  if (preset === 'sekolah') {
    return <LogoSman9 className={className} />;
  }
  if (preset === 'none') {
    return null;
  }
  return <LogoJatim className={className} />;
};
