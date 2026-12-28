import { useCallback, useEffect, useRef, useState } from 'react';
import { api, errorMessage } from '../services/api';
import { useAppSelector } from './useAppStore';
import { useCouple } from './useCouple';

/** Loads a list or document from the API, and again whenever the connection comes back. */
export function useResource<T>(path: string, fallback: T) {
  const { isPreview } = useCouple();
  const epoch = useAppSelector((s) => s.live.epoch);
  const [data, setData] = useState<T>(fallback);
  const [loading, setLoading] = useState(!isPreview);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latestRequest = useRef(0);

  const reload = useCallback(async () => {
    if (isPreview) return;
    const id = ++latestRequest.current;
    try {
      const res = await api.get(path);
      if (id !== latestRequest.current) return;
      setData(res.data.data);
      setError(null);
    } catch (err) {
      if (id === latestRequest.current) setError(errorMessage(err, 'Something went wrong. Pull down to try again.'));
    } finally {
      if (id === latestRequest.current) setLoading(false);
    }
  }, [isPreview, path]);

  useEffect(() => {
    reload();
    return () => {
      latestRequest.current += 1;
    };
  }, [reload, epoch]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    await reload();
    setRefreshing(false);
  }, [reload]);

  return { data, setData, loading, refreshing, error, reload, refresh };
}
