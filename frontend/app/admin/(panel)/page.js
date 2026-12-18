'use client';
import { useApi } from '../../../lib/api';
import { Bars } from '../../../components/ui';
export default function Dashboard() {
  const [s] = useApi('/admin/stats'); if (!s || !s.totals) return <p className="mu">Loading…</p>;
  const t = s.totals, mx = Math.max(1, ...s.updates.map(u => u.views));
  return (<><h2>Dashboard</h2>
    <div className="kp">{[[t.siteViews, 'Total site views'], [t.updateViews, 'Tech update views'], [t.messages, 'Website requests / messages'], [t.invoices, 'Invoices generated'], [t.applications, 'Job applications']].map(k => <div className="card" key={k[1]}><b>{k[0]}</b><span>{k[1]}</span></div>)}</div>
    <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit,minmax(340px,1fr))', margin: 0 }}>
      <div className="card"><h3 style={{ margin: 0 }}>Site views · last 7 days</h3><Bars d={s.site} /></div>
      <div className="card"><h3 style={{ margin: '0 0 10px' }}>Views per technical update</h3>{s.updates.length ? s.updates.map(u => <div className="hb" key={u.title}><span>{u.title.slice(0, 18)}…</span><i style={{ width: u.views / mx * 100 + '%' }} /><b>{u.views}</b></div>) : <p className="mu">No updates yet.</p>}</div>
      <div className="card"><h3 style={{ margin: 0 }}>Requests / messages · 7 days</h3><Bars d={s.msgs} /></div>
      <div className="card"><h3 style={{ margin: 0 }}>Invoices generated · 7 days</h3><Bars d={s.invs} /></div></div></>);
}
