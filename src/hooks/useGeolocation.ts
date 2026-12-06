import { useState, useCallback, useEffect } from 'react';

export type GeolocationStatus = 'idle' | 'loading' | 'granted' | 'denied' | 'unavailable' | 'error';

export interface GeolocationCoords {
  lat: number;
  lng: number;
  accuracy: number;
  timestamp: number;
}

export function useGeolocation() {
  const [coords, setCoords] = useState<GeolocationCoords | null>(null);
  const [status, setStatus] = useState<GeolocationStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const requestLocation = useCallback(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setStatus('unavailable');
      setErrorMessage('Peramban Anda tidak mendukung layanan lokasi GPS.');
      return;
    }

    setStatus('loading');
    setErrorMessage(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: position.timestamp,
        });
        setStatus('granted');
        setErrorMessage(null);
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus('denied');
          setErrorMessage(
            'Akses lokasi ditolak. Aktifkan izin lokasi di peramban atau gunakan Mode Demo untuk pengujian.'
          );
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          setStatus('unavailable');
          setErrorMessage(
            'Sinyal GPS tidak tersedia saat ini. Coba berpindah ke area terbuka atau aktifkan Mode Demo.'
          );
        } else {
          setStatus('error');
          setErrorMessage(
            'Permintaan lokasi melebihi batas waktu. Silakan coba lagi atau aktifkan Mode Demo.'
          );
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 15000,
      }
    );
  }, []);

  useEffect(() => {
    // Check permission state silently if supported without prompting user prematurely
    if (typeof navigator !== 'undefined' && 'permissions' in navigator) {
      navigator.permissions
        .query({ name: 'geolocation' })
        .then((res) => {
          if (res.state === 'granted') {
            requestLocation();
          }
        })
        .catch(() => {
          // Ignore permissions API errors on Safari/older browsers
        });
    }
  }, [requestLocation]);

  return { coords, status, errorMessage, requestLocation };
}
