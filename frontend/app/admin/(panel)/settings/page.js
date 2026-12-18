'use client';
import { api, useApi, submitJSON, toast } from '../../../../lib/api';
export default function Settings() {
  const [S] = useApi('/admin/settings'); if (!S || !S.username) return <p className="mu">Loading…</p>;
  const F = (k, l, t = 'text', ph) => <div><label>{l}</label><input name={k} type={t} defaultValue={t === 'password' ? '' : S[k] || ''} placeholder={ph} /></div>;
  const G = (title, note, children) => <div className="card" style={{ marginTop: 14 }}><h3 className="serif" style={{ margin: 0 }}>{title} <span className="mu">{note}</span></h3><div className="two">{children}</div></div>;
  return (<><h2>Settings</h2>
    <form onSubmit={e => submitJSON(e, async f => { await api('/admin/settings', { method: 'PUT', body: f }); toast('Settings saved'); e.target.password.value = ''; })}>
      {G('Login', '(leave password blank to keep it)', <>{F('username', 'User ID')}{F('password', 'New password (min 8 chars)', 'password')}</>)}
      {G('Public contact', '(website footer & invoice)', <>{F('name', 'Display name')}{F('email', 'Email', 'email')}{F('mobile', 'Mobile no. (website)')}</>)}
      {G('Social links', '(website, must start with https://)', <>{F('li', 'LinkedIn')}{F('x', 'X')}{F('ig', 'Instagram')}</>)}
      {G('Invoice details', '(invoices only)', <>{F('pan', 'PAN card no.')}{F('accName', 'Account name')}{F('bank', 'Bank name')}{F('accNo', 'Account no.')}{F('ifsc', 'IFSC code')}{F('upi', 'UPI ID')}{F('addr', 'Address')}{F('iphone', 'Phone no.')}</>)}
      <button className="btn" style={{ marginTop: 16 }}>Save settings</button></form></>);
}
