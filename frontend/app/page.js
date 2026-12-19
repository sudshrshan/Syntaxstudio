'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, submitJSON, toast } from '../lib/api';
import { fmtD } from '../lib/invoice';
import { Burger, Logo, Modal } from '../components/ui';

const ICONS = {
  LinkedIn: <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z" /></svg>,
  X: <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>,
  Instagram: <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" /></svg>,
};

const SERV = [['Custom Website Development', 'Fast, responsive, SEO-ready sites engineered with Next.js, React or clean HTML5/CSS3.', '1–3 weeks'], ['UI/UX & Product Design', 'Wireframes, interactive prototypes and Figma design systems with luxury polish.', '1–2 weeks'], ['Analytics Dashboards', 'Executive KPI portals on PostgreSQL, MongoDB and Python with live charts.', '2–4 weeks'], ['Full-Stack Web Apps', 'Node/Express and Flask APIs, REST & GraphQL, Dockerised on AWS.', '3–6 weeks'], ['Logo & Brand Identity', 'Timeless vector marks, palettes and typography guides.', '5–10 days'], ['Executive Resume Building', 'ATS-optimised technical resumes with recruiter-ready impact.', '3–5 days']];
const WORK = [['Web App · EdTech', 'Talent Progress', 'Career coaching platform with consulting modules and progress dashboards.', ['React.js', 'Node.js', 'PostgreSQL']], ['Real Estate', 'Keshvii Estate', 'Property discovery platform with instant search and lead capture.', ['Next.js', 'Tailwind', 'REST API']], ['Healthcare / AI', 'Medi Bot', 'Medical assistant with real-time API integration and triage flows.', ['Flask', 'MongoDB', 'Docker']]];
const STACK = [['Frontend', 'JavaScript ES6+, React.js, Next.js, HTML5/CSS3'], ['Backend & APIs', 'Node.js, Express, Python, Flask, REST, GraphQL, C++'], ['Databases', 'PostgreSQL, MongoDB, schema design'], ['Cloud & Tools', 'Docker, AWS, Linux, Git/GitHub, Postman']];
const FLOW = [['Discovery & Architecture', 'Scope, KPIs, schemas and a clear milestone roadmap.'], ['UI/UX & Prototyping', 'Responsive wireframes built for conversion.'], ['Agile Dev & API Testing', 'Sprint builds with live previews and Postman validation.'], ['Deployment & Handover', 'Dockerised AWS launch, SSL and full GitHub handover.']];
const PRICE = [['Starter', '₹5,000+', 'Logo, resume or landing page · 2 revisions · full ownership'], ['Business', 'Custom quote', 'Multi-page sites, dashboards and web apps · staged milestones'], ['Enterprise', 'Let’s talk', 'Full-stack platforms with Docker/AWS deployment and support']];
const NAV = ['services', 'work', 'stack', 'process', 'pricing', 'careers', 'updates'];

export default function Site() {
  const [d, setD] = useState({ settings: {}, jobs: [], updates: [] }), [job, setJob] = useState(null), [up, setUp] = useState(null), [open, setOpen] = useState(false);
  useEffect(() => {
    api('/public/site').then(setD).catch(() => {});
    if (!sessionStorage.getItem('ss_v')) { sessionStorage.setItem('ss_v', '1'); api('/public/view', { method: 'POST' }).catch(() => {}); }
  }, []);
  const S = d.settings, soc = [['LinkedIn', S.li], ['X', S.x], ['Instagram', S.ig]].filter(s => s[1]);
  const openUp = u => { setUp(u); api(`/public/updates/${u.id}/view`, { method: 'POST' }).catch(() => {}); };
  const send = (e, path, extra) => submitJSON(e, async f => { await api(path, { method: 'POST', body: { ...f, ...extra } }); toast('Sent — thank you!'); e.target.reset(); setJob(null); });
  return (<>
    <header className="nav"><div className="w">
      <a href="#" className="brand"><Logo s={42} /><span><b>SYNTAX STUDIO</b><small>WEB DEVELOPER</small></span></a>
      <Burger open={open} onClick={() => setOpen(!open)} />
      <div className={'menu' + (open ? ' open' : '')} onClick={() => setOpen(false)}>
        <nav>{NAV.map(x => <a key={x} href={'#' + x}>{x[0].toUpperCase() + x.slice(1)}</a>)}</nav>
        <div className="act"><Link className="btn o s" href="/admin/login">Admin Login</Link><a className="btn s" href="#contact">Start a Project ↗</a></div>
      </div>
    </div></header>

    <section className="hero"><div className="w"><div>
      <span className="pill"><i />Accepting new projects</span>
      <h1>Engineering digital products that <em>scale.</em></h1>
      <p>A full-stack freelance studio crafting websites, dashboards, web apps and brand identities — clean engineering, luxury polish, transparent timelines.</p>
      <div className="cta"><a className="btn" href="#contact">Start a Project ↗</a><a className="btn o" href="#work" style={{ color: '#E3CFA0' }}>View Case Studies</a></div>
      <div className="stats">{[['15+', 'Technologies'], ['3+', 'Featured platforms'], ['100%', 'Code ownership'], ['Fast', 'Agile delivery']].map(s => <div key={s[1]}><b>{s[0]}</b><span>{s[1]}</span></div>)}</div>
    </div><div className="mark"><div><Logo s={190} /></div></div></div></section>

    <section className="s" id="services"><div className="w"><div className="eye">01 / Capabilities</div><h2 className="t">Bespoke digital services</h2><p className="lead">Every engagement is crafted with clean engineering and clear conversion goals.</p>
      <div className="grid">{SERV.map((s, i) => <div className="card" key={s[0]}><span className="num">0{i + 1}</span><h3>{s[0]}</h3><p>{s[1]}</p><span className="tag">Timeline · {s[2]}</span></div>)}</div></div></section>

    <section className="s alt" id="work"><div className="w"><div className="eye">02 / Selected work</div><h2 className="t">Featured case studies</h2>
      <div className="grid">{WORK.map(w => <div className="card" key={w[1]}><div className="eye" style={{ fontSize: 10 }}>{w[0]}</div><h3>{w[1]}</h3><p>{w[2]}</p>{w[3].map(t => <span className="tag" key={t}>{t}</span>)}</div>)}</div></div></section>

    <section className="s" id="stack"><div className="w"><div className="eye">03 / Engineering authority</div><h2 className="t">Our technical stack</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))' }}>{STACK.map(s => <div className="card" key={s[0]}><h3>{s[0]}</h3><p>{s[1]}</p></div>)}</div></div></section>

    <section className="s alt" id="process"><div className="w"><div className="eye">04 / Workflow</div><h2 className="t">How we work</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))' }}>{FLOW.map((f, i) => <div className="card" key={f[0]}><span className="num">0{i + 1}</span><h3>{f[0]}</h3><p>{f[1]}</p></div>)}</div></div></section>

    <section className="s" id="pricing"><div className="w"><div className="eye">05 / Investment</div><h2 className="t">Transparent engagement models</h2><p className="lead">Milestone-based: 40% kickoff, 30% staging, 30% launch.</p>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill,minmax(260px,1fr))' }}>{PRICE.map(p => <div className="card" key={p[0]}><div className="eye">{p[0]}</div><div className="price">{p[1]}</div><p>{p[2]}</p></div>)}</div></div></section>

    <section className="s alt" id="careers"><div className="w"><div className="eye">06 / Careers</div><h2 className="t">Join the studio</h2>
      <div className="grid">{d.jobs.length ? d.jobs.map(j => <div className="card" key={j.id}><div className="eye" style={{ fontSize: 10 }}>{j.type} · {j.loc}</div><h3>{j.title}</h3><p>{j.desc}</p><button className="btn s" style={{ marginTop: 16 }} onClick={() => setJob(j)}>Apply now</button></div>) : <p className="mu">No open roles right now — check back soon.</p>}</div></div></section>

    <section className="s" id="updates"><div className="w"><div className="eye">07 / Technical updates</div><h2 className="t">Notes from the workbench</h2>
      <div className="grid">{d.updates.length ? d.updates.map(u => <div className="card" style={{ cursor: 'pointer' }} key={u.id} onClick={() => openUp(u)}><div className="eye" style={{ fontSize: 10 }}>{fmtD(u.date)}</div><h3>{u.title}</h3><p>{u.body.slice(0, 120)}{u.body.length > 120 ? '…' : ''}</p><span className="tag">Read more</span></div>) : <p className="mu">No updates published yet.</p>}</div></div></section>

    <section className="s alt" id="contact"><div className="w" style={{ maxWidth: 720 }}><div className="eye">08 / Contact</div><h2 className="t">Let’s build your next product</h2><p className="lead">Tell me what you need and place your website order — I reply within 24 hours.</p>
      <form className="card" style={{ marginTop: 28 }} onSubmit={e => send(e, '/public/messages')}>
        <div className="two"><div><label>Name</label><input name="name" required /></div><div><label>Email</label><input name="email" type="email" required /></div><div><label>Phone</label><input name="phone" /></div><div><label>Service</label><select name="service">{SERV.map(s => <option key={s[0]}>{s[0]}</option>)}</select></div></div>
        <label>Budget</label><input name="budget" placeholder="e.g. ₹25,000" /><label>Project details</label><textarea name="msg" rows={4} required />
        <button className="btn" style={{ marginTop: 18 }}>Send request ↗</button></form></div></section>

    <footer><div className="w"><div><div className="brand" style={{ color: '#fff' }}><Logo s={36} /><span><b>SYNTAX STUDIO</b></span></div><p style={{ margin: '12px 0 0' }}>{S.email} · {S.mobile}</p></div>
      <div className="soc">{soc.map(s => <a key={s[0]} className="ic" href={s[1]} target="_blank" rel="noopener noreferrer" aria-label={s[0]} title={s[0]}>{ICONS[s[0]]}</a>)}</div>
      <div style={{ width: '100%', fontSize: 12, borderTop: '1px solid #223', paddingTop: 18 }}>© {new Date().getFullYear()} Syntax Studio. All rights reserved.</div></div></footer>

    {up && <Modal onClose={() => setUp(null)}><div className="eye">{fmtD(up.date)}</div><h2 className="serif" style={{ fontSize: 32, margin: '8px 0' }}>{up.title}</h2><p style={{ whiteSpace: 'pre-wrap' }}>{up.body}</p><button className="btn s" onClick={() => setUp(null)}>Close</button></Modal>}
    {job && <Modal onClose={() => setJob(null)}><h2 className="serif" style={{ fontSize: 30, margin: 0 }}>Apply: {job.title}</h2>
      <form onSubmit={e => send(e, '/public/applications', { jobId: job.id })}><div className="two"><div><label>Full name</label><input name="name" required /></div><div><label>Email</label><input name="email" type="email" required /></div><div><label>Phone</label><input name="phone" required /></div><div><label>Resume / portfolio link</label><input name="link" placeholder="https://" /></div></div>
        <label>Cover note</label><textarea name="note" rows={3} /><div style={{ marginTop: 18, display: 'flex', gap: 10 }}><button className="btn">Submit application</button><button type="button" className="btn o" onClick={() => setJob(null)}>Cancel</button></div></form></Modal>}
  </>);
}