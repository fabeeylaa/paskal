import { FormEvent, useState } from 'react';
import { api, errorMessage, Pengguna } from '../lib/api';
import { InkCompassRoseIcon, InkJournalNibIcon, InkStampSealIcon } from '../components/InkIcons';

type Mode = 'masuk' | 'daftar';

interface AuthPageProps {
  onSuccess: (pengguna: Pengguna) => void;
  /** Pesan awal, misalnya bila server belum diatur atau sesi habis */
  initialNotice?: string | null;
}

interface FieldErrors {
  nama?: string;
  email?: string;
  password?: string;
  ulangi?: string;
}

const PASSWORD_MIN = 8;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const inputClass =
  'w-full rounded-xl border bg-[#FBF8F2] px-4 py-3 text-sm text-[#14161C] placeholder:text-[#A8A29A] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all';
const labelClass = 'mb-1 block text-xs font-semibold uppercase tracking-wider text-[#6B7280]';

/** Cap tiruan di sampul paspor, murni hiasan. */
function CoverStamp({
  code,
  label,
  className,
  shape = 'circle',
}: {
  code: string;
  label: string;
  className: string;
  shape?: 'circle' | 'rect';
}) {
  return (
    <div
      aria-hidden="true"
      className={`absolute flex flex-col items-center justify-center border-2 border-dashed border-[#F4ECDC]/35 text-[#F4ECDC]/45 ${
        shape === 'circle' ? 'h-28 w-28 rounded-full' : 'h-20 w-32 rounded-lg'
      } ${className}`}
    >
      <span className="text-[10px] font-bold tracking-[0.25em]">{code}</span>
      <span className="mt-0.5 text-[11px] font-semibold">{label}</span>
    </div>
  );
}

export function AuthPage({ onSuccess, initialNotice = null }: AuthPageProps) {
  const [mode, setMode] = useState<Mode>('masuk');
  const [nama, setNama] = useState('');
  const [kotaAsal, setKotaAsal] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [ulangi, setUlangi] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [serverError, setServerError] = useState<string | null>(initialNotice);
  const [submitting, setSubmitting] = useState(false);

  const switchMode = (next: Mode) => {
    setMode(next);
    setErrors({});
    setServerError(null);
    setPassword('');
    setUlangi('');
  };

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (mode === 'daftar' && !nama.trim()) next.nama = 'Nama wajib diisi.';
    if (!EMAIL_RE.test(email.trim())) next.email = 'Alamat email belum benar.';
    if (!password) next.password = 'Kata sandi wajib diisi.';
    else if (mode === 'daftar' && password.length < PASSWORD_MIN) {
      next.password = `Minimal ${PASSWORD_MIN} karakter.`;
    }
    if (mode === 'daftar' && ulangi !== password) next.ulangi = 'Kata sandi tidak sama.';
    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const nextErrors = validate();
    setErrors(nextErrors);
    setServerError(null);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const { pengguna } =
        mode === 'daftar'
          ? await api.auth.daftar({ nama: nama.trim(), email: email.trim(), password, kotaAsal: kotaAsal.trim() })
          : await api.auth.masuk({ email: email.trim(), password });
      onSuccess(pengguna);
    } catch (err) {
      setServerError(errorMessage(err));
      setSubmitting(false);
    }
  };

  const fieldBorder = (hasError?: string) => (hasError ? 'border-[#E4A79B]' : 'border-[#E5E7EB]');

  return (
    <div className="min-h-screen bg-[#F4F1E6] text-[#14161C] lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* Sampul paspor */}
      <aside className="relative overflow-hidden bg-accent px-6 pb-10 pt-8 text-[#F4ECDC] sm:px-10 lg:flex lg:min-h-screen lg:flex-col lg:justify-between lg:px-14 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-3 rounded-[22px] border border-[#F4ECDC]/20 lg:inset-5"
        />
        <CoverStamp code="JKT-01" label="Kota Tua" className="-right-6 top-6 rotate-[14deg] lg:right-10 lg:top-16" />
        <CoverStamp
          code="JKT-09"
          label="Monas"
          shape="rect"
          className="hidden -rotate-[8deg] lg:right-16 lg:top-[50%] lg:flex"
        />
        <CoverStamp code="JKT-04" label="Glodok" className="hidden rotate-[-18deg] lg:left-[22%] lg:top-[40%] lg:flex" />

        <div className="relative">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#F4ECDC]/80">
            Republik Jalan-Jalan · Jakarta
          </p>
          <h1 className="mt-3 font-brand text-4xl font-extrabold tracking-[0.02em] sm:text-5xl lg:text-6xl">PasKal</h1>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.28em] text-[#F4ECDC]/80">Paspor Lokal</p>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#F4ECDC]/90 sm:text-base">
            Setiap tempat punya cerita. Setiap perjalanan punya cap. Masuk supaya paspormu tersimpan dan bisa dibuka dari
            HP mana pun.
          </p>
        </div>

        <ul className="relative mt-8 hidden space-y-4 text-sm lg:block">
          <li className="flex items-start gap-3">
            <InkStampSealIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <span>Kumpulkan 10 cap destinasi Jakarta, langsung tersimpan ke akunmu.</span>
          </li>
          <li className="flex items-start gap-3">
            <InkJournalNibIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <span>Catatan perjalanan dan tempat favorit tidak hilang walau ganti perangkat.</span>
          </li>
          <li className="flex items-start gap-3">
            <InkCompassRoseIcon className="mt-0.5 h-5 w-5 shrink-0" />
            <span>Buka lencana baru setiap kali rute jelajahmu bertambah.</span>
          </li>
        </ul>
      </aside>

      {/* Formulir */}
      <main className="flex items-start justify-center px-4 pb-16 pt-0 sm:px-6 lg:items-center lg:py-14">
        <div className="card-smooth relative -mt-6 w-full max-w-md p-6 sm:p-8 lg:mt-0">
          <div role="tablist" aria-label="Pilih masuk atau daftar" className="mb-6 grid grid-cols-2 rounded-full bg-[#F4ECDC] p-1">
            {(['masuk', 'daftar'] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="tab"
                aria-selected={mode === m}
                onClick={() => switchMode(m)}
                className={`rounded-full px-4 py-2 text-sm font-bold transition-all ${
                  mode === m ? 'bg-white text-accent shadow-[0_2px_8px_-2px_rgba(60,40,20,0.25)]' : 'text-[#6B7280] hover:text-[#14161C]'
                }`}
              >
                {m === 'masuk' ? 'Masuk' : 'Daftar'}
              </button>
            ))}
          </div>

          <h2 className="text-2xl font-extrabold">{mode === 'masuk' ? 'Selamat datang lagi' : 'Buat paspor baru'}</h2>
          <p className="mt-1 text-sm text-[#6B7280]">
            {mode === 'masuk'
              ? 'Masuk untuk melanjutkan perjalananmu.'
              : 'Cukup sekali daftar, capmu tersimpan selamanya.'}
          </p>

          {serverError && (
            <div role="alert" className="mt-5 rounded-xl border border-[#F1C9C0] bg-[#FDF1EE] px-4 py-3 text-sm text-[#9A3412]">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
            {mode === 'daftar' && (
              <>
                <div>
                  <label htmlFor="auth-nama" className={labelClass}>
                    Nama Lengkap
                  </label>
                  <input
                    id="auth-nama"
                    type="text"
                    autoComplete="name"
                    maxLength={40}
                    value={nama}
                    onChange={(e) => setNama(e.target.value)}
                    aria-invalid={Boolean(errors.nama)}
                    className={`${inputClass} ${fieldBorder(errors.nama)}`}
                    placeholder="Contoh: Nesia Paramita"
                  />
                  {errors.nama && <p className="mt-1 text-xs text-[#B5432F]">{errors.nama}</p>}
                </div>
                <div>
                  <label htmlFor="auth-kota" className={labelClass}>
                    Kota Domisili <span className="normal-case tracking-normal text-[#9CA3AF]">(opsional)</span>
                  </label>
                  <input
                    id="auth-kota"
                    type="text"
                    autoComplete="address-level2"
                    maxLength={40}
                    value={kotaAsal}
                    onChange={(e) => setKotaAsal(e.target.value)}
                    className={`${inputClass} ${fieldBorder()}`}
                    placeholder="Contoh: Tangerang Selatan"
                  />
                </div>
              </>
            )}

            <div>
              <label htmlFor="auth-email" className={labelClass}>
                Email
              </label>
              <input
                id="auth-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-invalid={Boolean(errors.email)}
                className={`${inputClass} ${fieldBorder(errors.email)}`}
                placeholder="nama@email.com"
              />
              {errors.email && <p className="mt-1 text-xs text-[#B5432F]">{errors.email}</p>}
            </div>

            <div>
              <label htmlFor="auth-password" className={labelClass}>
                Kata Sandi
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'masuk' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  aria-invalid={Boolean(errors.password)}
                  className={`${inputClass} ${fieldBorder(errors.password)} pr-20`}
                  placeholder={mode === 'daftar' ? `Minimal ${PASSWORD_MIN} karakter` : '••••••••'}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg px-2.5 py-1 text-xs font-semibold text-accent hover:bg-accent/10"
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                >
                  {showPassword ? 'Tutup' : 'Lihat'}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-xs text-[#B5432F]">{errors.password}</p>}
            </div>

            {mode === 'daftar' && (
              <div>
                <label htmlFor="auth-ulangi" className={labelClass}>
                  Ulangi Kata Sandi
                </label>
                <input
                  id="auth-ulangi"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={ulangi}
                  onChange={(e) => setUlangi(e.target.value)}
                  aria-invalid={Boolean(errors.ulangi)}
                  className={`${inputClass} ${fieldBorder(errors.ulangi)}`}
                />
                {errors.ulangi && <p className="mt-1 text-xs text-[#B5432F]">{errors.ulangi}</p>}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="pill-btn pill-btn-primary w-full !py-3.5 !text-sm disabled:cursor-wait disabled:opacity-70"
            >
              {submitting ? 'Memproses…' : mode === 'masuk' ? 'Masuk' : 'Daftar & Buat Paspor'}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#6B7280]">
            {mode === 'masuk' ? 'Belum punya akun? ' : 'Sudah punya akun? '}
            <button
              type="button"
              onClick={() => switchMode(mode === 'masuk' ? 'daftar' : 'masuk')}
              className="font-bold text-accent hover:underline"
            >
              {mode === 'masuk' ? 'Daftar sekarang' : 'Masuk di sini'}
            </button>
          </p>
        </div>
      </main>
    </div>
  );
}
