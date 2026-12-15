/**
 * Helper untuk Cetak & Simpan PDF Resmi Standar Kedinasan Indonesia
 * Menghasilkan dokumen cetak dengan layout rapi, presisi, proporsional,
 * dan sesuai standar persuratan kedinasan Pemerintah Provinsi / BKD Jawa Timur & Kemdikbud.
 */

export interface PrintPdfOptions {
  orientation?: 'landscape' | 'portrait';
  documentType?: 'rekap' | 'matriks' | 'individu';
  paperSize?: 'A4' | 'F4' | 'Legal';
  scalePercent?: number; // 75, 80, 85, 90, 95, 100
  includeSignature?: boolean;
  includeLegend?: boolean;
}

/**
 * Mendapatkan ukuran @page yang valid dalam standar CSS
 * Catatan penting: Ukuran 'F4' bukan nama standar CSS (hanya dikenal di Indonesia),
 * sehingga HARUS dituliskan dalam dimensi milimeter (330mm 215mm) agar tidak ditolak browser.
 */
export function getCssPageSizeRule(paperSize: 'A4' | 'F4' | 'Legal' = 'A4', orientation: 'landscape' | 'portrait' = 'landscape'): string {
  if (paperSize === 'F4') {
    return orientation === 'landscape' ? '330mm 215mm' : '215mm 330mm';
  }
  if (paperSize === 'Legal') {
    return orientation === 'landscape' ? '355.6mm 215.9mm' : '215.9mm 355.6mm';
  }
  // A4 default
  return orientation === 'landscape' ? '297mm 210mm' : '210mm 297mm';
}

export function printDocumentToPdf(
  elementId: string, 
  documentTitle: string,
  options: PrintPdfOptions = {}
) {
  const sourceEl = document.getElementById(elementId);
  if (!sourceEl) {
    window.print();
    return;
  }

  const orientation = options.orientation || (options.documentType === 'individu' ? 'portrait' : 'landscape');
  const paperSize = options.paperSize || 'A4';
  const scalePercent = options.scalePercent || (options.documentType === 'matriks' ? 90 : 95);
  const sizeRule = getCssPageSizeRule(paperSize, orientation);
  const pageMargin = orientation === 'portrait' ? '10mm 12mm 10mm 12mm' : '6mm 7mm 6mm 7mm';

  // Kumpulkan style dari parent document (Tailwind dll)
  let parentStyles = '';
  try {
    const headElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    headElements.forEach(el => {
      parentStyles += el.outerHTML + '\n';
    });
  } catch (err) {
    console.warn('Gagal membaca stylesheet dokumen:', err);
  }

  // Stylesheet mandiri lengkap untuk hasil cetak kedinasan yang presisi dan rapi
  const printCss = `
    @page {
      size: ${sizeRule};
      margin: ${pageMargin};
    }
    
    *, *::before, *::after {
      box-sizing: border-box !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    
    html {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
    }

    body {
      margin: 0 !important;
      padding: 0 !important;
      background: #ffffff !important;
      color: #000000 !important;
      font-family: 'Times New Roman', Times, 'Liberation Serif', serif !important;
      font-size: ${orientation === 'portrait' ? '9pt' : '7.5pt'} !important;
      line-height: 1.25 !important;
      -webkit-font-smoothing: antialiased;
      zoom: ${scalePercent / 100};
    }

    /* Hilangkan semua tombol dan elemen interaktif saat cetak */
    button, input, select, .no-print, .print-hide, .print\\:hidden, [role="button"] {
      display: none !important;
    }

    /* KOP Surat Kedinasan Resmi */
    .kop-table {
      width: 100% !important;
      border-collapse: collapse !important;
      border: none !important;
      margin: 0 0 4px 0 !important;
      table-layout: fixed !important;
    }
    .kop-table td {
      border: none !important;
      padding: 0 4px !important;
      vertical-align: middle !important;
      background: transparent !important;
    }
    .kop-logo-cell {
      width: 12% !important;
      text-align: center !important;
    }
    .kop-logo-cell img, .kop-logo-cell svg {
      max-width: 64px !important;
      max-height: 64px !important;
      width: 64px !important;
      height: 64px !important;
      margin: 0 auto !important;
      display: block !important;
      object-fit: contain !important;
    }
    .kop-text-cell {
      width: 76% !important;
      text-align: center !important;
      line-height: 1.2 !important;
    }
    .kop-line-1 { font-size: 9.5pt !important; font-weight: 800 !important; letter-spacing: 0.5px !important; text-transform: uppercase !important; color: #000000 !important; }
    .kop-line-2 { font-size: 11pt !important; font-weight: 900 !important; letter-spacing: 0.5px !important; text-transform: uppercase !important; color: #000000 !important; }
    .kop-line-3 { font-size: 9.5pt !important; font-weight: 800 !important; letter-spacing: 0.5px !important; text-transform: uppercase !important; color: #000000 !important; }
    .kop-instansi { font-size: 14pt !important; font-weight: 950 !important; letter-spacing: 0.8px !important; text-transform: uppercase !important; margin: 1px 0 !important; color: #000000 !important; }
    .kop-address { font-size: 8pt !important; color: #000000 !important; font-weight: 600 !important; margin-top: 1px !important; }

    /* Garis KOP Ganda Standar Kedinasan (Tebal di atas, tipis di bawah) */
    .kop-double-divider {
      border-bottom: 4px double #000000 !important;
      margin-bottom: 8px !important;
      width: 100% !important;
    }

    /* Judul Dokumen */
    .doc-title-box {
      text-align: center !important;
      margin-bottom: 8px !important;
    }
    .doc-title {
      font-size: 10.5pt !important;
      font-weight: 800 !important;
      text-transform: uppercase !important;
      text-decoration: underline !important;
      margin: 0 !important;
      letter-spacing: 0.5px !important;
    }
    .doc-subtitle {
      font-size: 7.5pt !important;
      font-weight: 700 !important;
      margin-top: 2px !important;
    }

    /* Tabel Data Resmi Kedinasan (Fixed Layout untuk Presisi Sempurna) */
    table.official-data-table {
      width: 100% !important;
      border-collapse: collapse !important;
      margin: 4px 0 8px 0 !important;
      page-break-inside: auto !important;
      table-layout: fixed !important;
    }
    table.official-data-table thead {
      display: table-header-group !important;
    }
    table.official-data-table tfoot {
      display: table-footer-group !important;
    }
    table.official-data-table tr {
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      page-break-after: auto !important;
    }
    table.official-data-table th, 
    table.official-data-table td {
      border: 1pt solid #000000 !important;
      padding: ${orientation === 'portrait' ? '3px 4px' : '2px 2px'} !important;
      font-size: ${orientation === 'portrait' ? '8.5pt' : '6.5pt'} !important;
      color: #000000 !important;
      vertical-align: middle !important;
      word-wrap: break-word !important;
      overflow-wrap: break-word !important;
    }
    table.official-data-table th {
      background-color: #e2e8f0 !important;
      font-weight: 800 !important;
      text-align: center !important;
      line-height: 1.15 !important;
    }
    table.official-data-table td {
      font-weight: 600 !important;
    }
    table.official-data-table tbody tr:nth-child(even) {
      background-color: #f8fafc !important;
    }

    /* Sel matriks harian */
    .date-col-cell {
      text-align: center !important;
      padding: 1px 0px !important;
      font-size: 6pt !important;
      font-family: 'Courier New', Courier, monospace !important;
      font-weight: bold !important;
      letter-spacing: -0.3px !important;
    }

    /* Kolom NIP & Gol */
    .nip-cell {
      font-family: 'Courier New', Courier, monospace !important;
      font-size: 6.5pt !important;
      letter-spacing: -0.2px !important;
      white-space: nowrap !important;
      text-align: center !important;
    }

    /* Helper Alignment & Typography */
    .text-center { text-align: center !important; }
    .text-left { text-align: left !important; }
    .text-right { text-align: right !important; }
    .font-mono { font-family: 'Courier New', Courier, monospace !important; }
    .font-bold { font-weight: bold !important; }
    .font-semibold { font-weight: 600 !important; }
    .uppercase { text-transform: uppercase !important; }
    .whitespace-nowrap { white-space: nowrap !important; }

    /* Kotak Ringkasan & Status */
    .summary-info-box {
      border: 0.75pt solid #000000 !important;
      background-color: #f8fafc !important;
      padding: 3px 6px !important;
      font-size: 7pt !important;
      margin-top: 6px !important;
      display: flex !important;
      justify-content: space-between !important;
      align-items: center !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }

    /* Tabel Tanda Tangan Pengesahan (2 Kolom Bersih Tanpa Border) */
    .signature-table {
      width: 100% !important;
      border-collapse: collapse !important;
      border: none !important;
      margin-top: 14px !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
      table-layout: fixed !important;
    }
    .signature-table td {
      width: 50% !important;
      text-align: center !important;
      vertical-align: top !important;
      border: none !important;
      padding: 0 15px !important;
      background: transparent !important;
      font-size: 8pt !important;
      line-height: 1.3 !important;
    }
    .signature-space {
      height: 52px !important;
    }

    /* Pedoman Singkatan BKD */
    .legend-box {
      margin-top: 10px !important;
      padding-top: 4px !important;
      border-top: 0.75pt solid #000000 !important;
      font-size: 6.5pt !important;
      page-break-inside: avoid !important;
      break-inside: avoid !important;
    }
    .legend-grid {
      display: grid !important;
      grid-template-columns: repeat(4, 1fr) !important;
      gap: 2px 4px !important;
      margin-top: 3px !important;
    }

    /* Highlight Hari Libur & Akhir Pekan */
    .bg-holiday-nas {
      background-color: #ffe4e6 !important;
      color: #9f1239 !important;
    }
    .bg-holiday-inst {
      background-color: #e0e7ff !important;
      color: #312e81 !important;
    }
    .bg-weekend {
      background-color: #f1f5f9 !important;
      color: #64748b !important;
    }

    /* Styling Lembar Presensi Individu */
    .individual-biodata-grid {
      display: grid !important;
      grid-template-columns: 1fr 1fr !important;
      gap: 4px 16px !important;
      font-size: 8pt !important;
      background-color: #f8fafc !important;
      border: 0.75pt solid #cbd5e1 !important;
      padding: 6px 10px !important;
      border-radius: 4px !important;
      margin-bottom: 8px !important;
    }

    .kpi-cards-grid {
      display: grid !important;
      grid-template-columns: repeat(6, 1fr) !important;
      gap: 4px !important;
      margin-bottom: 8px !important;
      text-align: center !important;
    }
    .kpi-card {
      border: 0.75pt solid #cbd5e1 !important;
      background-color: #f8fafc !important;
      padding: 4px 2px !important;
      border-radius: 4px !important;
    }

    /* Pastikan gambar / SVG logo tampil dengan proporsi pas */
    img, svg {
      display: inline-block !important;
      max-width: 100% !important;
    }
  `;

  // Buat atau gunakan iframe cetak dengan dimensi yang valid (bukan 0x0 agar browser render dengan benar)
  let iframe = document.getElementById('epresensi-print-iframe') as HTMLIFrameElement;
  if (!iframe) {
    iframe = document.createElement('iframe');
    iframe.id = 'epresensi-print-iframe';
    iframe.style.position = 'fixed';
    iframe.style.top = '-10000px';
    iframe.style.left = '-10000px';
    iframe.style.width = '1200px';
    iframe.style.height = '900px';
    iframe.style.border = 'none';
    document.body.appendChild(iframe);
  }

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    window.print();
    return;
  }

  iframeDoc.open();
  iframeDoc.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${documentTitle}</title>
  ${parentStyles}
  <style>
    ${printCss}
  </style>
</head>
<body>
  ${sourceEl.innerHTML}
</body>
</html>`);
  iframeDoc.close();

  // Beri jeda secukupnya agar iframe selesai kalkulasi font dan layout sebelum print dialog dibuka
  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } catch (e) {
      console.warn('Gagal memicu iframe print, beralih ke window.print', e);
      window.print();
    }
  }, 400);
}

/**
 * Unduh Dokumen Mandiri Berformat HTML Standar Resmi Kedinasan
 */
export function downloadStandaloneHtmlReport(
  elementId: string, 
  fileName: string, 
  documentTitle: string,
  orientation: 'landscape' | 'portrait' = 'landscape',
  paperSize: 'A4' | 'F4' | 'Legal' = 'A4',
  scalePercent: number = 90
) {
  const sourceEl = document.getElementById(elementId);
  if (!sourceEl) return;

  const sizeRule = getCssPageSizeRule(paperSize, orientation);
  const pageMargin = orientation === 'portrait' ? '10mm 12mm' : '6mm 7mm';

  let parentStyles = '';
  try {
    const headElements = document.querySelectorAll('style, link[rel="stylesheet"]');
    headElements.forEach(el => {
      parentStyles += el.outerHTML + '\n';
    });
  } catch (err) {
    console.warn('Gagal membaca stylesheet dokumen:', err);
  }

  const html = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <title>${documentTitle}</title>
  ${parentStyles}
  <style>
    @page { 
      size: ${sizeRule}; 
      margin: ${pageMargin}; 
    }
    *, *::before, *::after { 
      box-sizing: border-box !important; 
      -webkit-print-color-adjust: exact !important; 
      print-color-adjust: exact !important; 
    }
    html, body { 
      margin: 0; 
      padding: 6px; 
      background: #ffffff; 
      color: #000000; 
      font-family: 'Times New Roman', Times, 'Liberation Serif', serif; 
      font-size: ${orientation === 'portrait' ? '9pt' : '7.5pt'}; 
      line-height: 1.25; 
      zoom: ${scalePercent / 100};
    }
    button, input, select, .no-print, .print-hide, .print\\:hidden { display: none !important; }
    .kop-table { width: 100%; border-collapse: collapse; border: none !important; margin-bottom: 4px; table-layout: fixed; }
    .kop-table td { border: none !important; padding: 0 4px; vertical-align: middle; }
    .kop-logo-cell { width: 12%; text-align: center; }
    .kop-logo-cell img, .kop-logo-cell svg { max-width: 64px; max-height: 64px; width: 64px; height: 64px; display: block; margin: 0 auto; object-fit: contain; }
    .kop-text-cell { width: 76%; text-align: center; line-height: 1.2; }
    .kop-line-1 { font-size: 8.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .kop-line-2 { font-size: 9.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .kop-line-3 { font-size: 8.5pt; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; }
    .kop-instansi { font-size: 13pt; font-weight: 900; text-transform: uppercase; margin: 1px 0; }
    .kop-address { font-size: 7.5pt; color: #111; margin-top: 1px; }
    .kop-double-divider { border-bottom: 3.5px double #000000; margin-bottom: 8px; width: 100%; }
    .doc-title-box { text-align: center; margin-bottom: 8px; }
    .doc-title { font-size: 10.5pt; font-weight: 800; text-transform: uppercase; text-decoration: underline; margin: 0; }
    .doc-subtitle { font-size: 7.5pt; font-weight: 700; margin-top: 2px; }
    table.official-data-table { width: 100%; border-collapse: collapse; margin-top: 4px; table-layout: fixed; }
    table.official-data-table thead { display: table-header-group; }
    table.official-data-table tr { page-break-inside: avoid; break-inside: avoid; }
    table.official-data-table th, table.official-data-table td { border: 0.75pt solid #000000; padding: 2px 2px; font-size: 6.5pt; color: #000000; vertical-align: middle; word-wrap: break-word; }
    table.official-data-table th { background-color: #f0f2f5; font-weight: 700; text-align: center; line-height: 1.15; }
    .text-center { text-align: center; }
    .text-right { text-align: right; }
    .text-left { text-align: left; }
    .font-mono { font-family: 'Courier New', Courier, monospace; }
    .font-bold { font-weight: bold; }
    .summary-info-box { border: 0.75pt solid #000000; background-color: #f8fafc; padding: 3px 6px; font-size: 7pt; margin-top: 6px; display: flex; justify-content: space-between; align-items: center; page-break-inside: avoid; }
    .signature-table { width: 100%; border-collapse: collapse; border: none !important; margin-top: 14px; page-break-inside: avoid; break-inside: avoid; table-layout: fixed; }
    .signature-table td { width: 50%; text-align: center; vertical-align: top; border: none !important; padding: 0 15px; font-size: 8pt; line-height: 1.3; }
    .signature-space { height: 52px; }
    .legend-box { margin-top: 10px; padding-top: 4px; border-top: 0.75pt solid #000000; font-size: 6.5pt; page-break-inside: avoid; break-inside: avoid; }
    .legend-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 2px 4px; margin-top: 3px; }
  </style>
</head>
<body onload="window.print()">
  ${sourceEl.innerHTML}
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fileName.endsWith('.html') ? fileName : `${fileName}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
