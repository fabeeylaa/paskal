import { useCallback, useEffect, useState } from 'react';
import App from '../../App';
import { AuthPage } from '../../pages/AuthPage';
import { api, errorMessage, Pengguna } from '../../lib/api';

type GateState =
  | { status: 'checking' }
  | { status: 'guest'; notice: string | null }
  | { status: 'signed-in'; pengguna: Pengguna };

/**
 * Pintu masuk aplikasi: cek sesi ke server dulu.
 * Belum masuk → halaman Masuk/Daftar. Sudah masuk → aplikasi PasKal.
 */
export function AuthGate() {
  const [state, setState] = useState<GateState>({ status: 'checking' });

  useEffect(() => {
    let active = true;
    api.auth
      .saya()
      .then(({ pengguna }) => {
        if (!active) return;
        setState(pengguna ? { status: 'signed-in', pengguna } : { status: 'guest', notice: null });
      })
      .catch((err) => {
        if (active) setState({ status: 'guest', notice: errorMessage(err) });
      });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await api.auth.keluar();
    } catch {
      // Tetap keluar di tampilan walau server tidak terjangkau.
    }
    setState({ status: 'guest', notice: null });
  }, []);

  const handleSessionExpired = useCallback(() => {
    setState({ status: 'guest', notice: 'Sesi kamu sudah habis. Silakan masuk lagi.' });
  }, []);

  if (state.status === 'checking') {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#F4F1E6] text-[#14161C]">
        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-accent">Paspor Lokal</span>
        <span className="mt-1 font-brand text-3xl font-bold">PasKal</span>
        <span className="mt-4 text-sm text-[#6B7280]" role="status">
          Membuka paspor…
        </span>
      </div>
    );
  }

  if (state.status === 'guest') {
    return (
      <AuthPage
        key={state.notice ?? 'guest'}
        initialNotice={state.notice}
        onSuccess={(pengguna) => setState({ status: 'signed-in', pengguna })}
      />
    );
  }

  return (
    <App
      key={state.pengguna.id}
      pengguna={state.pengguna}
      onPenggunaChange={(pengguna) => setState({ status: 'signed-in', pengguna })}
      onLogout={handleLogout}
      onSessionExpired={handleSessionExpired}
    />
  );
}
