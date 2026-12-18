'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api, submitJSON } from '../../../lib/api';
import { Logo } from '../../../components/ui';
export default function Login() {
  const r = useRouter(), [err, setErr] = useState('');
  return (<div className="login"><div>
    <div className="brand" style={{ justifyContent: 'center' }}><Logo s={46} /><span><b>SYNTAX STUDIO</b><small>ADMIN PORTAL</small></span></div>
    <form onSubmit={e => submitJSON(e, async f => { try { const { token } = await api('/public/login', { method: 'POST', body: f }); localStorage.setItem('ss_token', token); r.push('/admin'); } catch (x) { setErr(x.message); } })}>
      <label>User ID</label><input name="user" required autoFocus /><label>Password</label><input name="pass" type="password" required />
      <p style={{ color: '#dc2626', fontSize: 13, margin: '10px 0 0' }}>{err}</p>
      <button className="btn" style={{ width: '100%', justifyContent: 'center', marginTop: 18 }}>Sign in</button></form>
    <p className="mu" style={{ textAlign: 'center', marginTop: 16 }}><Link href="/" style={{ color: 'var(--g)' }}>← Back to website</Link></p></div></div>);
}
