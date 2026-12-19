export async function downloadInvoicePDF(v, S, extraCss = '') {
  if (typeof document === 'undefined') return;

  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = '794px';
  host.style.background = '#ffffff';
  host.innerHTML = `<style>${BASE_PRINT_CSS}\n${extraCss}</style>${invHTML(v, S)}`;
  document.body.appendChild(host);

  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ]);

    const target = host.querySelector('.inv') || host;
    const canvas = await html2canvas(target, {
      scale: 1.5,              // Crisp A4 output, ~44% fewer pixels than scale: 2
      useCORS: true,
      logging: false,          // Avoids console overhead
      backgroundColor: '#ffffff',
    });

    // JPEG is much smaller and faster to encode/embed than PNG
    const imgData = canvas.toDataURL('image/jpeg', 0.92);
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'pt',
      format: 'a4',
      compress: true,
    });

    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgH = (canvas.height * pageW) / canvas.width;

    let heightLeft = imgH;
    let position = 0;

    pdf.addImage(imgData, 'JPEG', 0, position, pageW, imgH, undefined, 'FAST');
    heightLeft -= pageH;

    while (heightLeft > 0) {
      position = heightLeft - imgH;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, pageW, imgH, undefined, 'FAST');
      heightLeft -= pageH;
    }

    const safeNo = String(v.no || 'invoice').replace(/[^a-zA-Z0-9-_]/g, '_');
    pdf.save(`${safeNo}.pdf`);
  } catch {
    openInvoicePreview(v, S, extraCss);
  } finally {
    host.remove();
  }
}