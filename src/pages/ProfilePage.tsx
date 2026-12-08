import { useState } from 'react';
import { AppSettings, UserProfile } from '../types/paskal';
import { formatIndonesianDate } from '../utils/stampHelpers';
import { JAKARTA_DESTINATIONS } from '../data/destinations';
import {
  InkCheckNibIcon,
  InkResetArrowIcon,
  InkTravelerProfileIcon,
} from '../components/InkIcons';

interface ProfilePageProps {
  profile: UserProfile;
  settings: AppSettings;
  totalStamps: number;
  totalDestinations: number;
  unlockedAchievementsCount: number;
  /** Disimpan ke database; Promise ditolak bila gagal */
  onUpdateProfile: (next: Partial<UserProfile>) => Promise<void>;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onResetAllData: () => Promise<void>;
  email: string;
  onLogout: () => void;
}

export function ProfilePage({
  profile,
  settings,
  totalStamps,
  totalDestinations,
  unlockedAchievementsCount,
  onUpdateProfile,
  onUpdateSettings,
  onResetAllData,
  email,
  onLogout,
}: ProfilePageProps) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [cityInput, setCityInput] = useState(profile.originCity);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const trimmedCity = cityInput.trim();
    if (!trimmedName || !trimmedCity || savingProfile) return;
    setSavingProfile(true);
    try {
      await onUpdateProfile({
        name: trimmedName,
        originCity: trimmedCity,
      });
      setSavedNotice(true);
      window.setTimeout(() => setSavedNotice(false), 2500);
    } catch {
      // Pesan error sudah ditampilkan oleh App
    } finally {
      setSavingProfile(false);
    }
  };

  const stampPercent = totalDestinations
    ? Math.round((totalStamps / totalDestinations) * 100)
    : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">Profil Saya</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Kelola data dan pengaturan paspor</p>
      </div>

      {/* Kartu identitas */}
      <section className="card-smooth mb-6 overflow-hidden">
        <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-accent text-2xl font-bold text-white ring-4 ring-[#EDE3D1] shadow-[0_6px_16px_-4px_rgba(60,40,20,0.35)]">
              {profile.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <h2 className="truncate text-lg font-bold text-[#14161C]">{profile.name}</h2>
              <p className="text-sm text-[#6B7280]">{profile.originCity}</p>
              <p className="mt-1 text-xs text-[#9CA3AF]">
                Paspor {profile.passportNumber} · terbit {formatIndonesianDate(profile.issuedAt)}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-56">
            <div className="flex items-baseline justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-[#6B7280]">Jelajah Jakarta</span>
              <span className="font-bold text-[#14161C] tabular-nums">{stampPercent}%</span>
            </div>
            <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[#EDE3D1]">
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-500"
                style={{ width: `${stampPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 divide-x divide-[#E5DAC3] border-t border-[#E5DAC3] bg-[#F7F1E4]">
          <div className="px-3 py-4 text-center">
            <div className="text-2xl font-bold text-accent tabular-nums">{totalStamps}</div>
            <div className="mt-0.5 text-xs font-medium text-[#6B7280]">Tempat Dicap</div>
          </div>
          <div className="px-3 py-4 text-center">
            <div className="text-2xl font-bold text-[#14161C] tabular-nums">{totalDestinations}</div>
            <div className="mt-0.5 text-xs font-medium text-[#6B7280]">Total Destinasi</div>
          </div>
          <div className="px-3 py-4 text-center">
            <div className="text-2xl font-bold text-[#14161C] tabular-nums">{unlockedAchievementsCount}</div>
            <div className="mt-0.5 text-xs font-medium text-[#6B7280]">Lencana</div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
        {/* Data diri */}
        <section className="card-smooth p-6 md:col-span-3">
          <h3 className="mb-1 font-bold text-[#14161C]">Data Diri</h3>
          <p className="mb-5 text-xs text-[#6B7280]">Nama dan kota ini tampil di halaman identitas paspor.</p>
          <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#6B7280] mb-1 uppercase tracking-wider">
              Nama Lengkap
            </label>
            <input
              type="text"
              required
              maxLength={40}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#FBF8F2] px-4 py-3 text-sm text-[#14161C] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#6B7280] mb-1 uppercase tracking-wider">
              Kota Domisili
            </label>
            <input
              type="text"
              required
              maxLength={40}
              value={cityInput}
              onChange={(e) => setCityInput(e.target.value)}
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#FBF8F2] px-4 py-3 text-sm text-[#14161C] focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition-all"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              disabled={savingProfile}
              className="pill-btn pill-btn-primary disabled:cursor-wait disabled:opacity-70"
            >
              {savingProfile ? 'Menyimpan…' : 'Simpan Perubahan'}
            </button>

            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981]">
                <InkCheckNibIcon className="h-4 w-4" />
                Tersimpan!
              </span>
            )}
          </div>
          </form>
        </section>

        {/* Pengaturan */}
        <section className="card-smooth flex flex-col p-6 md:col-span-2">
          <h3 className="mb-4 font-bold text-[#14161C]">Pengaturan</h3>

          <div className="mb-4 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#14161C]">Mode Demo</div>
              <div className="text-xs text-[#6B7280]">Akses semua cap tanpa GPS</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.demoMode}
              onClick={() => onUpdateSettings({ demoMode: !settings.demoMode })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                settings.demoMode ? 'bg-accent' : 'bg-[#E5E7EB]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.demoMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-medium text-[#14161C]">Kurangi Animasi</div>
              <div className="text-xs text-[#6B7280]">Minimalkan gerak dan transisi</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.reduceMotion}
              onClick={() => onUpdateSettings({ reduceMotion: !settings.reduceMotion })}
              className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                settings.reduceMotion ? 'bg-accent' : 'bg-[#E5E7EB]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.reduceMotion ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          <div className="min-h-6 flex-1" />
          <div className="border-t border-[#E5DAC3] pt-5">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="pill-btn pill-btn-outline border-[#E5E7EB] text-[#6B7280]"
              >
                <InkResetArrowIcon className="h-4 w-4" />
                <span>Hapus Semua Data</span>
              </button>
            ) : (
              <div className="rounded-2xl bg-[#FDF2F8] p-4">
                <p className="text-sm font-medium text-[#BE123C] mb-3">
                  Hapus seluruh cap, catatan, favorit, dan lencana dari akunmu? Ini tidak bisa dibatalkan.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={resetting}
                    onClick={async () => {
                      setResetting(true);
                      await onResetAllData();
                      setResetting(false);
                      setConfirmReset(false);
                    }}
                    className="flex-1 bg-accent px-4 py-2 text-xs font-semibold text-white rounded-xl hover:bg-accent-dark transition-colors disabled:cursor-wait disabled:opacity-70"
                  >
                    {resetting ? 'Menghapus…' : 'Ya, Hapus'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 bg-[#FFFFFF] border border-[#E5E7EB] px-4 py-2 text-xs font-semibold text-[#6B7280] rounded-xl hover:bg-[#F9FAFB] transition-colors"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Akun */}
      <section className="card-smooth mt-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h3 className="font-bold text-[#14161C]">Akun</h3>
          <p className="mt-1 truncate text-sm text-[#6B7280]">
            Masuk sebagai <span className="font-semibold text-[#14161C]">{email}</span>
          </p>
          <p className="mt-0.5 text-xs text-[#9CA3AF]">Cap, catatan, dan favoritmu tersimpan aman di server.</p>
        </div>
        <button
          type="button"
          disabled={loggingOut}
          onClick={() => {
            setLoggingOut(true);
            onLogout();
          }}
          className="pill-btn pill-btn-outline shrink-0 disabled:opacity-70"
        >
          {loggingOut ? 'Keluar…' : 'Keluar'}
        </button>
      </section>

      {/* Kredit foto */}
      <details className="card-smooth mt-6 p-6 text-sm">
        <summary className="cursor-pointer font-bold text-[#14161C]">Kredit Foto</summary>
        <p className="mt-2 text-xs text-[#6B7280]">
          Semua foto destinasi adalah foto asli dari Wikimedia Commons dan dipakai sesuai lisensi Creative Commons.
        </p>
        <ul className="mt-3 space-y-1.5 text-xs text-[#6B7280]">
          {JAKARTA_DESTINATIONS.filter((d) => d.photoCredit).map((d) => (
            <li key={d.id}>
              <span className="font-semibold text-[#14161C]">{d.name}</span> —{' '}
              <a href={d.photoCredit!.sourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
                {d.photoCredit!.author}
              </a>
              ,{' '}
              <a href={d.photoCredit!.licenseUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent hover:underline">
                {d.photoCredit!.license}
              </a>
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
}
