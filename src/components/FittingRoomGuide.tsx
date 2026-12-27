import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  Scissors,
  ShieldAlert,
} from 'lucide-react';
import {
  EASY_TAILOR_FIXES,
  FITTING_CHECKLIST_GROUPS,
  FITTING_CHECKLIST_ITEMS,
  FITTING_ROOM_FILTERS,
  FittingRoomFilterId,
  WALK_AWAY_RULES,
} from '../data/fittingRoomGuide';
import {
  notifyLocalDataChanged,
  subscribeCloudHydration,
} from '../lib/localStoreBus';

const CHECKLIST_STORAGE_KEY = 'mens-style-blueprint-fitting-checklist-v1';

function readCheckedIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CHECKLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

interface FittingRoomGuideProps {
  initialFilter?: FittingRoomFilterId;
}

export function FittingRoomGuide({
  initialFilter = 'all',
}: FittingRoomGuideProps) {
  const [filter, setFilter] = useState<FittingRoomFilterId>(initialFilter);
  const [checkedIds, setCheckedIds] = useState<string[]>(readCheckedIds);

  useEffect(() => {
    setFilter(initialFilter);
  }, [initialFilter]);

  useEffect(() => {
    return subscribeCloudHydration(() => {
      setCheckedIds(readCheckedIds());
    });
  }, []);

  const persistChecklist = (next: string[]) => {
    setCheckedIds(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
    notifyLocalDataChanged('preferences');
  };

  const checkedSet = new Set(checkedIds);
  const totalItems = FITTING_CHECKLIST_ITEMS.length;
  const completedCount = FITTING_CHECKLIST_ITEMS.filter((i) =>
    checkedSet.has(i.id)
  ).length;
  const progressPct = Math.round((completedCount / totalItems) * 100);

  const toggleItem = (id: string) => {
    const next = checkedIds.includes(id)
      ? checkedIds.filter((x) => x !== id)
      : [...checkedIds, id];
    persistChecklist(next);
  };

  const resetChecklist = () => {
    persistChecklist([]);
  };

  const showWalkAway = filter === 'all' || filter === 'walk-away';
  const showTailorFixes = filter === 'all' || filter === 'tailor-fixes';
  const showChecklist = filter === 'all' || filter === 'checklist';

  return (
    <div className="space-y-6" data-testid="fitting-room-guide">
      {/* Compact Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Fitting Room & Tailor's Checklist sections"
          className="scrollbar-none flex flex-nowrap items-center gap-1.5 overflow-x-auto py-0.5 sm:flex-wrap"
        >
          {FITTING_ROOM_FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(f.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition ${
                  active
                    ? 'bg-[#1A1A19] text-[#F5F4F0]'
                    : 'border border-[#DCDAD1] bg-white text-[#5E5C56] hover:border-[#1A1A19] hover:text-[#1A1A19]'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
          Checklist Progress: {completedCount}/{totalItems}
        </span>
      </div>

      {/* SECTION 1: THE "WALK AWAY" RULES (MUST FIT OFF THE RACK) */}
      {showWalkAway && (
        <section id="fitting-walk-away" className="space-y-3.5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#9B363E]">
                <ShieldAlert className="h-3.5 w-3.5" />
                <span>The &ldquo;Walk Away&rdquo; Rules · Must Fit Off the Rack</span>
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                If these four points fail, leave it on the hanger.
              </h2>
            </div>
            <span className="rounded-full border border-[#E8C5C8] bg-[#FCF4F4] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#9B363E]">
              Too costly or structural to alter
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {WALK_AWAY_RULES.map((rule) => (
              <article
                key={rule.id}
                id={`fitting-${rule.id}`}
                data-walk-away-card={rule.id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E8C9CC] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
              >
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                      {rule.garmentScope}
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-[#E6C5C7] bg-[#FCF4F4] px-2.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.06em] text-[#9B363E]">
                      <AlertTriangle className="h-3 w-3" />
                      <span>{rule.verdictBadge}</span>
                    </span>
                  </div>

                  <h3 className="font-serif text-xl text-[#1A1A19]">
                    {rule.title}
                  </h3>

                  <p className="text-xs leading-relaxed text-[#3D3C38]">
                    <strong className="font-semibold text-[#1A1A19]">
                      Mirror Test:{' '}
                    </strong>
                    {rule.mirrorTest}
                  </p>

                  <p className="text-xs leading-relaxed text-[#5E5C56]">
                    <strong className="font-semibold text-[#9B363E]">
                      Why Walk Away:{' '}
                    </strong>
                    {rule.whyWalkAway}
                  </p>
                </div>

                <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 text-[11.5px] text-[#464540]">
                  <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-[#1A1A19]">
                    Pro Rule:{' '}
                  </span>
                  {rule.quickTip}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* SECTION 2: THE "BUY & ALTER" WINS (EASY TAILOR FIXES) */}
      {showTailorFixes && (
        <section id="fitting-tailor-fixes" className="space-y-3.5">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#28472D]">
                <Scissors className="h-3.5 w-3.5" />
                <span>The &ldquo;Buy &amp; Alter&rdquo; Wins · High-ROI Tailor Fixes</span>
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                Cheap alterations that make off-the-rack look custom.
              </h2>
            </div>
            <span className="rounded-full border border-[#C9D8C5] bg-[#E9EFE7] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[#28472D]">
              Safe to buy &amp; tailor
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {EASY_TAILOR_FIXES.map((fix) => {
              const isEasy = fix.difficultyBadge === 'Easy / $';
              return (
                <article
                  key={fix.id}
                  id={`fitting-${fix.id}`}
                  data-tailor-fix-card={fix.id}
                  className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)]"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.07em] ${
                          isEasy
                            ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                            : 'border-[#E6D4B7] bg-[#FBF6EA] text-[#7A541F]'
                        }`}
                      >
                        {fix.difficultyBadge}
                      </span>
                      <span className="font-mono text-[10.5px] font-medium text-[#5E5C56]">
                        Est. {fix.typicalCost}
                      </span>
                    </div>

                    <h3 className="font-serif text-xl text-[#1A1A19]">
                      {fix.title}
                    </h3>

                    <p className="text-xs leading-relaxed text-[#3D3C38]">
                      {fix.whatItFixes}
                    </p>

                    <p className="text-xs leading-relaxed text-[#7A4D1D]">
                      <strong className="font-semibold">Watch-out: </strong>
                      {fix.watchOut}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] px-3 py-2 text-[11.5px] text-[#464540]">
                    <span className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.09em] text-[#28472D]">
                      Tailor Tip:{' '}
                    </span>
                    {fix.proTip}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* SECTION 3: INTERACTIVE FITTING ROOM CHECKLIST */}
      {showChecklist && (
        <section
          id="fitting-interactive-checklist"
          data-testid="interactive-fitting-checklist"
          className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6"
        >
          <div className="flex flex-col justify-between gap-3 border-b border-[#ECEAE4] pb-4 sm:flex-row sm:items-center">
            <div>
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.13em] text-[#7A7770]">
                <ClipboardCheck className="h-3.5 w-3.5" />
                <span>Interactive Fitting Room Checklist</span>
              </p>
              <h2 className="mt-1 font-serif text-2xl text-[#1A1A19]">
                Tap each checkpoint in the mirror before buying.
              </h2>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-1.5 text-right">
                <div className="font-mono text-[9px] uppercase tracking-[0.1em] text-[#7A7770]">
                  Verified
                </div>
                <div className="font-mono text-xs font-semibold text-[#1A1A19]">
                  {completedCount} / {totalItems} ({progressPct}%)
                </div>
              </div>

              <button
                type="button"
                onClick={resetChecklist}
                disabled={completedCount === 0}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-medium transition ${
                  completedCount > 0
                    ? 'border-[#D8D5CC] bg-white text-[#1A1A19] hover:border-[#1A1A19]'
                    : 'cursor-not-allowed border-[#ECEAE4] bg-[#FAF9F6] text-[#A8A49B]'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mt-3.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE4]">
            <div
              className="h-full rounded-full bg-[#2F4D34] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          {/* 3 Garment Checklist Columns */}
          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
            {FITTING_CHECKLIST_GROUPS.map((group) => {
              const groupItems = FITTING_CHECKLIST_ITEMS.filter(
                (item) => item.group === group.id
              );
              const groupChecked = groupItems.filter((item) =>
                checkedSet.has(item.id)
              ).length;
              const allDone = groupChecked === groupItems.length;

              return (
                <div
                  key={group.id}
                  data-checklist-group={group.id}
                  className="flex flex-col rounded-2xl border border-[#E6E4DD] bg-[#FAF9F6] p-4"
                >
                  <div className="flex items-start justify-between gap-2 border-b border-[#E6E4DD] pb-3">
                    <div>
                      <h3 className="font-serif text-lg leading-tight text-[#1A1A19]">
                        {group.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#66645E]">
                        {group.subtitle}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                        allDone
                          ? 'border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]'
                          : 'border-[#DCDAD1] bg-white text-[#5E5C56]'
                      }`}
                    >
                      {groupChecked}/{groupItems.length}
                    </span>
                  </div>

                  <div className="mt-3 space-y-2">
                    {groupItems.map((item) => {
                      const isChecked = checkedSet.has(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="checkbox"
                          aria-checked={isChecked}
                          onClick={() => toggleItem(item.id)}
                          className={`flex w-full items-start gap-2.5 rounded-xl border p-2.5 text-left transition ${
                            isChecked
                              ? 'border-[#C9D8C5] bg-[#F3F8F2]'
                              : 'border-[#E6E4DD] bg-white hover:border-[#BDB9AE]'
                          }`}
                        >
                          <span
                            className={`mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-md border transition ${
                              isChecked
                                ? 'border-[#28472D] bg-[#28472D] text-white'
                                : 'border-[#C5C2B8] bg-[#FAF9F6]'
                            }`}
                          >
                            {isChecked && <Check className="h-3 w-3" strokeWidth={3} />}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`text-xs font-medium leading-snug ${
                                  isChecked
                                    ? 'text-[#28472D] line-through'
                                    : 'text-[#1A1A19]'
                                }`}
                              >
                                {item.label}
                              </span>
                              {item.critical && !isChecked && (
                                <span className="rounded bg-[#FCF4F4] px-1.5 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-[0.06em] text-[#9B363E]">
                                  Must Fit
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-[11px] leading-snug text-[#66645E]">
                              {item.cue}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {allDone && (
                    <div className="mt-3 flex items-center gap-1.5 rounded-xl border border-[#C9D8C5] bg-[#E9EFE7] px-3 py-2 text-[11.5px] font-medium text-[#28472D]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      <span>All {group.title.toLowerCase()} fit checks passed!</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
