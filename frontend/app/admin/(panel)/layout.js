'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { api } from '../../../lib/api';
import { Burger, Logo } from '../../../components/ui';
const TABS = [['/admin', 'Dashboard'], ['/admin/jobs', 'Job posts'], ['/admin/updates', 'Tech updates'], ['/admin/applications', 'Applications'], ['/admin/messages', 'Messages'], ['/admin/invoices', 'Invoices'], ['/admin/settings', 'Settings']];
export default function PanelLayout({ children }) {
  const p = usePathname(), r = useRouter(), [ok, setOk] = useState(false), [unread, setUnread] = useState(0), [open, setOpen] = useState(false);
  useEffect(() => {
    setOpen(false);
    if (!localStorage.getItem('ss_token')) { r.replace('/admin/login'); return; }
    setOk(true); api('/admin/stats').then(s => setUnread(s.totals.unread)).catch(() => {});
  }, [p, r]);
  if (!ok) return null;
  return (<div className="adm"><aside className={'side' + (open ? ' open' : '')}>
    <div className="sidehead">
      <div className="brand" style={{ padding: '6px 10px 18px', color: '#fff' }}><Logo s={34} /><span><b style={{ fontSize: 16 }}>SYNTAX</b><small>ADMIN</small></span></div>
      <Burger open={open} onClick={() => setOpen(!open)} />
    </div>
    <div className="sidelinks">
      {TABS.map(t => <Link key={t[0]} href={t[0]}><button className={p === t[0] ? 'on' : ''} style={{ width: '100%' }}>{t[1]}{t[0].endsWith('messages') && unread ? <span className="badge">{unread}</span> : null}</button></Link>)}
      <div style={{ flex: 1 }} /><Link href="/"><button style={{ width: '100%' }}>← View site</button></Link>
      <button onClick={() => { localStorage.removeItem('ss_token'); r.push('/admin/login'); }}>Log out</button>
    </div>
  </aside><main className="main">{children}</main></div>);
}