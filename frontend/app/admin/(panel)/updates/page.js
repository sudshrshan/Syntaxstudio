'use client';
import { api, useApi, remove, submitJSON, toast } from '../../../../lib/api';
import { fmtD } from '../../../../lib/invoice';
import { Empty } from '../../../../components/ui';
export default function Updates() {
  const [list, load] = useApi('/admin/updates');
  return (<><h2>Technical updates</h2>
    <form className="card" onSubmit={e => submitJSON(e, async f => { await api('/admin/updates', { method: 'POST', body: f }); e.target.reset(); toast('Update is live'); load(); })}>
      <label>Title</label><input name="title" required /><label>Content</label><textarea name="body" rows={5} required /><button className="btn" style={{ marginTop: 16 }}>Publish update</button></form>
    <div className="list" style={{ marginTop: 20 }}>{list?.length ? list.map(u => <div className="card" key={u.id}><div className="row"><div><b>{u.title}</b><div className="mu">{fmtD(u.date)} · {u.views} views</div></div><button className="btn d s" onClick={() => remove('/admin/updates/' + u.id, load)}>Delete</button></div></div>) : <Empty t="No updates posted." />}</div></>);
}
