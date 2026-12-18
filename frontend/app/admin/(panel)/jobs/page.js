'use client';
import { api, useApi, remove, submitJSON, toast } from '../../../../lib/api';
import { fmtD } from '../../../../lib/invoice';
import { Empty } from '../../../../components/ui';
export default function Jobs() {
  const [list, load] = useApi('/admin/jobs');
  return (<><h2>Job posts</h2>
    <form className="card" onSubmit={e => submitJSON(e, async f => { await api('/admin/jobs', { method: 'POST', body: f }); e.target.reset(); toast('Job published to Careers'); load(); })}>
      <div className="two"><div><label>Job title</label><input name="title" required /></div><div><label>Type</label><input name="type" placeholder="Full-time · Remote" required /></div><div><label>Location</label><input name="loc" required /></div></div>
      <label>Description</label><textarea name="desc" rows={3} required /><button className="btn" style={{ marginTop: 16 }}>Publish to Careers</button></form>
    <div className="list" style={{ marginTop: 20 }}>{list?.length ? list.map(j => <div className="card" key={j.id}><div className="row"><div><b>{j.title}</b><div className="mu">{j.type} · {j.loc} · {fmtD(j.date)}</div></div><button className="btn d s" onClick={() => remove('/admin/jobs/' + j.id, load)}>Delete</button></div></div>) : <Empty t="No jobs posted." />}</div></>);
}
