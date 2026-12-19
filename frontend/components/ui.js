'use client';
import { LOGO } from '../lib/invoice';
export const Logo = ({ s = 46 }) => <span style={{ display: 'inline-flex' }} dangerouslySetInnerHTML={{ __html: LOGO(s) }} />;
export const Modal = ({ onClose, children }) => <div className="mod" onClick={e => e.target === e.currentTarget && onClose()}><div>{children}</div></div>;
export const Bars = ({ d }) => { const mx = Math.max(1, ...d.map(x => x.v)); return <div className="bars">{d.map(x => <div key={x.l}><em>{x.v}</em><i style={{ height: x.v / mx * 100 + '%' }} />{x.l}</div>)}</div>; };
export const Empty = ({ t }) => <div className="card mu">{t}</div>;
export const Burger = ({ open, onClick }) => <button type="button" className="burger" onClick={onClick} aria-label="Toggle menu" aria-expanded={open}>
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">{open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}</svg></button>;