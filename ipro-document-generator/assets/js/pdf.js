/**
 * I-Pro Solutions - PDF Export Module
 * Generates professional A4 PDFs using html2pdf.js
 */

const PDFExport = {
  async download(docId) {
    const doc = Storage.getDocumentById(docId);
    if (!doc) { Utils.showToast('Document not found.', 'error'); return; }

    Utils.showToast('Generating PDF… please wait.', 'info');

    const html = Templates.generateDocumentHTML(doc);
    const settings = Storage.getSettings();

    // Create hidden container
    const container = document.createElement('div');
    container.innerHTML = html;
    container.style.cssText = `
      position: fixed; left: -9999px; top: 0;
      width: 794px; background: white;
      font-family: 'Inter', sans-serif;
      z-index: -1;
    `;
    document.body.appendChild(container);

    const options = {
      margin: [0, 0, 0, 0],
      filename: `${doc.docNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#ffffff',
        logging: false,
      },
      jsPDF: {
        unit: 'mm',
        format: 'a4',
        orientation: 'portrait',
      },
      pagebreak: { mode: ['avoid-all', 'css', 'legacy'] },
    };

    try {
      await html2pdf().from(container).set(options).save();
      Utils.showToast(`${doc.docNumber}.pdf downloaded!`, 'success');
      Storage.logActivity(`Downloaded PDF: ${doc.docNumber}`);
    } catch (e) {
      console.error('PDF generation error:', e);
      Utils.showToast('PDF generation failed. Try printing instead.', 'error');
    } finally {
      document.body.removeChild(container);
    }
  },

  async print(docId) {
    const doc = Storage.getDocumentById(docId);
    if (!doc) return;
    const html = Templates.generateDocumentHTML(doc);
    const settings = Storage.getSettings();

    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${doc.docNumber} - ${settings.companyName}</title>
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Inter', sans-serif; background: white; }
          @page { size: A4; margin: 0; }
          @media print {
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>${html}</body>
      </html>
    `);
    win.document.close();
    win.onload = () => { win.focus(); win.print(); };
  },
};

window.PDFExport = PDFExport;
