import { useEffect, useState, useCallback } from 'react';
import { adminApi } from '../../services/api';

export const Header = ({ title, children }) => <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><h1 className="font-display text-2xl font-bold">{title}</h1><div className="flex gap-2">{children}</div></div>;
export const Box = ({ children, className = '' }) => <div className={`rounded-xl bg-white p-4 shadow-sm ${className}`}>{children}</div>;
export const Th = ({ children }) => <th className="whitespace-nowrap px-3 py-2 text-left text-xs font-semibold uppercase text-cocoa">{children}</th>;
export const Spin = () => <div className="flex justify-center py-10"><div className="h-8 w-8 animate-spin rounded-full border-4 border-caramel/30 border-t-choco" /></div>;

export function useAdminApi(url, params) {
  const [s, setS] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setS((x) => ({ ...x, loading: true }));
    adminApi.get(url, { params }).then((r) => alive && setS({ data: r.data.data, loading: false, error: null }))
      .catch((e) => alive && setS({ data: null, loading: false, error: e.response?.data?.message || e.message }));
    return () => { alive = false; };
  }, [url, JSON.stringify(params), tick]); // eslint-disable-line
  const reload = useCallback(() => setTick((t) => t + 1), []);
  return { ...s, reload };
}

export function Pager({ page, pages, onChange }) {
  if (!pages || pages <= 1) return null;
  return <div className="mt-4 flex items-center justify-center gap-3 text-sm"><button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>Prev</button><span>Page {page} of {pages}</span><button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next</button></div>;
}
