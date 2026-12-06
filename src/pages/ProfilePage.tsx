import { useState } from 'react';
import { AppSettings, UserProfile } from '../types/paskal';
import { formatIndonesianDate } from '../utils/stampHelpers';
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
  onUpdateProfile: (next: Partial<UserProfile>) => void;
  onUpdateSettings: (next: Partial<AppSettings>) => void;
  onResetAllData: () => void;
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
}: ProfilePageProps) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [cityInput, setCityInput] = useState(profile.originCity);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = nameInput.trim();
    const trimmedCity = cityInput.trim();
    if (!trimmedName || !trimmedCity) return;
    onUpdateProfile({
      name: trimmedName,
      originCity: trimmedCity,
    });
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      <div className="border-b border-[#1E324F]/25 pb-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E2A2B]">
          Buku Induk Pemegang Paspor
        </p>
        <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#0F1A2A] sm:text-3xl">
          Identitas & Pengaturan
        </h1>
      </div>

      {/* Open Two-Page Ledger */}
      <div className="paper-sheet passport-spread-spine mt-6 border border-[#1E324F]/30">
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Sheet: Passport Identity Form with Dotted Writing Lines */}
          <form
            onSubmit={handleSaveProfile}
            className="passport-spine-md-left border-b border-[#1E324F]/20 p-6 sm:p-8 md:col-span-7 md:border-r md:border-b-0"
          >
            <div className="flex items-center gap-2 border-b border-[#1E324F]/25 pb-3">
              <InkTravelerProfileIcon className="h-5 w-5 text-[#9E2A2B]" />
              <h2 className="font-editorial text-xl font-semibold text-[#0F1A2A]">
                Data Pemegang Paspor
              </h2>
            </div>

            <div className="mt-5 space-y-5">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E324F]"
                >
                  Nama Lengkap di Paspor
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={40}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  className="mt-1 w-full border-0 border-b border-dotted border-[#1E324F]/55 bg-transparent px-1 py-2 text-base font-medium text-[#0F1A2A] focus:border-[#9E2A2B] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-city"
                  className="block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#1E324F]"
                >
                  Kota Domisili Asal
                </label>
                <input
                  id="profile-city"
                  type="text"
                  required
                  maxLength={40}
                  value={cityInput}
                  onChange={(e) => setCityInput(e.target.value)}
                  className="mt-1 w-full border-0 border-b border-dotted border-[#1E324F]/55 bg-transparent px-1 py-2 text-base font-medium text-[#0F1A2A] focus:border-[#9E2A2B] focus:outline-none"
                />
              </div>

              <dl className="grid grid-cols-2 gap-4 border-t border-b border-dotted border-[#1E324F]/40 py-3.5 text-xs">
                <div>
                  <dt className="uppercase tracking-[0.12em] text-[#1E324F]/80">Nomor Paspor</dt>
                  <dd className="mt-1 font-semibold tracking-[0.06em] text-[#0F1A2A]">
                    {profile.passportNumber}
                  </dd>
                </div>
                <div>
                  <dt className="uppercase tracking-[0.12em] text-[#1E324F]/80">Diterbitkan</dt>
                  <dd className="mt-1 font-medium text-[#0F1A2A]">
                    {formatIndonesianDate(profile.issuedAt)}
                  </dd>
                </div>
              </dl>

              <div>
                <span className="block text-[10px] uppercase tracking-[0.16em] text-[#1E324F]/80">
                  Pratinjau Tanda Tangan di Paspor
                </span>
                <p className="mt-1 font-hand text-3xl leading-none text-[#0F1A2A]">
                  {nameInput.trim() || profile.name}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center justify-center border border-[#0F1A2A] bg-[#0F1A2A] px-5 py-2 text-xs font-semibold uppercase tracking-[0.06em] text-[#F4ECDC] transition-colors hover:border-[#9E2A2B] hover:bg-[#9E2A2B]"
                >
                  Simpan Perubahan
                </button>

                {savedNotice && (
                  <span className="inline-flex items-center gap-1 font-hand text-lg text-[#9E2A2B]">
                    <InkCheckNibIcon className="h-4 w-4" />
                    <span>Tersimpan di paspor</span>
                  </span>
                )}
              </div>
            </div>
          </form>

          {/* Right Sheet: Record Summary & Settings */}
          <div className="passport-spine-md-right p-6 sm:p-8 md:col-span-5">
            <div className="border-b border-[#1E324F]/25 pb-3">
              <h2 className="font-editorial text-xl font-semibold text-[#0F1A2A]">
                Catatan Perjalanan
              </h2>
            </div>

            <dl className="mt-4 space-y-3 border-b border-dotted border-[#1E324F]/40 pb-4 text-sm">
              <div className="flex items-baseline justify-between">
                <dt className="text-xs uppercase tracking-[0.12em] text-[#1E324F]">Cap Terkumpul</dt>
                <dd className="font-editorial text-xl font-semibold text-[#9E2A2B] tabular-nums">
                  {totalStamps} dari {totalDestinations}
                </dd>
              </div>
              <div className="flex items-baseline justify-between">
                <dt className="text-xs uppercase tracking-[0.12em] text-[#1E324F]">Lencana Terbuka</dt>
                <dd className="font-editorial text-xl font-semibold text-[#0F1A2A] tabular-nums">
                  {unlockedAchievementsCount}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-5">
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9E2A2B]">
                Pengaturan Paspor
              </h3>

              {/* Mode Demo */}
              <div className="flex items-center justify-between gap-3 border-b border-dotted border-[#1E324F]/35 pb-4">
                <div>
                  <label
                    htmlFor="setting-demo-mode"
                    className="block text-sm font-semibold text-[#0F1A2A]"
                  >
                    Mode Demo
                  </label>
                  <p className="mt-0.5 text-xs text-[#1E324F]">
                    Aktifkan untuk menguji pengecapan tanpa GPS 100 m
                  </p>
                </div>
                <button
                  id="setting-demo-mode"
                  type="button"
                  role="switch"
                  aria-checked={settings.demoMode}
                  onClick={() => onUpdateSettings({ demoMode: !settings.demoMode })}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                    settings.demoMode
                      ? 'border-[#9E2A2B] bg-[#9E2A2B]'
                      : 'border-[#1E324F]/40 bg-[#EAE0CC]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-[#F4ECDC] transition-transform ${
                      settings.demoMode ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Kurangi Animasi */}
              <div className="flex items-center justify-between gap-3 border-b border-dotted border-[#1E324F]/35 pb-4">
                <div>
                  <label
                    htmlFor="setting-reduce-motion"
                    className="block text-sm font-semibold text-[#0F1A2A]"
                  >
                    Kurangi Animasi
                  </label>
                  <p className="mt-0.5 text-xs text-[#1E324F]">
                    Minimalkan gerak 3D dan transisi halaman
                  </p>
                </div>
                <button
                  id="setting-reduce-motion"
                  type="button"
                  role="switch"
                  aria-checked={settings.reduceMotion}
                  onClick={() => onUpdateSettings({ reduceMotion: !settings.reduceMotion })}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
                    settings.reduceMotion
                      ? 'border-[#0F1A2A] bg-[#0F1A2A]'
                      : 'border-[#1E324F]/40 bg-[#EAE0CC]'
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 transform rounded-full bg-[#F4ECDC] transition-transform ${
                      settings.reduceMotion ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>

              {/* Reset Data Paspor */}
              <div>
                {!confirmReset ? (
                  <button
                    type="button"
                    onClick={() => setConfirmReset(true)}
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#9E2A2B]/60 px-4 py-2 text-xs font-semibold text-[#9E2A2B] transition-colors hover:bg-[#9E2A2B] hover:text-[#F4ECDC]"
                  >
                    <InkResetArrowIcon className="h-4 w-4" />
                    <span>Atur Ulang Data Paspor</span>
                  </button>
                ) : (
                  <div className="border border-[#9E2A2B]/55 bg-[#EAE0CC]/70 p-3.5">
                    <p className="text-xs font-medium text-[#7A1F20]">
                      Hapus seluruh cap, catatan, dan lencana yang sudah terkumpul?
                    </p>
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onResetAllData();
                          setConfirmReset(false);
                        }}
                        className="flex-1 bg-[#9E2A2B] px-3 py-2 text-xs font-semibold text-[#F4ECDC]"
                      >
                        Ya, Hapus Semua
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmReset(false)}
                        className="flex-1 border border-[#1E324F]/35 bg-[#F4ECDC] px-3 py-2 text-xs font-semibold text-[#0F1A2A]"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
