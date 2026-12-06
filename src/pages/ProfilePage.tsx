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
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">Profil Saya</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Kelola data dan pengaturan paspor</p>
      </div>

      {/* Profile Card */}
      <div className="card-soft p-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F07F1F] text-white font-bold text-xl">
            {profile.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="font-bold text-[#14161C]">{profile.name}</h2>
            <p className="text-sm text-[#6B7280]">{profile.originCity}</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="card-smooth p-3 text-center">
            <div className="text-2xl font-bold text-[#F07F1F]">{totalStamps}</div>
            <div className="text-xs font-medium text-[#6B7280] mt-1">Tempat Dicap</div>
          </div>
          <div className="card-smooth p-3 text-center">
            <div className="text-2xl font-bold text-[#14161C]">{totalDestinations}</div>
            <div className="text-xs font-medium text-[#6B7280] mt-1">Total Destinasi</div>
          </div>
          <div className="card-smooth p-3 text-center">
            <div className="text-2xl font-bold text-[#14161C]">{unlockedAchievementsCount}</div>
            <div className="text-xs font-medium text-[#6B7280] mt-1">Lencana</div>
          </div>
        </div>

        {/* Form */}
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
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 text-sm text-[#14161C] focus:border-[#F07F1F] focus:outline-none focus:ring-2 focus:ring-[#F07F1F]/20 transition-all"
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
              className="w-full rounded-xl border border-[#E5E7EB] bg-[#FFFFFF] px-4 py-3 text-sm text-[#14161C] focus:border-[#F07F1F] focus:outline-none focus:ring-2 focus:ring-[#F07F1F]/20 transition-all"
            />
          </div>

          <div className="flex items-center justify-between gap-3">
            <button
              type="submit"
              className="pill-btn pill-btn-primary"
            >
              Simpan Perubahan
            </button>

            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#10B981]">
                <InkCheckNibIcon className="h-4 w-4" />
                Tersimpan!
              </span>
            )}
          </div>
        </form>

        {/* Settings */}
        <div className="mt-8 border-t border-[#E5E7EB] pt-6">
          <h3 className="font-bold text-[#14161C] mb-4">Pengaturan</h3>

          {/* Demo Mode */}
          <div className="mb-4 flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-[#14161C]">Mode Demo</div>
              <div className="text-xs text-[#6B7280]">Akses semua cap tanpa GPS</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.demoMode}
              onClick={() => onUpdateSettings({ demoMode: !settings.demoMode })}
              className={`relative h-7 w-12 rounded-full transition-colors ${
                settings.demoMode ? 'bg-[#F07F1F]' : 'bg-[#E5E7EB]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.demoMode ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {/* Reduce Motion */}
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm font-medium text-[#14161C]">Kurangi Animasi</div>
              <div className="text-xs text-[#6B7280]">Minimalkan gerak dan transisi</div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.reduceMotion}
              onClick={() => onUpdateSettings({ reduceMotion: !settings.reduceMotion })}
              className={`relative h-7 w-12 rounded-full transition-colors ${
                settings.reduceMotion ? 'bg-[#F07F1F]' : 'bg-[#E5E7EB]'
              }`}
            >
              <span
                className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow transition-transform ${
                  settings.reduceMotion ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Reset Data */}
        <div className="mt-8">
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
                Hapus seluruh cap, catatan, dan lencana?
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetAllData();
                    setConfirmReset(false);
                  }}
                  className="flex-1 bg-[#F07F1F] px-4 py-2 text-xs font-semibold text-white rounded-xl hover:bg-[#D96B15] transition-colors"
                >
                  Ya, Hapus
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
      </div>
    </div>
  );
}
