import { useState } from 'react';
import { Achievement } from '../types/paskal';
import { BadgeScene } from '../components/Badges/BadgeScene';
import { InkPadlockIcon, InkResetArrowIcon, InkRibbonMedalIcon } from '../components/InkIcons';

interface CollectionPageProps {
  achievements: Achievement[];
  unlockedAchievementIds: string[];
  reduceMotion: boolean;
}

const TIER_LABELS: Record<Achievement['tier'], string> = {
  bronze: 'Perunggu',
  silver: 'Perak',
  gold: 'Emas',
  heritage: 'Warisan',
};

export function CollectionPage({
  achievements,
  unlockedAchievementIds,
  reduceMotion,
}: CollectionPageProps) {
  const [selectedId, setSelectedId] = useState<string>(achievements[0]?.id ?? 'first-step');
  const unlockedSet = new Set(unlockedAchievementIds);
  const selected = achievements.find((a) => a.id === selectedId) ?? achievements[0];
  const selectedUnlocked = unlockedSet.has(selected.id);

  const unlockedCount = achievements.filter((a) => unlockedSet.has(a.id)).length;
  const remainingCount = achievements.length - unlockedCount;
  const progressPercent = achievements.length
    ? Math.round((unlockedCount / achievements.length) * 100)
    : 0;
  const nextAchievement = achievements.find((a) => !unlockedSet.has(a.id));

  const featuredAchievement = achievements[0];
  const ticketAchievements = achievements.slice(1, 3);
  const indexAchievements = achievements.slice(3);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Header */}
      <div className="mb-6">
        <h1 className="font-brand text-2xl font-bold text-[#14161C] sm:text-3xl">Lencana</h1>
        <p className="mt-1 text-sm text-[#6B7280]">Kumpulkan badge untuk pencapaianmu</p>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="card-smooth px-5 py-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Terbuka</div>
          <div className="mt-1 text-3xl font-bold text-accent tabular-nums">{unlockedCount}</div>
          <div className="mt-1 text-xs text-[#9CA3AF]">lencana sudah kamu raih</div>
        </div>

        <div className="card-smooth px-5 py-4">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Total</div>
          <div className="mt-1 text-3xl font-bold text-[#14161C] tabular-nums">{achievements.length}</div>
          <div className="mt-1 text-xs text-[#9CA3AF]">lencana bisa dikumpulkan</div>
        </div>

        <div className="card-smooth px-5 py-4">
          <div className="flex items-baseline justify-between">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Progres</div>
            <div className="text-sm font-bold text-[#14161C] tabular-nums">{progressPercent}%</div>
          </div>
          <div
            className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-[#EDE3D1]"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPercent}
            aria-label="Progres lencana"
          >
            <div
              className="h-full rounded-full bg-accent transition-[width] duration-500"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="mt-2 text-xs text-[#9CA3AF]">
            {remainingCount > 0 ? `${remainingCount} lagi menuju koleksi lengkap` : 'Koleksi lengkap!'}
          </div>
        </div>

        {nextAchievement ? (
          <button
            type="button"
            onClick={() => setSelectedId(nextAchievement.id)}
            className="card-smooth lift px-5 py-4 text-left"
          >
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Berikutnya</div>
            <div className="mt-1 truncate font-bold text-[#14161C]">{nextAchievement.title}</div>
            <div className="mt-1 truncate text-xs text-accent">Syarat: {nextAchievement.milestoneLabel}</div>
          </button>
        ) : (
          <div className="card-smooth px-5 py-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-[#6B7280]">Berikutnya</div>
            <div className="mt-1 font-bold text-[#14161C]">Semua sudah terbuka</div>
            <div className="mt-1 text-xs text-accent">Kamu penjelajah sejati</div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Featured Achievement */}
        <section
          aria-label="Etalase Lencana"
          className="card-soft flex flex-col self-start overflow-hidden border border-[#E5DAC3] lg:sticky lg:top-20 lg:col-span-5"
        >
          <div className="relative h-64 w-full overflow-hidden rounded-t-3xl">
            <BadgeScene
              achievement={selected}
              unlocked={selectedUnlocked}
              reduceMotion={reduceMotion}
            />
          </div>

          <div className="p-5">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase text-[#6B7280]">Tingkat</div>
                <div className="font-bold text-accent">{TIER_LABELS[selected.tier]}</div>
              </div>
              {selectedUnlocked ? (
                <span className="rounded-full bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#10B981]">
                  Terbuka
                </span>
              ) : (
                <span className="rounded-full bg-[#E5E7EB] px-3 py-1 text-xs font-semibold text-[#6B7280]">
                  Kunci
                </span>
              )}
            </div>

            <h2 className="font-bold text-[#14161C] text-xl">{selected.title}</h2>
            <p className="mt-2 text-sm text-[#6B7280]">{selected.description}</p>
            <p className="mt-3 rounded-xl bg-[#F9FAFB] px-3 py-2 text-xs text-[#6B7280]">
              Syarat: {selected.milestoneLabel}
            </p>
          </div>
        </section>

        {/* Achievement List */}
        <section aria-label="Daftar Lencana" className="space-y-4 lg:col-span-7">
          {featuredAchievement && (
            <div>
              <h3 className="mb-2 font-bold text-[#14161C]">Penghargaan Utama</h3>
              <button
                type="button"
                onClick={() => setSelectedId(featuredAchievement.id)}
                className={`card-smooth lift flex w-full items-center justify-between p-4 text-left ${
                  selected.id === featuredAchievement.id ? 'ring-2 ring-accent' : ''
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-full bg-[#FDF2F8] flex items-center justify-center text-accent">
                    {unlockedSet.has(featuredAchievement.id) ? (
                      <InkRibbonMedalIcon className="h-6 w-6" />
                    ) : (
                      <InkPadlockIcon className="h-6 w-6" />
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-xs font-semibold text-accent">
                      {TIER_LABELS[featuredAchievement.tier]} · {featuredAchievement.modelType}
                    </div>
                    <h3 className="font-bold text-[#14161C]">{featuredAchievement.title}</h3>
                  </div>
                </div>
                <svg className="h-5 w-5 text-[#9CA3AF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* Two Milestone Cards */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {ticketAchievements.map((ach, idx) => {
              const isUnlocked = unlockedSet.has(ach.id);
              const isSelected = ach.id === selected.id;
              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedId(ach.id)}
                  className={`card-smooth lift flex flex-col justify-between p-4 text-left ${
                    isSelected ? 'ring-2 ring-accent' : ''
                  }`}
                >
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-xs font-semibold text-accent">
                        {TIER_LABELS[ach.tier]} · {ach.modelType}
                      </div>
                      {isUnlocked ? (
                        <div className="h-6 w-6 rounded-full bg-[#10B981] flex items-center justify-center text-white">
                          <InkRibbonMedalIcon className="h-4 w-4" />
                        </div>
                      ) : (
                        <div className="h-6 w-6 rounded-full bg-[#E5E7EB] flex items-center justify-center text-[#6B7280]">
                          <InkPadlockIcon className="h-4 w-4" />
                        </div>
                      )}
                    </div>
                    <h3 className="font-bold text-[#14161C]">{ach.title}</h3>
                    <p className="mt-2 text-sm text-[#6B7280]">{ach.description}</p>
                  </div>

                  <div className="mt-3 pt-3 border-t border-[#E5E7EB]">
                    <p className="text-xs text-[#6B7280]">{ach.milestoneLabel}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Remaining Achievements */}
          <div className="space-y-2">
            {indexAchievements.map((ach) => {
              const isUnlocked = unlockedSet.has(ach.id);
              const isSelected = ach.id === selected.id;

              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedId(ach.id)}
                  className={`card-smooth lift flex w-full items-center justify-between p-4 text-left ${
                    isSelected ? 'ring-2 ring-accent' : ''
                  }`}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-[#F9FAFB] flex items-center justify-center flex-shrink-0">
                      {isUnlocked ? (
                        <InkRibbonMedalIcon className="h-5 w-5 text-accent" />
                      ) : (
                        <InkPadlockIcon className="h-5 w-5 text-[#9CA3AF]" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#14161C]">{ach.title}</span>
                        <span className="rounded-full bg-accent/10 px-2 py-0.5 text-[10px] font-semibold text-accent">
                          {TIER_LABELS[ach.tier]}
                        </span>
                      </div>
                      <p className="text-xs text-[#6B7280] truncate">{ach.milestoneLabel}</p>
                    </div>
                  </div>
                  <svg className="h-5 w-5 text-[#9CA3AF] flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
