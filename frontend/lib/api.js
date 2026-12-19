'use client';
import { useCallback, useEffect, useState } from 'react';

const rawApi = process.env.NEXT_API_URL || 'http://localhost:4000';
export const API = rawApi.replace(/\/+$/, '');

export async function api(path, { method = 'GET', body } = {}) {
  const t = typeof window !== 'undefined' ? localStorage.getItem('ss_token') : null;
  const r = await fetch(`${API}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(t ? { Authorization: 'Bearer ' + t } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const d = await r.json().catch(() => ({}));
  if (r.status === 401 && path.startsWith('/admin')) {
    localStorage.removeItem('ss_token');
    location.href = '/admin/login';
  }
  if (!r.ok) throw new Error(d.error || 'Request failed');
  return d;
}

export function useApi(path) {
  const [d, setD] = useState(null);
  const load = useCallback(() => api(path).then(setD).catch(() => setD([])), [path]);
  useEffect(() => { load(); }, [load]);
  return [d, load];
}

export async function remove(path, reload) {
  if (confirm('Delete this item?')) {
    await api(path, { method: 'DELETE' });
    reload();
  }
}

export const submitJSON = async (e, fn) => {
  e.preventDefault();
  try {
    await fn(Object.fromEntries(new FormData(e.target)));
  } catch (x) {
    toast(x.message);
  }
};

export function toast(m) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = m;
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}