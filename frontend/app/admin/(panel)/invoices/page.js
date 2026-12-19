export const esc = s =>
  String(s ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[c]));

export const LOGO = (s = 46) =>
  `<svg viewBox="0 0 100 100" fill="none" width="${s}" height="${s}"><path d="M27 33L11 50L27 67M73 33L89 50L73 67" stroke="#C59B4E" stroke-width="4.5"/><path d="M62 24C56 17 41 17 37 28C33 38 45 45 50 50C55 55 67 62 63 72C59 83 44 83 38 76" stroke="#C59B4E" stroke-width="4.2" stroke-linecap="round"/><path d="M58 26C53 20 42 20 39 29C36 37 47 43 52 48C57 53 69 60 65 71C61 80 48 81 42 75" stroke="#C59B4E" stroke-width="2" stroke-linecap="round"/><path d="M21 79L31 79L69 21L79 21" stroke="#C59B4E" stroke-width="3.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

export const fmtD = d => (d ? d.split('-').reverse().join('/') : '[DD/MM/YYYY]');

export function words(n) {
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
    'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = [
    '', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety',
  ];

  const twoDigits = num => {
    num = Math.floor(num);
    if (num < 20) return ones[num];
    const t = Math.floor(num / 10);
    const o = num % 10;
    return tens[t] + (o ? ' ' + ones[o] : '');
  };

  const threeDigits = num => {
    num = Math.floor(num);
    const h = Math.floor(num / 100);
    const rem = num % 100;
    let out = '';
    if (h) out += ones[h] + ' Hundred';
    if (rem) out += (out ? ' ' : '') + twoDigits(rem);
    return out;
  };

  let num = Math.round(Number(n) || 0);
  if (num === 0) return 'Zero';

  const parts = [];
  const crore = Math.floor(num / 1e7);
  if (crore) {
    parts.push(`${threeDigits(crore)} Crore`);
    num %= 1e7;
  }

  const lakh = Math.floor(num / 1e5);
  if (lakh) {
    parts.push(`${twoDigits(lakh)} Lakh`);
    num %= 1e5;
  }

  const thousand = Math.floor(num / 1e3);
  if (thousand) {
    parts.push(`${twoDigits(thousand)} Thousand`);
    num %= 1e3;
  }

  if (num) parts.push(threeDigits(num));

  return parts.join(' ');
}

export const inr = n =>
  '₹ ' + Number(n || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export function invHTML(v, S = {}) {
  const items = Array.isArray(v?.items) ? v.items : [];
  const sub = items.reduce(
    (a, i) => a + (Number(i.rate) || 0) * (Number(i.qty) || 0),
    0
  );
  const adv = Number(v?.adv) || 0;
  const tot = Math.max(0, sub - adv);
  const ph = (x, p) => (x ? esc(x) : `[${p}]`);

  return `<div class="inv"><div class="top"></div><div class="in"><div class="h"><div style="display:flex;gap:12px;align-items:center;margin-top:8px"><div>${LOGO(80)}<div style="font:600 22px 'Cormorant Garamond';letter-spacing:.1em;margin-top:2px">SYNTAX STUDIO</div><div class="gl" style="text-align:center;font-size:7.5px">WEB DEVELOPER</div></div></div>
 <div style="width:330px"><h1>INVOICE</h1><div style="text-align:right"><b style="font-size:14px">${esc(S.name)}</b><div class="sm">Syntax Studio, Freelance Web Developer</div><div class="sm">${esc(S.addr)}</div><div class="sm">${esc(S.iphone)} | ${esc(S.email)}</div></div></div></div>
 <div class="h" style="margin-top:34px"><div><div class="gl">Billed to</div><b style="font-size:14px;display:block;margin-top:4px">${esc(v?.name)}</b><div class="sm" style="width:240px">${esc(v?.addr)}${v?.pin ? ' – ' + esc(v.pin) : ''}</div><div class="sm">${esc(v?.phone)}</div><div class="sm">${esc(v?.email)}</div></div>
 <div style="width:300px;font-size:11.5px">${[['Invoice number:', v?.no], ['Invoice date:', fmtD(v?.date)], ['Due date:', fmtD(v?.due)]].map(r => `<div style="display:flex;justify-content:space-between;margin-bottom:9px"><i>${r[0]}</i><i style="color:#475569">${esc(r[1])}</i></div>`).join('')}</div></div>
 <table style="margin-top:44px"><tr><th>DESCRIPTION</th><th>RATE</th><th>QTY</th><th>AMOUNT</th></tr>${items.map(i => {
    const qty = Number(i.qty) || 0;
    const rate = Number(i.rate) || 0;
    return `<tr><td><b>${esc(i.d)}</b>${i.sub ? `<div class="sm" style="font-size:10px">${esc(i.sub)}</div>` : ''}</td><td>${rate ? inr(rate) : 'Included'}</td><td>${esc(qty)}</td><td>${rate ? inr(rate * qty) : 'Included'}</td></tr>`;
  }).join('')}</table>
 <div style="width:300px;margin:18px 0 0 auto;font-size:12px"><div style="display:flex;justify-content:space-between;padding:5px 12px"><b>Subtotal:</b><i>${inr(sub)}</i></div><div style="display:flex;justify-content:space-between;padding:5px 12px"><b>GST:</b><i>Not applicable</i></div><div style="display:flex;justify-content:space-between;padding:5px 12px"><b>Advance received:</b><i>– ${inr(adv)}</i></div><div class="tot"><span><i>Total due:</i></span><span>${inr(tot)}</span></div><div class="sm" style="text-align:right;font-size:10px;margin-top:8px">Amount in words: Rupees ${words(tot)} Only</div></div>
 <div style="border-top:1px solid #C59B4E;margin-top:62px;padding-top:16px;display:flex;justify-content:space-between"><div style="width:300px"><div class="gl" style="font-size:8px">Authorised signature</div><div style="font:600 36px 'Dancing Script',cursive;color:#1e2a78;border-bottom:1.5px solid #0F172A;padding:6px 0 2px;margin-top:4px">${esc(S.name)}</div><b style="display:block;margin-top:5px">${esc(S.name)}</b><div class="sm">Syntax Studio</div></div>
 <div style="width:310px;font-size:11.5px"><div class="gl" style="margin-bottom:8px">Please make payment to</div>${[['Account name', S.accName], ['Bank', S.bank, 'Bank Name'], ['Account no.', S.accNo, 'Account Number'], ['IFSC', S.ifsc, 'IFSC Code'], ['UPI ID', S.upi, 'yourname@upi'], ['PAN', S.pan, 'PAN']].map(r => `<div style="display:flex;justify-content:space-between;margin-bottom:4px"><i style="color:#64748b">${r[0]}</i><b>${ph(r[1], r[2])}</b></div>`).join('')}</div></div></div>
 <div class="ft">This is a non-GST invoice. The supplier is not registered under GST.<br>Payment due within 7 days. Source files, hosting and admin access are handed over on full payment.<br><b style="color:#C59B4E;font-size:12px">Thank you for your business</b></div></div>`;
}

const BASE_PRINT_CSS = `
  * { box-sizing: border-box; }
  body { margin: 0; padding: 24px; background: #f8fafc; color: #0f172a; font-family: system-ui, -apple-system, sans-serif; }
  .inv { width: 794px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; }
  .top { height: 8px; background: #C59B4E; }
  .in { padding: 32px 40px; }
  .h { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; }
  .gl { color: #9A732E; text-transform: uppercase; letter-spacing: .12em; font-size: 9px; font-weight: 600; }
  .sm { color: #475569; font-size: 11.5px; line-height: 1.45; }
  h1 { margin: 0 0 8px; font-size: 28px; letter-spacing: .18em; text-align: right; color: #0f172a; }
  table { width: 100%; border-collapse: collapse; font-size: 12px; }
  th { text-align: left; padding: 10px 12px; background: #0f172a; color: #fff; font-size: 10px; letter-spacing: .1em; }
  td { padding: 10px 12px; border-bottom: 1px solid #e2e8f0; vertical-align: top; }
  .tot { display: flex; justify-content: space-between; padding: 10px 12px; margin-top: 6px; background: #fef9ec; border-top: 2px solid #C59B4E; font-weight: 700; font-size: 14px; }
  .ft { padding: 18px 40px 28px; border-top: 1px solid #e2e8f0; text-align: center; font-size: 11px; color: #64748b; line-height: 1.6; }
  @media print { body { padding: 0; background: #fff; } .inv { border: none; width: 100%; } }
`;

function buildDocumentHTML(v, S = {}, extraCss = '') {
  return `<!doctype html><html><head><meta charset="utf-8"><title>${esc(v?.no || 'Invoice')}</title><link rel="preconnect" href="https://fonts.googleapis.com"><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&family=Dancing+Script:wght@600&display=swap"><style>${BASE_PRINT_CSS}\n${extraCss}</style></head><body>${invHTML(v, S)}</body></html>`;
}

export function openInvoicePreview(v, S = {}, extraCss = '') {
  if (typeof window === 'undefined') return;
  const win = window.open('', '_blank', 'width=900,height=760');
  if (!win) {
    throw new Error('Popup blocked. Allow popups for this site to preview the invoice.');
  }
  win.document.open();
  win.document.write(buildDocumentHTML(v, S, extraCss));
  win.document.close();
  win.focus();
  setTimeout(() => {
    try {
      win.print();
    } catch {}
  }, 350);
}

export async function downloadInvoicePDF(v, S = {}, extraCss = '') {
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
      scale: 1.5,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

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

    const safeNo = String(v?.no || 'invoice').replace(/[^a-zA-Z0-9-_]/g, '_');
    pdf.save(`${safeNo}.pdf`);
  } catch {
    openInvoicePreview(v, S, extraCss);
  } finally {
    host.remove();
  }
}