'use client';
import { useState } from 'react';
import { api, useApi, remove, submitJSON, toast } from '../../../../lib/api';
import { invHTML, fmtD, inr } from '../../../../lib/invoice';
import { Empty, Modal } from '../../../../components/ui';
const today = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return d.toISOString().slice(0, 10); };
async function download(v, S) {
  const h = document.createElement('div'); h.style.cssText = 'position:fixed;left:-9999px;top:0'; h.innerHTML = invHTML(v, S); document.body.append(h);
  try {
    await document.fonts.ready;
    const html2canvas = (await import('html2canvas')).default, { jsPDF } = await import('jspdf');
    const c = await html2canvas(h.firstChild, { scale: 2, backgroundColor: '#fff' }), p = new jsPDF('p', 'pt', 'a4');
    p.addImage(c.toDataURL('image/jpeg', .95), 'JPEG', 0, 0, 595.28, 841.89); p.save(v.no + '.pdf');
  } catch { toast('Could not create the PDF'); }
  h.remove();
}
export default function Invoices() {
  const [list, load] = useApi('/admin/invoices'), [S] = useApi('/admin/settings'), [view, setView] = useState(null);
  return (<><h2>Invoices</h2>
    <form className="card" onSubmit={e => submitJSON(e, async f => {
      const v = await api('/admin/invoices', { method: 'POST', body: { name: f.name, phone: f.phone, email: f.email, pin: f.pin, addr: f.addr, date: f.date, due: f.due, adv: f.adv, items: [{ d: f.d, sub: f.sub, rate: f.rate, qty: f.qty }] } });
      toast(v.no + ' generated'); e.target.reset(); load();
    })}>
      <div className="two"><div><label>Client name</label><input name="name" required /></div><div><label>Phone no.</label><input name="phone" required /></div><div><label>Email</label><input name="email" type="email" required /></div><div><label>Pincode</label><input name="pin" pattern="[0-9]{6}" maxLength={6} required /></div></div>
      <label>Address</label><input name="addr" required />
      <div className="two"><div><label>Invoice generation date</label><input name="date" type="date" defaultValue={today()} required /></div><div><label>Due date</label><input name="due" type="date" defaultValue={today(7)} required /></div>
        <div><label>Service description</label><input name="d" defaultValue="Website design & development" required /></div><div><label>Details (optional)</label><input name="sub" /></div>
        <div><label>Rate (₹)</label><input name="rate" type="number" min="0" step="0.01" required /></div><div><label>Qty</label><input name="qty" type="number" min="1" defaultValue={1} required /></div></div>
      <label>Advance received (₹)</label><input name="adv" type="number" min="0" defaultValue={0} /><button className="btn" style={{ marginTop: 16 }}>Generate invoice</button></form>
    <div className="list" style={{ marginTop: 20 }}>{list?.length ? list.map(v => { const t = v.items.reduce((a, i) => a + i.rate * i.qty, 0) - v.adv; return (
      <div className="card" key={v.id}><div className="row"><div><b>{v.no}</b> · {v.name}<div className="mu">{fmtD(v.date)} → due {fmtD(v.due)} · {inr(t)}</div></div>
        <div style={{ display: 'flex', gap: 8 }}><button className="btn o s" onClick={() => setView(v)}>Preview</button><button className="btn s" onClick={() => S && download(v, S)}>Download PDF</button><button className="btn d s" onClick={() => remove('/admin/invoices/' + v.id, load)}>Delete</button></div></div></div>); }) : <Empty t="No invoices yet." />}</div>
    {view && S && <Modal onClose={() => setView(null)}><div style={{ overflow: 'auto', maxHeight: '80vh' }}><div style={{ zoom: .62 }} dangerouslySetInnerHTML={{ __html: invHTML(view, S) }} /></div></Modal>}</>);
}
