'use client';
import { useApi, remove } from '../../../../lib/api';
import { fmtD } from '../../../../lib/invoice';
import { Empty } from '../../../../components/ui';
export default function Applications() {
  const [list, load] = useApi('/admin/applications');
  return (<><h2>Applications</h2><div className="list">{list?.length ? list.map(a => <div className="card" key={a.id}><div className="row"><div>
    <b>{a.name}</b> <span className="tag" style={{ margin: 0 }}>{a.job}</span><div className="mu">{a.email} · {a.phone} · {fmtD(a.date)}</div>
    {a.link && <a className="mu" style={{ color: 'var(--g)' }} href={a.link} target="_blank" rel="noopener noreferrer">View resume / portfolio</a>}<p style={{ margin: '8px 0 0' }}>{a.note}</p></div>
    <button className="btn d s" onClick={() => remove('/admin/applications/' + a.id, load)}>Delete</button></div></div>) : <Empty t="No applications yet." />}</div></>);
}
