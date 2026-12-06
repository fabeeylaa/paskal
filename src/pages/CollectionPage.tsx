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

  const featuredAchievement = achievements[0];
  const ticketAchievements = achievements.slice(1, 3);
  const indexAchievements = achievements.slice(3);

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-24 sm:px-6 md:pb-14">
      {/* Masthead */}
      <div className="flex flex-col gap-2 border-b border-[#1E324F]/25 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E2A2B]">
            Arsip Lencana & Trofi
          </p>
          <h1 className="mt-1 font-editorial text-2xl font-semibold text-[#0F1A2A] sm:text-3xl">
            Lemari Penghargaan PasKal
          </h1>
        </div>

        <div className="inline-flex items-baseline gap-2 border border-dashed border-[#9E2A2B]/60 px-3 py-1.5 text-sm">
          <span className="text-xs uppercase tracking-[0.12em] text-[#1E324F]">Terbuka</span>
          <span className="font-editorial text-xl font-semibold text-[#9E2A2B] tabular-nums">
            {unlockedAchievementIds.length} dari {achievements.length}
          </span>
        </div>
      </div>

      {/* Pedestal + Asymmetrical Archive */}
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sticky 3D Specimen Pedestal */}
        <section
          aria-label="Etalase Lencana 3D"
          className="paper-sheet-aged flex flex-col self-start border border-[#1E324F]/30 lg:sticky lg:top-20 lg:col-span-5"
        >
          <div className="relative h-72 w-full sm:h-80">
            <BadgeScene
              achievement={selected}
              unlocked={selectedUnlocked}
              reduceMotion={reduceMotion}
            />
            <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-1.5 border border-[#1E324F]/25 bg-[#F4ECDC]/92 px-2.5 py-1 text-[11px] text-[#1E324F]">
              <InkResetArrowIcon className="h-3 w-3" />
              <span className="font-hand text-sm leading-none">geser untuk memutar</span>
            </div>
          </div>

          <div className="border-t border-[#1E324F]/25 bg-[#F4ECDC] p-5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
                Tingkat {TIER_LABELS[selected.tier]}
              </span>
              {selectedUnlocked ? (
                <span className="inline-flex items-center gap-1 font-semibold text-[#9E2A2B]">
                  <InkRibbonMedalIcon className="h-3.5 w-3.5" />
                  <span>Telah Terbuka</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[#1E324F]">
                  <InkPadlockIcon className="h-3.5 w-3.5" />
                  <span>Belum Terbuka</span>
                </span>
              )}
            </div>

            <h2 className="mt-1.5 font-editorial text-2xl font-semibold text-[#0F1A2A]">
              {selected.title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[#1E324F]">{selected.description}</p>
            <p className="mt-3 border-t border-dotted border-[#1E324F]/40 pt-3 text-xs text-[#0F1A2A]">
              Syarat: {selected.milestoneLabel}
            </p>
          </div>
        </section>

        {/* Asymmetrical Plaques, Ticket Stubs & Ruled Index */}
        <section aria-label="Rak Lencana" className="space-y-6 lg:col-span-7">
          {featuredAchievement && (
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E324F]">
                Penghargaan Utama
              </p>
              <button
                type="button"
                onClick={() => setSelectedId(featuredAchievement.id)}
                className={`paper-sheet mt-2 flex w-full flex-col justify-between border p-5 text-left transition-colors ${
                  selected.id === featuredAchievement.id
                    ? 'border-[#9E2A2B]'
                    : 'border-[#1E324F]/30 hover:border-[#9E2A2B]'
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
                      {TIER_LABELS[featuredAchievement.tier]} ·{' '}
                      {featuredAchievement.modelType === 'trophy'
                        ? 'Trofi'
                        : featuredAchievement.modelType === 'plaque'
                        ? 'Plakat'
                        : 'Medali'}
                    </span>
                    <h3 className="mt-1 font-editorial text-xl font-semibold text-[#0F1A2A]">
                      {featuredAchievement.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#1E324F]">
                      {featuredAchievement.description}
                    </p>
                  </div>
                  <div className="shrink-0 pt-1 text-[#9E2A2B]">
                    {unlockedSet.has(featuredAchievement.id) ? (
                      <InkRibbonMedalIcon className="h-6 w-6 text-[#9E2A2B]" />
                    ) : (
                      <InkPadlockIcon className="h-6 w-6 text-[#1E324F]/60" />
                    )}
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-dotted border-[#1E324F]/35 pt-2.5 text-xs text-[#0F1A2A]">
                  <span>{featuredAchievement.milestoneLabel}</span>
                  <span className="font-hand text-base text-[#9E2A2B]">
                    {unlockedSet.has(featuredAchievement.id) ? 'sudah terbuka' : 'masih terkunci'}
                  </span>
                </div>
              </button>
            </div>
          )}

          {/* Two Ticket-Style Milestones */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {ticketAchievements.map((ach, idx) => {
              const isUnlocked = unlockedSet.has(ach.id);
              const isSelected = ach.id === selected.id;
              const tiltClass = idx % 2 === 0 ? 'sm:-rotate-[0.9deg]' : 'sm:rotate-[1deg]';

              return (
                <button
                  key={ach.id}
                  type="button"
                  onClick={() => setSelectedId(ach.id)}
                  className={`ticket-stub flex flex-col justify-between p-4 text-left transition-colors ${tiltClass} ${
                    isSelected ? 'border-[#9E2A2B]' : 'hover:border-[#9E2A2B]'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9E2A2B]">
                        {TIER_LABELS[ach.tier]} ·{' '}
                        {ach.modelType === 'trophy'
                          ? 'Trofi'
                          : ach.modelType === 'plaque'
                          ? 'Plakat'
                          : 'Medali'}
                      </span>
                      {isUnlocked ? (
                        <InkRibbonMedalIcon className="h-4 w-4 text-[#9E2A2B]" />
                      ) : (
                        <InkPadlockIcon className="h-4 w-4 text-[#1E324F]/60" />
                      )}
                    </div>
                    <h3 className="mt-1 font-editorial text-lg font-semibold text-[#0F1A2A]">
                      {ach.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#1E324F]">
                      {ach.description}
                    </p>
                  </div>

                  <div className="ticket-perforated-edge mt-3 pt-2 text-[11px] text-[#0F1A2A]">
                    {ach.milestoneLabel}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Ruled Index of Remaining Achievements */}
          <div className="paper-sheet border border-[#1E324F]/25 p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#1E324F]">
              Daftar Penghargaan Lainnya
            </p>
            <ul className="mt-3 divide-y divide-[#1E324F]/15">
              {indexAchievements.map((ach) => {
                const isUnlocked = unlockedSet.has(ach.id);
                const isSelected = ach.id === selected.id;

                return (
                  <li key={ach.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(ach.id)}
                      className={`flex w-full items-center justify-between gap-4 px-2 py-3 text-left transition-colors ${
                        isSelected ? 'bg-[#EAE0CC]/80' : 'hover:bg-[#EAE0CC]/40'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <span className="font-editorial text-base font-semibold text-[#0F1A2A]">
                            {ach.title}
                          </span>
                          <span className="text-[11px] uppercase tracking-[0.1em] text-[#9E2A2B]">
                            {TIER_LABELS[ach.tier]} ·{' '}
                            {ach.modelType === 'trophy'
                              ? 'Trofi'
                              : ach.modelType === 'plaque'
                              ? 'Plakat'
                              : 'Medali'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#1E324F]">{ach.milestoneLabel}</p>
                      </div>

                      <div className="shrink-0">
                        {isUnlocked ? (
                          <InkRibbonMedalIcon className="h-5 w-5 text-[#9E2A2B]" />
                        ) : (
                          <InkPadlockIcon className="h-5 w-5 text-[#1E324F]/55" />
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
