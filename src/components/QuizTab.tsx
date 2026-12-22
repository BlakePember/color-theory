import { useCallback, useEffect, useId, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  Check,
  CheckCircle2,
  Eye,
  Flame,
  RotateCcw,
  Search,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  OutfitState,
  getColor,
  getDefaultBeltColor,
  getDefaultMidColor,
  getSlotPattern,
  resolveGarmentTypes,
} from '../data/colors';
import {
  AccessoryFocus,
  getHatMeta,
  getMetalMeta,
  getNeckwearMeta,
  resolveAccessories,
} from '../data/accessories';
import {
  getBaseMeta,
  getBottomsMeta,
  getMidMeta,
  getOuterMeta,
  getShoesMeta,
} from '../data/garments';
import { getPatternMeta } from '../data/patterns';
import {
  getTopicFormatProgress,
  recordQuizQuestionAnswered,
  resetQuizTopicRun,
  resolveActiveQuestionId,
  setQuizActiveFormat,
  setQuizActiveTopic,
  useQuizSession,
} from '../data/quizSession';
import {
  ALL_QUIZ_TOPIC_FILTERS,
  CompleteOption,
  QUIZ_CATEGORIES,
  QuizCategory,
  QuizFormatFilter,
  QuizQuestion,
  QuizTopicFilter,
  getCategoryQuestionCount,
  getQuestionById,
  getQuizCategoryMeta,
  materializeQuestion,
} from '../engine/quizGenerator';
import { CategoryStatsMap } from '../App';
import { OutfitSilhouette } from './OutfitSilhouette';

interface QuizTabProps {
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  categoryStats: CategoryStatsMap;
  onRecordAnswer: (category: QuizCategory, isCorrect: boolean) => void;
  onResetStats: () => void;
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

interface AnsweredSnapshot {
  topic: QuizTopicFilter;
  question: QuizQuestion;
  selectedAnswer: string;
  isCorrect: boolean;
  stepNumber: number;
  totalInView: number;
}

const FORMAT_FILTERS: { id: QuizFormatFilter; label: string }[] = [
  { id: 'all', label: 'All Formats' },
  { id: 'rate', label: 'Rate the Fit' },
  { id: 'complete', label: 'Complete the Fit' },
  { id: 'spot', label: 'Spot the Clash' },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

function getTopicDisplayLabel(topic: QuizTopicFilter): string {
  if (topic === 'all') return 'All Topics (Mixed)';
  return getQuizCategoryMeta(topic).label;
}

function getTopicShortLabel(topic: QuizTopicFilter): string {
  if (topic === 'all') return 'All Topics';
  return getQuizCategoryMeta(topic).shortLabel;
}

function OptionSwatchTile({ option }: { option: CompleteOption }) {
  const uid = useId().replace(/:/g, '');
  const pid = `qopt-${uid}`;
  const { swatchHex, secondaryHex, patternHint } = option;

  if (patternHint && secondaryHex) {
    return (
      <svg
        viewBox="0 0 36 36"
        className="h-10 w-10 shrink-0 rounded-lg border border-black/15"
        aria-hidden="true"
      >
        <defs>
          {patternHint === 'vertical-stripes' && (
            <pattern id={pid} width="6" height="6" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill={swatchHex} />
              <rect x="0" y="0" width="2" height="6" fill={secondaryHex} />
            </pattern>
          )}
          {patternHint === 'horizontal-stripes' && (
            <pattern id={pid} width="8" height="7" patternUnits="userSpaceOnUse">
              <rect width="8" height="7" fill={swatchHex} />
              <rect x="0" y="0" width="8" height="2.4" fill={secondaryHex} />
            </pattern>
          )}
          {patternHint === 'repp-stripes' && (
            <pattern
              id={pid}
              width="8"
              height="8"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(35)"
            >
              <rect width="8" height="8" fill={swatchHex} />
              <rect x="0" y="0" width="2.4" height="8" fill={secondaryHex} />
            </pattern>
          )}
          {patternHint === 'plaid' && (
            <pattern id={pid} width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill={swatchHex} />
              <rect x="0" y="0" width="4.5" height="14" fill={secondaryHex} fillOpacity="0.52" />
              <rect x="0" y="0" width="14" height="4.5" fill={secondaryHex} fillOpacity="0.52" />
              <rect x="9.5" y="0" width="1.2" height="14" fill={secondaryHex} fillOpacity="0.8" />
              <rect x="0" y="9.5" width="14" height="1.2" fill={secondaryHex} fillOpacity="0.8" />
            </pattern>
          )}
          {patternHint === 'herringbone' && (
            <pattern id={pid} width="10" height="8" patternUnits="userSpaceOnUse">
              <rect width="10" height="8" fill={swatchHex} />
              <path
                d="M0 4 L5 0 L10 4 M0 8 L5 4 L10 8"
                fill="none"
                stroke={secondaryHex}
                strokeWidth="1.4"
                strokeOpacity="0.6"
              />
            </pattern>
          )}
          {patternHint === 'tropical-floral' && (
            <pattern id={pid} width="14" height="14" patternUnits="userSpaceOnUse">
              <rect width="14" height="14" fill={swatchHex} />
              <path
                d="M2 7 Q5 3 8.5 2.5 M4 6 L7 6.5"
                fill="none"
                stroke={secondaryHex}
                strokeWidth="1.3"
                strokeLinecap="round"
              />
              <circle cx="10.5" cy="10" r="2.4" fill={secondaryHex} fillOpacity="0.85" />
              <circle cx="10.5" cy="10" r="0.8" fill={swatchHex} />
            </pattern>
          )}
          {patternHint !== 'vertical-stripes' &&
            patternHint !== 'horizontal-stripes' &&
            patternHint !== 'repp-stripes' &&
            patternHint !== 'plaid' &&
            patternHint !== 'herringbone' &&
            patternHint !== 'tropical-floral' && (
              <pattern id={pid} width="7" height="7" patternUnits="userSpaceOnUse">
                <rect width="7" height="7" fill={swatchHex} />
                <circle cx="2" cy="2" r="1" fill={secondaryHex} />
                <circle cx="5.5" cy="5.5" r="1" fill={secondaryHex} />
              </pattern>
            )}
        </defs>
        <rect width="36" height="36" fill={`url(#${pid})`} />
      </svg>
    );
  }

  if (secondaryHex) {
    return (
      <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg border border-black/15">
        <div className="h-full w-full" style={{ backgroundColor: swatchHex }} />
        <span
          className="absolute right-1 bottom-1 h-3.5 w-3.5 rounded-full border border-black/25 shadow-xs"
          style={{ backgroundColor: secondaryHex }}
        />
      </div>
    );
  }

  return (
    <div
      className="h-10 w-10 shrink-0 rounded-lg border border-black/15"
      style={{ backgroundColor: swatchHex }}
    />
  );
}

interface PreviewChip {
  key: string;
  slotLabel: string;
  detail: string;
  hex?: string;
  isHidden?: boolean;
}

function buildOutfitChips(
  outfit: OutfitState,
  missingSlot: string | null,
  missingAccessory: AccessoryFocus | null
): PreviewChip[] {
  const types = resolveGarmentTypes(outfit);
  const acc = resolveAccessories(outfit);
  const chips: PreviewChip[] = [];

  if (missingSlot === 'jacket') {
    chips.push({ key: 'jacket', slotLabel: 'Outer', detail: 'Pick one', isHidden: true });
  } else if (types.outerType !== 'none') {
    const c = getColor(outfit.jacket);
    const pat = getSlotPattern(outfit, 'jacket');
    chips.push({
      key: 'jacket',
      slotLabel: getOuterMeta(types.outerType).shortLabel,
      detail:
        pat.type !== 'solid'
          ? `${c.shortName} · ${getPatternMeta(pat.type).shortLabel}`
          : c.shortName,
      hex: c.hex,
    });
  }

  if (missingSlot === 'midLayer') {
    chips.push({ key: 'mid', slotLabel: 'Mid Layer', detail: 'Pick one', isHidden: true });
  } else if (types.midType !== 'none') {
    const c = getColor(outfit.midLayer ?? getDefaultMidColor(outfit));
    const pat = getSlotPattern(outfit, 'midLayer');
    chips.push({
      key: 'mid',
      slotLabel: getMidMeta(types.midType).shortLabel,
      detail:
        pat.type !== 'solid'
          ? `${c.shortName} · ${getPatternMeta(pat.type).shortLabel}`
          : c.shortName,
      hex: c.hex,
    });
  }

  if (missingSlot === 'top') {
    chips.push({ key: 'top', slotLabel: 'Base Top', detail: 'Pick one', isHidden: true });
  } else {
    const c = getColor(outfit.top);
    const pat = getSlotPattern(outfit, 'top');
    chips.push({
      key: 'top',
      slotLabel: getBaseMeta(types.baseType).shortLabel,
      detail:
        pat.type !== 'solid'
          ? `${c.shortName} · ${getPatternMeta(pat.type).shortLabel}`
          : c.shortName,
      hex: c.hex,
    });
  }

  if (missingSlot === 'bottoms') {
    chips.push({ key: 'bottoms', slotLabel: 'Bottoms', detail: 'Pick one', isHidden: true });
  } else {
    const c = getColor(outfit.bottoms);
    const pat = getSlotPattern(outfit, 'bottoms');
    chips.push({
      key: 'bottoms',
      slotLabel: getBottomsMeta(types.bottomsType).shortLabel,
      detail:
        pat.type !== 'solid'
          ? `${c.shortName} · ${getPatternMeta(pat.type).shortLabel}`
          : c.shortName,
      hex: c.hex,
    });
  }

  if (missingSlot === 'shoes') {
    chips.push({ key: 'shoes', slotLabel: 'Shoes', detail: 'Pick one', isHidden: true });
  } else {
    const c = getColor(outfit.shoes);
    chips.push({
      key: 'shoes',
      slotLabel: getShoesMeta(types.shoesType).shortLabel,
      detail: c.shortName,
      hex: c.hex,
    });
  }

  if (missingAccessory === 'neckwear') {
    chips.push({ key: 'neck', slotLabel: 'Neckwear', detail: 'Pick one', isHidden: true });
  } else if (acc.neckwear.type !== 'none') {
    const c = getColor(acc.neckwear.color);
    chips.push({
      key: 'neck',
      slotLabel: getNeckwearMeta(acc.neckwear.type).shortLabel,
      detail:
        acc.neckwear.pattern !== 'solid'
          ? `${c.shortName} · ${
              acc.neckwear.pattern === 'repp-stripes'
                ? 'Striped'
                : acc.neckwear.pattern === 'micro-dot'
                ? 'Dot'
                : 'Plaid'
            }`
          : c.shortName,
      hex: c.hex,
    });
  }

  if (missingAccessory === 'belt' || missingSlot === 'belt') {
    chips.push({ key: 'belt', slotLabel: 'Belt', detail: 'Pick one', isHidden: true });
  } else if (acc.beltStyle !== 'none') {
    const c = getColor(outfit.belt ?? getDefaultBeltColor(outfit));
    chips.push({
      key: 'belt',
      slotLabel: `Belt (${getMetalMeta(acc.beltMetal).shortLabel})`,
      detail: c.shortName,
      hex: c.hex,
    });
  }

  if (acc.watch.type !== 'none') {
    const watchHex =
      acc.watch.type === 'metal-bracelet'
        ? getMetalMeta(acc.watch.metal).hex
        : getColor(acc.watch.strapColor).hex;
    chips.push({
      key: 'watch',
      slotLabel: `Watch (${getMetalMeta(acc.watch.metal).shortLabel})`,
      detail:
        acc.watch.type === 'metal-bracelet'
          ? `${getMetalMeta(acc.watch.metal).shortLabel} Bracelet`
          : `${getColor(acc.watch.strapColor).shortName} Strap`,
      hex: watchHex,
    });
  }

  if (missingAccessory === 'headwear') {
    chips.push({ key: 'hat', slotLabel: 'Headwear', detail: 'Pick one', isHidden: true });
  } else if (acc.headwear.type !== 'none') {
    const c = getColor(acc.headwear.color);
    chips.push({
      key: 'hat',
      slotLabel: getHatMeta(acc.headwear.type).shortLabel,
      detail: c.shortName,
      hex: c.hex,
    });
  }

  return chips;
}

export function QuizTab({
  streak,
  bestStreak,
  totalAnswered,
  totalCorrect,
  categoryStats,
  onRecordAnswer,
  onResetStats,
  onLoadInSandbox,
}: QuizTabProps) {
  const session = useQuizSession();
  const topicFilter = session.activeTopic;
  const formatFilter = session.activeFormat;
  const activeRun = session.runs[topicFilter];

  // Holds the just-answered question while the user reads feedback before advancing
  const [answeredSnapshot, setAnsweredSnapshot] = useState<AnsweredSnapshot | null>(null);
  const [showWinningPreview, setShowWinningPreview] = useState(false);

  const activeAnsweredSnapshot =
    answeredSnapshot && answeredSnapshot.topic === topicFilter
      ? answeredSnapshot
      : null;

  const isAnswered = activeAnsweredSnapshot !== null;

  // Resolve next unanswered question from persisted run state
  const nextUnansweredId = useMemo(
    () => resolveActiveQuestionId(activeRun, formatFilter),
    [activeRun, formatFilter]
  );

  const nextUnansweredQuestion = useMemo(() => {
    if (!nextUnansweredId) return null;
    const raw = getQuestionById(nextUnansweredId);
    return raw ? materializeQuestion(raw, activeRun.shuffleSeed) : null;
  }, [nextUnansweredId, activeRun.shuffleSeed]);

  const currentQuestion: QuizQuestion | null = activeAnsweredSnapshot
    ? activeAnsweredSnapshot.question
    : nextUnansweredQuestion;

  const selectedAnswer = activeAnsweredSnapshot?.selectedAnswer ?? null;

  const formatProgress = useMemo(
    () => getTopicFormatProgress(activeRun, formatFilter),
    [activeRun, formatFilter]
  );

  const fullTopicProgress = useMemo(
    () => getTopicFormatProgress(activeRun, 'all'),
    [activeRun]
  );

  const overallAccuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const handleSelectTopic = (nextTopic: QuizTopicFilter) => {
    setAnsweredSnapshot(null);
    setShowWinningPreview(false);
    setQuizActiveTopic(nextTopic);
  };

  const handleSelectFormat = (nextFormat: QuizFormatFilter) => {
    setAnsweredSnapshot(null);
    setShowWinningPreview(false);
    setQuizActiveFormat(nextFormat);
  };

  const handleResetActiveTopic = () => {
    setAnsweredSnapshot(null);
    setShowWinningPreview(false);
    resetQuizTopicRun(topicFilter);
  };

  const handleNext = useCallback(() => {
    setAnsweredSnapshot(null);
    setShowWinningPreview(false);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isAnswered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isAnswered, handleNext]);

  const commitAnswer = (
    question: QuizQuestion,
    choice: string,
    isCorrect: boolean
  ) => {
    setAnsweredSnapshot({
      topic: topicFilter,
      question,
      selectedAnswer: choice,
      isCorrect,
      stepNumber: formatProgress.currentStepNumber,
      totalInView: formatProgress.total,
    });
    setShowWinningPreview(false);
    recordQuizQuestionAnswered(topicFilter, question.id, isCorrect);
    onRecordAnswer(question.category, isCorrect);
  };

  const handleRateChoice = (choice: 'works' | 'swap') => {
    if (isAnswered || !currentQuestion || currentQuestion.kind !== 'rate') return;
    commitAnswer(currentQuestion, choice, choice === currentQuestion.correctAnswer);
  };

  const handleCompleteChoice = (optionId: string) => {
    if (isAnswered || !currentQuestion || currentQuestion.kind !== 'complete') return;
    const option = currentQuestion.options.find((o) => o.id === optionId);
    if (!option) return;
    commitAnswer(currentQuestion, optionId, option.isCorrect);
  };

  const handleSpotChoice = (optionId: string) => {
    if (isAnswered || !currentQuestion || currentQuestion.kind !== 'spot') return;
    const option = currentQuestion.options.find((o) => o.id === optionId);
    if (!option) return;
    commitAnswer(currentQuestion, optionId, option.isCorrect);
  };

  const selectedCompleteOption =
    currentQuestion?.kind === 'complete' && selectedAnswer
      ? currentQuestion.options.find((o) => o.id === selectedAnswer) ?? null
      : null;

  const winningCompleteOption =
    currentQuestion?.kind === 'complete'
      ? currentQuestion.options.find((o) => o.isCorrect) ?? null
      : null;

  const selectedSpotOption =
    currentQuestion?.kind === 'spot' && selectedAnswer
      ? currentQuestion.options.find((o) => o.id === selectedAnswer) ?? null
      : null;

  const winningSpotOption =
    currentQuestion?.kind === 'spot'
      ? currentQuestion.options.find((o) => o.isCorrect) ?? null
      : null;

  const isCorrectAnswer = activeAnsweredSnapshot?.isCorrect ?? false;

  const previewOutfit: OutfitState | null = currentQuestion
    ? currentQuestion.kind === 'complete'
      ? isAnswered
        ? showWinningPreview && winningCompleteOption
          ? winningCompleteOption.resultOutfit
          : selectedCompleteOption?.resultOutfit ?? currentQuestion.baseOutfit
        : currentQuestion.baseOutfit
      : currentQuestion.outfit
    : null;

  const missingSlot =
    currentQuestion?.kind === 'complete' && !isAnswered
      ? currentQuestion.missingSlot ?? null
      : null;

  const missingAccessory =
    currentQuestion?.kind === 'complete' && !isAnswered
      ? currentQuestion.missingAccessory ?? null
      : null;

  const previewChips = useMemo(
    () =>
      previewOutfit
        ? buildOutfitChips(previewOutfit, missingSlot, missingAccessory)
        : [],
    [previewOutfit, missingSlot, missingAccessory]
  );

  // Other unfinished categories to suggest on completion screen
  const otherUnfinishedTopics = useMemo(() => {
    const candidates: QuizTopicFilter[] = [
      ...QUIZ_CATEGORIES.map((c) => c.id),
      'all' as const,
    ].filter((t) => t !== topicFilter);

    return candidates
      .map((topic) => {
        const prog = getTopicFormatProgress(session.runs[topic], 'all');
        return { topic, remaining: prog.remaining, total: prog.total };
      })
      .filter((item) => item.remaining > 0)
      .slice(0, 3);
  }, [session.runs, topicFilter]);

  const activeTopicRunAccuracy =
    activeRun.answeredIds.length > 0
      ? Math.round((activeRun.runCorrect / activeRun.answeredIds.length) * 100)
      : 0;

  const hasNextQuestionAfterFeedback = nextUnansweredId !== null;
  const displayStepNumber = activeAnsweredSnapshot
    ? activeAnsweredSnapshot.stepNumber
    : formatProgress.currentStepNumber;
  const displayTotalInView = activeAnsweredSnapshot
    ? activeAnsweredSnapshot.totalInView
    : formatProgress.total;

  return (
    <div className="space-y-6">
      {/* Header & Topic Category Pills */}
      <div className="space-y-4 border-b border-[#E2E0D8] pb-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
              05 / Train Your Eye
            </p>
            <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
              Sharpen your eye across every menswear rule.
            </h1>
          </div>

          {/* Right Controls: Format Switcher + Cleanly Aligned Progress & Reset Row */}
          <div className="flex w-full flex-col gap-2.5 md:w-auto md:items-end">
            <div className="relative min-w-0">
              <div className="scrollbar-none inline-flex max-w-full flex-nowrap items-center gap-1 overflow-x-auto snap-x rounded-xl border border-[#DCDAD1] bg-[#ECEAE4]/80 p-1 whitespace-nowrap">
                {FORMAT_FILTERS.map((fmt) => {
                  const active = formatFilter === fmt.id;
                  return (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={(e) => {
                        handleSelectFormat(fmt.id);
                        e.currentTarget.scrollIntoView({
                          behavior: 'smooth',
                          inline: 'center',
                          block: 'nearest',
                        });
                      }}
                      className={`min-h-[34px] shrink-0 snap-start rounded-lg px-3 py-1.5 text-[11px] font-medium whitespace-nowrap transition sm:min-h-[30px] sm:px-2.5 ${
                        active
                          ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                          : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 md:justify-end">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E0D8] bg-white px-3 py-1 font-mono text-[10.5px] text-[#57554F]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#3D6143]" />
                <span>
                  {getTopicShortLabel(topicFilter)}:{' '}
                  <strong className="font-semibold text-[#1A1A19]">
                    {activeRun.answeredIds.length}/{getCategoryQuestionCount(topicFilter)}
                  </strong>{' '}
                  done
                </span>
              </span>

              <button
                type="button"
                onClick={handleResetActiveTopic}
                title={`Reset ${getTopicDisplayLabel(topicFilter)} progress and reshuffle`}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-[#DFDDD5] bg-white px-3 py-1.5 text-[11px] font-medium text-[#5E5C56] whitespace-nowrap transition hover:border-[#1A1A19] hover:text-[#1A1A19]"
              >
                <RotateCcw className="h-3 w-3 shrink-0" />
                <span>{topicFilter === 'all' ? 'Restart Quiz' : 'Reset Category'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Primary Multi-Topic Category Filter Pills (Single-Row Scrollable on Mobile, Balanced Flex-Wrap on Desktop) */}
        <div className="relative min-w-0">
          <div
            role="tablist"
            aria-label="Quiz topic categories"
            className="scrollbar-none flex flex-nowrap items-center gap-2 overflow-x-auto snap-x px-1 py-1.5 whitespace-nowrap after:w-5 after:shrink-0 after:content-[''] md:flex-wrap md:gap-1.5 md:overflow-visible md:px-0 md:py-0 md:after:hidden"
          >
            {ALL_QUIZ_TOPIC_FILTERS.map((topic) => {
              const active = topicFilter === topic;
              const run = session.runs[topic];
              const total = getCategoryQuestionCount(topic);
              const done = run.answeredIds.length;
              const isComplete = done >= total && total > 0;
              const isInProgress = done > 0 && done < total;

              return (
                <button
                  key={topic}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={(e) => {
                    handleSelectTopic(topic);
                    e.currentTarget.scrollIntoView({
                      behavior: 'smooth',
                      inline: 'center',
                      block: 'nearest',
                    });
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 snap-start items-center gap-1.5 rounded-full px-3.5 py-2 text-xs leading-normal font-medium whitespace-nowrap transition md:min-h-[34px] md:py-1.5 ${
                    active
                      ? 'bg-[#1A1A19] text-[#F5F4F0]'
                      : 'border border-[#DFDDD5] bg-white text-[#57554F] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
                  }`}
                >
                  <span>{getTopicDisplayLabel(topic)}</span>
                  <span
                    className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none ${
                      isComplete
                        ? active
                          ? 'bg-[#3D6143] text-[#F5F4F0]'
                          : 'bg-[#E9EFE7] text-[#28472D]'
                        : active
                        ? 'bg-[#F5F4F0]/20 text-[#F5F4F0]'
                        : isInProgress
                        ? 'bg-[#F5EDE1] text-[#7A4D1D]'
                        : 'bg-[#ECEAE4] text-[#5E5C56]'
                    }`}
                  >
                    {isComplete && <Check className="h-2.5 w-2.5" strokeWidth={2.7} />}
                    <span>{isInProgress || isComplete ? `${done}/${total}` : total}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-0 right-0 bottom-0 w-7 bg-gradient-to-l from-[#F5F4F0] to-transparent md:hidden"
          />
        </div>
      </div>

      {/* Streak Metrics + Compact Per-Category Mastery Progress Bars */}
      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        {/* Streak / Best / Overall Accuracy */}
        <div className="grid grid-cols-3 gap-2.5 lg:col-span-4">
          <div className="rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
              <Flame className="h-3.5 w-3.5 text-[#B55A3B]" />
              <span>Streak</span>
            </div>
            <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
              {streak}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
              <Trophy className="h-3.5 w-3.5 text-[#9A742B]" />
              <span>Best</span>
            </div>
            <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
              {bestStreak}
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-[#E2E0D8] bg-white px-3.5 py-3">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
                Overall
              </div>
              <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
                {totalAnswered > 0 ? `${overallAccuracy}%` : '—'}
              </div>
            </div>
            {totalAnswered > 0 && (
              <button
                type="button"
                onClick={onResetStats}
                title="Reset lifetime accuracy & streak stats"
                aria-label="Reset lifetime accuracy and streak stats"
                className="rounded-lg p-1.5 text-[#9B978D] transition hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Per-Category Accuracy Compact Progress Bars */}
        <div className="rounded-xl border border-[#E2E0D8] bg-white px-4 py-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
              Accuracy by Topic
            </span>
            <span className="font-mono text-[10px] text-[#8A8780]">
              {totalAnswered > 0
                ? `${totalCorrect} / ${totalAnswered} correct`
                : 'Click any topic to drill'}
            </span>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-5">
            {QUIZ_CATEGORIES.map((cat) => {
              const stat = categoryStats[cat.id] ?? { answered: 0, correct: 0 };
              const pct =
                stat.answered > 0
                  ? Math.round((stat.correct / stat.answered) * 100)
                  : null;
              const barColor =
                pct === null
                  ? 'bg-[#DDDAD0]'
                  : pct >= 75
                  ? 'bg-[#3D6143]'
                  : pct >= 50
                  ? 'bg-[#B97A32]'
                  : 'bg-[#A63F46]';
              const isSelectedTopic = topicFilter === cat.id;

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    handleSelectTopic(isSelectedTopic ? 'all' : cat.id)
                  }
                  title={`Jump to ${cat.label} (${stat.correct}/${stat.answered})`}
                  className={`group rounded-lg border px-2 py-1.5 text-left transition ${
                    isSelectedTopic
                      ? 'border-[#1A1A19] bg-[#FAF9F6]'
                      : 'border-transparent hover:border-[#E2E0D8] hover:bg-[#FAF9F6]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-1">
                    <span className="truncate text-[11px] font-medium text-[#1A1A19]">
                      {cat.shortLabel}
                    </span>
                    <span className="shrink-0 font-mono text-[10px] text-[#66645E]">
                      {pct !== null ? `${pct}%` : '—'}
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#ECEAE4]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${pct ?? 0}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* CATEGORY COMPLETION STATE vs. ACTIVE QUIZ ARENA */}
      {!currentQuestion || !previewOutfit ? (
        <div className="blueprint-grid relative overflow-hidden rounded-2xl border border-[#DFDDD5] bg-white px-6 py-10 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:px-10 sm:py-12">
          <span className="pointer-events-none absolute top-3 left-3 h-3 w-3 border-t border-l border-[#C7C4B9]" />
          <span className="pointer-events-none absolute top-3 right-3 h-3 w-3 border-t border-r border-[#C7C4B9]" />
          <span className="pointer-events-none absolute bottom-3 left-3 h-3 w-3 border-b border-l border-[#C7C4B9]" />
          <span className="pointer-events-none absolute bottom-3 right-3 h-3 w-3 border-b border-r border-[#C7C4B9]" />

          <div className="mx-auto max-w-xl text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C9D8C5] bg-[#E9EFE7] text-[#28472D]">
              <Award className="h-6 w-6" />
            </div>

            {formatFilter !== 'all' && fullTopicProgress.remaining > 0 ? (
              <>
                <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#7A7770]">
                  Format Filter Complete
                </p>
                <h2 className="mt-1.5 font-serif text-3xl text-[#1A1A19]">
                  All {FORMAT_FILTERS.find((f) => f.id === formatFilter)?.label} questions
                  done in {getTopicShortLabel(topicFilter)}.
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#5E5C56]">
                  You still have{' '}
                  <strong className="font-semibold text-[#1A1A19]">
                    {fullTopicProgress.remaining} unanswered{' '}
                    {fullTopicProgress.remaining === 1 ? 'question' : 'questions'}
                  </strong>{' '}
                  in other formats for this topic.
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectFormat('all')}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1A1A19] px-5 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                  >
                    <span>Show All Formats ({fullTopicProgress.remaining} left)</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleResetActiveTopic}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D5CC] bg-white px-4 py-2.5 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Play Again (Reset {getTopicShortLabel(topicFilter)})</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mt-4 font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#3B6241]">
                  {topicFilter === 'all' ? 'Full Quiz Complete' : 'Category Complete'}
                </p>
                <h2 className="mt-1.5 font-serif text-3xl text-[#1A1A19] sm:text-4xl">
                  {getTopicDisplayLabel(topicFilter)} finished!
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#5E5C56]">
                  {activeTopicRunAccuracy >= 85
                    ? 'Sharp sartorial instinct—you nailed nearly every rule in this run.'
                    : activeTopicRunAccuracy >= 60
                    ? 'Strong foundation—replay to lock in the subtler edge cases.'
                    : 'Great practice run—hit Play Again to reshuffle and sharpen your score.'}
                </p>

                {/* Run Score Breakdown */}
                <div className="mx-auto mt-6 grid max-w-md grid-cols-3 gap-3">
                  <div className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-3.5">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Score
                    </div>
                    <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
                      {activeRun.runCorrect} / {activeRun.deckIds.length}
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-3.5">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Accuracy
                    </div>
                    <div className="mt-1 font-serif text-2xl leading-none text-[#28472D]">
                      {activeTopicRunAccuracy}%
                    </div>
                  </div>
                  <div className="rounded-xl border border-[#E2E0D8] bg-[#FAF9F6] px-3 py-3.5">
                    <div className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-[#7A7770]">
                      Streak
                    </div>
                    <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
                      {streak}
                    </div>
                  </div>
                </div>

                {/* Primary Play Again CTA */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleResetActiveTopic}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1A1A19] px-6 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Play Again</span>
                  </button>
                </div>

                {/* Jump to Other Unfinished Categories */}
                {otherUnfinishedTopics.length > 0 && (
                  <div className="mt-6 border-t border-[#ECEAE4] pt-5">
                    <p className="font-mono text-[10px] uppercase tracking-[0.11em] text-[#7A7770]">
                      Continue Practicing Another Topic
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                      {otherUnfinishedTopics.map((item) => (
                        <button
                          key={item.topic}
                          type="button"
                          onClick={() => handleSelectTopic(item.topic)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDDD5] bg-white px-3.5 py-1.5 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19]"
                        >
                          <span>{getTopicShortLabel(item.topic)}</span>
                          <span className="font-mono text-[10px] text-[#7A7770]">
                            ({item.remaining} left)
                          </span>
                          <ArrowRight className="h-3 w-3 text-[#7A7770]" />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ) : (
        /* Main 12-Col Active Quiz Arena */
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left (5 cols): Live Outfit Silhouette & Active Spec Chips */}
          <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6 lg:col-span-5">
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
                {currentQuestion.kind === 'rate'
                  ? 'Rate the Fit'
                  : currentQuestion.kind === 'complete'
                  ? `Complete the Fit • Missing ${currentQuestion.missingLabel}`
                  : 'Spot the Clash'}
              </span>
              <span className="shrink-0 font-mono text-[10px] text-[#8A8780]">
                #{displayStepNumber} / {displayTotalInView}
              </span>
            </div>

            <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-6">
              <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />

              {currentQuestion.kind === 'complete' &&
                isAnswered &&
                !isCorrectAnswer &&
                winningCompleteOption && (
                  <button
                    type="button"
                    onClick={() => setShowWinningPreview((v) => !v)}
                    className="absolute top-3 right-3 z-10 inline-flex items-center gap-1 rounded-full border border-[#1A1A19] bg-white/95 px-2.5 py-1 text-[10.5px] font-medium text-[#1A1A19] shadow-xs transition hover:bg-[#1A1A19] hover:text-[#F5F4F0]"
                  >
                    <Eye className="h-3 w-3" />
                    <span>{showWinningPreview ? 'Show Your Pick' : 'Show Best Fit'}</span>
                  </button>
                )}

              <OutfitSilhouette
                outfit={previewOutfit}
                missingSlot={missingSlot}
                missingAccessory={missingAccessory}
                size="md"
              />
            </div>

            {/* Dynamic Active Piece Chips */}
            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {previewChips.map((chip) => (
                <div
                  key={chip.key}
                  className={`rounded-lg border px-2.5 py-2 text-center ${
                    chip.isHidden
                      ? 'border-dashed border-[#B5B1A6] bg-[#FAF9F6]'
                      : 'border-[#ECEAE4] bg-[#FAF9F6]'
                  }`}
                >
                  <div className="truncate font-mono text-[9px] uppercase tracking-[0.08em] text-[#8A8780]">
                    {chip.slotLabel}
                  </div>
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    {chip.hex && !chip.isHidden && (
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: chip.hex }}
                      />
                    )}
                    <span className="truncate text-[11px] font-medium text-[#1A1A19]">
                      {chip.detail}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right (7 cols): Question Controls & Instant Educational Feedback */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-7 lg:col-span-7">
            <div>
              {/* Category + Format + Specific Rule Badges */}
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 rounded-full bg-[#1A1A19] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#F5F4F0]">
                  {getQuizCategoryMeta(currentQuestion.category).label}
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-[#E2E0D8] bg-[#FAF9F6] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.09em] text-[#57554F]">
                  {currentQuestion.kind === 'rate' && <Sparkles className="h-3 w-3" />}
                  {currentQuestion.kind === 'spot' && <Search className="h-3 w-3" />}
                  <span>{currentQuestion.topicTag}</span>
                </span>
              </div>

              <h2 className="mt-4 font-serif text-2xl leading-snug text-[#1A1A19] sm:text-3xl">
                {currentQuestion.prompt}
              </h2>

              {/* FORMAT 1: RATE THE FIT */}
              {currentQuestion.kind === 'rate' && (
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {(
                    [
                      {
                        id: 'works',
                        title: 'Works Well',
                        desc: 'Cohesive colors, layering, patterns & formality',
                        Icon: ThumbsUp,
                      },
                      {
                        id: 'swap',
                        title: 'Needs a Swap',
                        desc: 'Breaks a color, proportion, collar, or dress-code rule',
                        Icon: ThumbsDown,
                      },
                    ] as const
                  ).map(({ id, title, desc, Icon }) => {
                    const chosen = selectedAnswer === id;
                    const isRightChoice = currentQuestion.correctAnswer === id;

                    let style =
                      'border-[#E2E0D8] bg-[#FAF9F6] hover:border-[#1A1A19] hover:bg-white';
                    if (isAnswered) {
                      if (isRightChoice) {
                        style = 'border-[#3B6241] bg-[#EDF3EC] ring-1 ring-[#3B6241]';
                      } else if (chosen && !isRightChoice) {
                        style = 'border-[#A13B43] bg-[#F8ECEC] ring-1 ring-[#A13B43]';
                      } else {
                        style = 'border-[#ECEAE4] bg-[#FAF9F6] opacity-55';
                      }
                    }

                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleRateChoice(id)}
                        className={`flex flex-col items-start rounded-xl border p-4 text-left transition-all ${style}`}
                      >
                        <div className="flex w-full items-center justify-between">
                          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-[#1A1A19] shadow-xs">
                            <Icon className="h-4 w-4" />
                          </span>
                          {isAnswered && isRightChoice && (
                            <CheckCircle2 className="h-4 w-4 text-[#3B6241]" />
                          )}
                          {isAnswered && chosen && !isRightChoice && (
                            <XCircle className="h-4 w-4 text-[#A13B43]" />
                          )}
                        </div>
                        <span className="mt-3 text-sm font-semibold text-[#1A1A19]">
                          {title}
                        </span>
                        <span className="mt-0.5 text-xs text-[#66645E]">{desc}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* FORMAT 2: COMPLETE THE FIT */}
              {currentQuestion.kind === 'complete' && (
                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {currentQuestion.options.map((opt) => {
                    const chosen = selectedAnswer === opt.id;

                    let style =
                      'border-[#E2E0D8] bg-[#FAF9F6] hover:border-[#1A1A19] hover:bg-white';
                    if (isAnswered) {
                      if (opt.isCorrect) {
                        style = 'border-[#3B6241] bg-[#EDF3EC] ring-1 ring-[#3B6241]';
                      } else if (chosen && !opt.isCorrect) {
                        style = 'border-[#A13B43] bg-[#F8ECEC] ring-1 ring-[#A13B43]';
                      } else {
                        style = 'border-[#ECEAE4] bg-[#FAF9F6] opacity-55';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleCompleteChoice(opt.id)}
                        className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${style}`}
                      >
                        <OptionSwatchTile option={opt} />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-1.5">
                            <span className="text-sm font-semibold leading-snug text-[#1A1A19]">
                              {opt.label}
                            </span>
                            {isAnswered && opt.isCorrect && (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6241]" />
                            )}
                            {isAnswered && chosen && !opt.isCorrect && (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A13B43]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-snug text-[#66645E]">
                            {opt.subtitle}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* FORMAT 3: SPOT THE CLASH */}
              {currentQuestion.kind === 'spot' && (
                <div className="mt-5 space-y-2.5">
                  {currentQuestion.options.map((opt, idx) => {
                    const chosen = selectedAnswer === opt.id;

                    let style =
                      'border-[#E2E0D8] bg-[#FAF9F6] hover:border-[#1A1A19] hover:bg-white';
                    if (isAnswered) {
                      if (opt.isCorrect) {
                        style = 'border-[#3B6241] bg-[#EDF3EC] ring-1 ring-[#3B6241]';
                      } else if (chosen && !opt.isCorrect) {
                        style = 'border-[#A13B43] bg-[#F8ECEC] ring-1 ring-[#A13B43]';
                      } else {
                        style = 'border-[#ECEAE4] bg-[#FAF9F6] opacity-55';
                      }
                    }

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        disabled={isAnswered}
                        onClick={() => handleSpotChoice(opt.id)}
                        className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${style}`}
                      >
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-[11px] font-semibold ${
                            isAnswered && opt.isCorrect
                              ? 'border-[#3B6241] bg-[#3B6241] text-white'
                              : isAnswered && chosen && !opt.isCorrect
                              ? 'border-[#A13B43] bg-[#A13B43] text-white'
                              : 'border-[#DCDAD1] bg-white text-[#57554F]'
                          }`}
                        >
                          {OPTION_LETTERS[idx] ?? idx + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-sm font-semibold leading-snug text-[#1A1A19]">
                              {opt.label}
                            </span>
                            {isAnswered && opt.isCorrect && (
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#3B6241]" />
                            )}
                            {isAnswered && chosen && !opt.isCorrect && (
                              <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#A13B43]" />
                            )}
                          </div>
                          <p className="mt-0.5 text-xs leading-relaxed text-[#66645E]">
                            {opt.detail}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Immediate Concise Educational Feedback */}
              {isAnswered && (
                <div
                  className={`mt-6 rounded-xl border p-4 ${
                    isCorrectAnswer
                      ? 'border-[#C9D8C5] bg-[#F3F8F2]'
                      : 'border-[#E6C7CA] bg-[#FCF4F4]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    {isCorrectAnswer ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 text-[#2F5A35]" />
                        <span className="text-[#28472D]">
                          Sharp eye! {streak >= 3 ? `${streak} in a row.` : ''}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-4 w-4 text-[#9B363E]" />
                        <span className="text-[#7D2B32]">
                          Not quite
                          {currentQuestion.kind === 'complete' && winningCompleteOption
                            ? ` — ${winningCompleteOption.label} is the cleanest match.`
                            : currentQuestion.kind === 'spot' && winningSpotOption
                            ? ` — the key issue is: ${winningSpotOption.label}.`
                            : '.'}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="mt-1.5 text-sm leading-relaxed text-[#2C2C2A]">
                    {currentQuestion.kind === 'complete' &&
                    selectedCompleteOption &&
                    !selectedCompleteOption.isCorrect
                      ? `${selectedCompleteOption.feedback} ${currentQuestion.explanation}`
                      : currentQuestion.kind === 'spot' &&
                        selectedSpotOption &&
                        !selectedSpotOption.isCorrect
                      ? `${selectedSpotOption.feedback} ${currentQuestion.explanation}`
                      : currentQuestion.explanation}
                  </p>

                  {currentQuestion.kind === 'rate' && currentQuestion.betterSwapNote && (
                    <p className="mt-2 text-xs font-medium text-[#57554F]">
                      Quick fix: {currentQuestion.betterSwapNote}
                    </p>
                  )}

                  {currentQuestion.kind === 'spot' && currentQuestion.quickFixNote && (
                    <p className="mt-2 text-xs font-medium text-[#57554F]">
                      Quick fix: {currentQuestion.quickFixNote}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Footer Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#ECEAE4] pt-5">
              {isAnswered ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const sandboxOutfit =
                        currentQuestion.kind === 'complete' && winningCompleteOption
                          ? winningCompleteOption.resultOutfit
                          : previewOutfit;
                      onLoadInSandbox(
                        sandboxOutfit,
                        `Quiz: ${currentQuestion.topicTag}`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#D8D5CC] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#1A1A19] transition hover:border-[#1A1A19] hover:bg-white"
                  >
                    <span>Load in Sandbox</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 rounded-full bg-[#1A1A19] px-5 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                  >
                    <span>
                      {hasNextQuestionAfterFeedback
                        ? 'Next Challenge'
                        : 'View Results'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </>
              ) : (
                <p className="text-xs text-[#7A7770]">
                  Progress is saved automatically—switch tabs or categories anytime without
                  losing your spot.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
