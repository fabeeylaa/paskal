import { useCallback, useEffect, useState } from 'react';
import { CollectedStamp, JournalEntry } from '../types/paskal';
import { api, ApiError, errorMessage } from '../lib/api';

export interface PasKalServerData {
  stamps: CollectedStamp[];
  journal: JournalEntry[];
  favoriteIds: string[];
}

export type LoadStatus = 'loading' | 'ready' | 'error';

const EMPTY: PasKalServerData = { stamps: [], journal: [], favoriteIds: [] };

/** Mengambil cap, catatan, dan favorit milik pengguna dari database lewat backend. */
export function usePasKalData(onSessionExpired: () => void) {
  const [data, setData] = useState<PasKalServerData>(EMPTY);
  const [status, setStatus] = useState<LoadStatus>('loading');
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const [cap, catatan, favorit] = await Promise.all([
        api.cap.daftar(),
        api.catatan.daftar(),
        api.favorit.daftar(),
      ]);
      setData({ stamps: cap.cap, journal: catatan.catatan, favoriteIds: favorit.favorit });
      setStatus('ready');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onSessionExpired();
        return;
      }
      setError(errorMessage(err));
      setStatus('error');
    }
  }, [onSessionExpired]);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, setData, status, error, reload };
}
