'use client';
import { api, useApi, remove } from '../../../../lib/api';
import { fmtD } from '../../../../lib/invoice';
import { Empty } from '../../../../components/ui';
export default function Messages() {
  const [list, load] = useApi('/admin/messages');
  return (<><h2>Messages &amp; website orders</h2><div className="list">{list?.length ? list.map(x => <div className="card" key={x.id} style={x.read ? {} : { borderColor: 'var(--g)' }}><div className="row"><div>
    <b>{x.name}</b> <span className="tag" style={{ margin: 0 }}>{x.service}</span>{!x.read && <> <span className="badge">new</span></>}
    <div className="mu">{x.email} · {x.phone} · Budget: {x.budget || '—'} · {fmtD(x.date)}</div><p style={{ margin: '8px 0 0', whiteSpace: 'pre-wrap' }}>{x.msg}</p></div>
    <div style={{ display: 'flex', gap: 8 }}><button className="btn o s" onClick={async () => { await api(`/admin/messages/${x.id}/read`, { method: 'PATCH' }); load(); }}>{x.read ? 'Mark unread' : 'Mark read'}</button><button className="btn d s" onClick={() => remove('/admin/messages/' + x.id, load)}>Delete</button></div></div></div>) : <Empty t="No messages yet." />}</div></>);
}
