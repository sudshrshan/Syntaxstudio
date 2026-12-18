'use client';
import { LOGO } from '../lib/invoice';
export const Logo = ({ s = 46 }) => <span style={{ display: 'inline-flex' }} dangerouslySetInnerHTML={{ __html: LOGO(s) }} />;
export const Modal = ({ onClose, children }) => <div className="mod" onClick={e => e.target === e.currentTarget && onClose()}><div>{children}</div></div>;
export const Bars = ({ d }) => { const mx = Math.max(1, ...d.map(x => x.v)); return <div className="bars">{d.map(x => <div key={x.l}><em>{x.v}</em><i style={{ height: x.v / mx * 100 + '%' }} />{x.l}</div>)}</div>; };
export const Empty = ({ t }) => <div className="card mu">{t}</div>;
