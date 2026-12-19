import { useEffect, useState } from 'react';
import { api } from '../services/api';

// Fetches GET data. Returns { data, loading, error, reload }
export default function useApi(url, params, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let alive = true;
    setState((s) => ({ ...s, loading: true, error: null }));
    api.get(url, { params }).then((r) => alive && setState({ data: r.data.data, loading: false, error: null }))
      .catch((e) => alive && setState({ data: null, loading: false, error: e.response?.data?.message || e.message }));
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [url, JSON.stringify(params), tick, ...deps]);
  return { ...state, reload: () => setTick((t) => t + 1) };
}
