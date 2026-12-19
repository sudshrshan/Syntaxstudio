'use client';
export const dynamic = 'force-dynamic';

import { useState } from 'react';
import { api, useApi, remove, toast } from '../../../../lib/api';
import { invHTML, fmtD, inr } from '../../../../lib/invoice';
import { Empty, Modal } from '../../../../components/ui';

const today = (offset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const emptyItem = () => ({ d: 'Website design & development', sub: '', qty: 1, rate: '' });

const emptyForm = () => ({
  name: '',
  phone: '',
  email: '',
  pin: '',
  addr: '',
  date: today(),
  due: today(7),
  adv: 0,
  items: [emptyItem()],
});

async function download(v, S) {
  const h = document.createElement('div');
  h.style.cssText = 'position:fixed;left:-9999px;top:0;width:794px;background:#fff';
  h.innerHTML = invHTML(v, S);
  document.body.append(h);
  try {
    const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
      import('html2canvas'),
      import('jspdf'),
    ]);
    const target = h.firstElementChild || h;
    const c = await html2canvas(target, {
      scale: 1.5,
      useCORS: true,
      logging: false,
      backgroundColor: '#fff',
    });
    const pdf = new jsPDF({ orientation: 'p', unit: 'pt', format: 'a4', compress: true });
    const pageW = pdf.internal.pageSize.getWidth();
    const pageH = pdf.internal.pageSize.getHeight();
    const imgH = (c.height * pageW) / c.width;
    let left = imgH;
    let y = 0;

    pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, y, pageW, imgH, undefined, 'FAST');
    left -= pageH;
    while (left > 0) {
      y = left - imgH;
      pdf.addPage();
      pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', 0, y, pageW, imgH, undefined, 'FAST');
      left -= pageH;
    }
    pdf.save(`${v.no || 'invoice'}.pdf`);
  } catch {
    toast('Could not create the PDF');
  } finally {
    h.remove();
  }
}

export default function Invoices() {
  const [list, load] = useApi('/admin/invoices');
  const [S] = useApi('/admin/settings');
  const [view, setView] = useState(null);
  const [f, setF] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  const setField = (k, v) => setF(p => ({ ...p, [k]: v }));
  const setItem = (i, k, v) =>
    setF(p => ({ ...p, items: p.items.map((it, idx) => (idx === i ? { ...it, [k]: v } : it)) }));
  const addItem = () => setF(p => ({ ...p, items: [...p.items, emptyItem()] }));
  const delItem = i =>
    setF(p => ({ ...p, items: p.items.length > 1 ? p.items.filter((_, idx) => idx !== i) : [emptyItem()] }));

  const subtotal = (f.items || []).reduce((a, i) => a + (Number(i.qty) || 0) * (Number(i.rate) || 0), 0);
  const totalDue = Math.max(0, subtotal - (Number(f.adv) || 0));

  async function onSubmit(e) {
    e.preventDefault();
    const items = (f.items || [])
      .map(i => ({
        d: String(i.d || '').trim(),
        sub: String(i.sub || '').trim(),
        qty: Math.max(1, Number(i.qty) || 1),
        rate: Math.max(0, Number(i.rate) || 0),
      }))
      .filter(i => i.d);

    if (!items.length) return toast('Add at least one product or service');

    setSaving(true);
    try {
      const v = await api('/admin/invoices', {
        method: 'POST',
        body: {
          name: f.name,
          phone: f.phone,
          email: f.email,
          pin: f.pin,
          addr: f.addr,
          date: f.date,
          due: f.due,
          adv: Number(f.adv) || 0,
          items,
        },
      });
      toast(`${v.no} generated`);
      setF(emptyForm());
      load();
    } catch (err) {
      toast(err.message || 'Failed to generate invoice');
    } finally {
      setSaving(false);
    }
  }

  async function onDownload(v) {
    if (!S) return;
    setDownloadingId(v.id);
    try {
      await download(v, S);
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <>
      <h2>Invoices</h2>
      <form className="card" onSubmit={onSubmit}>
        <div className="two">
          <div><label>Client name</label><input value={f.name} onChange={e => setField('name', e.target.value)} required /></div>
          <div><label>Phone no.</label><input value={f.phone} onChange={e => setField('phone', e.target.value)} required /></div>
          <div><label>Email</label><input type="email" value={f.email} onChange={e => setField('email', e.target.value)} required /></div>
          <div><label>Pincode</label><input pattern="[0-9]{6}" maxLength={6} value={f.pin} onChange={e => setField('pin', e.target.value)} required /></div>
        </div>
        <label>Address</label>
        <input value={f.addr} onChange={e => setField('addr', e.target.value)} required />

        <div className="two">
          <div><label>Invoice generation date</label><input type="date" value={f.date} onChange={e => setField('date', e.target.value)} required /></div>
          <div><label>Due date</label><input type="date" value={f.due} onChange={e => setField('due', e.target.value)} required /></div>
        </div>

        <div style={{ marginTop: 18 }}>
          <div className="row" style={{ marginBottom: 8 }}>
            <b>Products / Services</b>
            <button type="button" className="btn o s" onClick={addItem}>+ Add item</button>
          </div>
          {(f.items || []).map((it, i) => (
            <div className="card" key={i} style={{ padding: 14, marginBottom: 10 }}>
              <div className="two">
                <div><label>Product / service</label><input value={it.d} onChange={e => setItem(i, 'd', e.target.value)} required /></div>
                <div><label>Details (optional)</label><input value={it.sub} onChange={e => setItem(i, 'sub', e.target.value)} /></div>
                <div><label>Quantity</label><input type="number" min="1" value={it.qty} onChange={e => setItem(i, 'qty', e.target.value)} required /></div>
                <div><label>Price / rate (₹)</label><input type="number" min="0" step="0.01" value={it.rate} onChange={e => setItem(i, 'rate', e.target.value)} required /></div>
              </div>
              <div className="row" style={{ marginTop: 8 }}>
                <span className="mu">Line total: {inr((Number(it.qty) || 0) * (Number(it.rate) || 0))}</span>
                {f.items.length > 1 && (
                  <button type="button" className="btn d s" onClick={() => delItem(i)}>Remove</button>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="two">
          <div><label>Advance received (₹)</label><input type="number" min="0" value={f.adv} onChange={e => setField('adv', e.target.value)} /></div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingBottom: 4 }}>
            <span className="mu">Subtotal: {inr(subtotal)}</span>
            <b>Total due: {inr(totalDue)}</b>
          </div>
        </div>

        <button className="btn" style={{ marginTop: 16 }} disabled={saving}>
          {saving ? 'Generating...' : 'Generate invoice'}
        </button>
      </form>

      <div className="list" style={{ marginTop: 20 }}>
        {list?.length ? list.map(v => {
          const items = v.items || [];
          const sub = items.reduce((a, i) => a + (Number(i.rate) || 0) * (Number(i.qty) || 0), 0);
          const t = Math.max(0, sub - (Number(v.adv) || 0));
          return (
            <div className="card" key={v.id}>
              <div className="row">
                <div>
                  <b>{v.no}</b> · {v.name}
                  <div className="mu">{fmtD(v.date)} → due {fmtD(v.due)} · {inr(t)}</div>
                  {!!items.length && (
                    <div className="mu" style={{ marginTop: 6 }}>
                      {items.map((it, idx) => (
                        <div key={idx}>
                          {it.d} — {it.qty} × {inr(it.rate)} = <b>{inr((Number(it.qty) || 0) * (Number(it.rate) || 0))}</b>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button type="button" className="btn o s" onClick={() => setView(v)}>Preview</button>
                  <button type="button" className="btn s" disabled={!S || downloadingId === v.id} onClick={() => onDownload(v)}>
                    {downloadingId === v.id ? 'Generating...' : 'Download PDF'}
                  </button>
                  <button type="button" className="btn d s" onClick={() => remove('/admin/invoices/' + v.id, load)}>Delete</button>
                </div>
              </div>
            </div>
          );
        }) : <Empty t="No invoices yet." />}
      </div>

      {view && S && (
        <Modal onClose={() => setView(null)}>
          <div style={{ overflow: 'auto', maxHeight: '80vh' }}>
            <div style={{ zoom: 0.62 }} dangerouslySetInnerHTML={{ __html: invHTML(view, S) }} />
          </div>
        </Modal>
      )}
    </>
  );
}