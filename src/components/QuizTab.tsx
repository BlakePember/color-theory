import { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  XCircle,
} from 'lucide-react';
import { OutfitState, SLOT_LABELS, getColor } from '../data/colors';
import { QuizMode, QuizQuestion, buildQuizDeck } from '../engine/quizGenerator';
import { OutfitSilhouette } from './OutfitSilhouette';

interface QuizTabProps {
  streak: number;
  bestStreak: number;
  onRecordAnswer: (isCorrect: boolean) => void;
  onResetStats: () => void;
  totalAnswered: number;
  totalCorrect: number;
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
}

const MODES: { id: QuizMode; label: string }[] = [
  { id: 'mix', label: 'Mixed Practice' },
  { id: 'rate', label: 'Works vs. Swap' },
  { id: 'pick', label: 'Pick the Match' },
];

export function QuizTab({
  streak,
  bestStreak,
  onRecordAnswer,
  onResetStats,
  totalAnswered,
  totalCorrect,
  onLoadInSandbox,
}: QuizTabProps) {
  const [mode, setMode] = useState<QuizMode>('mix');
  const [deck, setDeck] = useState<QuizQuestion[]>(() => buildQuizDeck('mix'));
  const [index, setIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);

  const currentQuestion = deck[index];
  const isAnswered = selectedAnswer !== null;

  const accuracy =
    totalAnswered > 0 ? Math.round((totalCorrect / totalAnswered) * 100) : 0;

  const handleModeChange = (nextMode: QuizMode) => {
    setMode(nextMode);
    setDeck(buildQuizDeck(nextMode));
    setIndex(0);
    setSelectedAnswer(null);
  };

  const handleNext = useCallback(() => {
    setSelectedAnswer(null);
    if (index + 1 >= deck.length) {
      setDeck(buildQuizDeck(mode));
      setIndex(0);
    } else {
      setIndex((i) => i + 1);
    }
  }, [index, deck.length, mode]);

  // Allow Enter / Space to advance cleanly after answering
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

  const handleRateChoice = (choice: 'works' | 'swap') => {
    if (isAnswered || currentQuestion.kind !== 'rate') return;
    setSelectedAnswer(choice);
    onRecordAnswer(choice === currentQuestion.correctAnswer);
  };

  const handlePickChoice = (colorId: string) => {
    if (isAnswered || currentQuestion.kind !== 'pick') return;
    const option = currentQuestion.options.find((o) => o.colorId === colorId);
    if (!option) return;
    setSelectedAnswer(colorId);
    onRecordAnswer(option.isCorrect);
  };

  // Compute displayed outfit for SVG silhouette
  const previewOutfit: OutfitState =
    currentQuestion.kind === 'rate'
      ? currentQuestion.outfit
      : isAnswered
      ? {
          ...currentQuestion.baseOutfit,
          [currentQuestion.missingSlot]: selectedAnswer,
        }
      : currentQuestion.baseOutfit;

  const missingSlot =
    currentQuestion.kind === 'pick' && !isAnswered
      ? currentQuestion.missingSlot
      : null;

  const isCorrectAnswer =
    currentQuestion.kind === 'rate'
      ? selectedAnswer === currentQuestion.correctAnswer
      : Boolean(
          currentQuestion.options.find((o) => o.colorId === selectedAnswer)?.isCorrect
        );

  const selectedPickOption =
    currentQuestion.kind === 'pick' && selectedAnswer
      ? currentQuestion.options.find((o) => o.colorId === selectedAnswer)
      : null;

  const winningPickOption =
    currentQuestion.kind === 'pick'
      ? currentQuestion.options.find((o) => o.isCorrect)
      : null;

  return (
    <div className="space-y-6">
      {/* Header & Stats Strip */}
      <div className="flex flex-col justify-between gap-4 border-b border-[#E2E0D8] pb-5 md:flex-row md:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#7A7770]">
            06 / Train Your Eye
          </p>
          <h1 className="mt-1 font-serif text-3xl tracking-[-0.01em] text-[#1A1A19] sm:text-4xl">
            Build real color intuition in 10 seconds a round.
          </h1>
        </div>

        {/* Mode Switcher */}
        <div className="flex flex-wrap gap-1.5">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeChange(m.id)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition ${
                mode === m.id
                  ? 'bg-[#1A1A19] text-[#F5F4F0]'
                  : 'border border-[#E2E0D8] bg-white text-[#5E5C56] hover:border-[#BDB9AE] hover:text-[#1A1A19]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Streak Metrics Bar */}
      <div className="grid grid-cols-3 gap-3 sm:max-w-lg">
        <div className="rounded-xl border border-[#E2E0D8] bg-white px-4 py-3">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
            <Flame className="h-3.5 w-3.5 text-[#B55A3B]" />
            <span>Streak</span>
          </div>
          <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
            {streak}
          </div>
        </div>

        <div className="rounded-xl border border-[#E2E0D8] bg-white px-4 py-3">
          <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
            <Trophy className="h-3.5 w-3.5 text-[#9A742B]" />
            <span>Best</span>
          </div>
          <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
            {bestStreak}
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-[#E2E0D8] bg-white px-4 py-3">
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#7A7770]">
              Accuracy
            </div>
            <div className="mt-1 font-serif text-2xl leading-none text-[#1A1A19]">
              {totalAnswered > 0 ? `${accuracy}%` : '—'}
            </div>
          </div>
          {totalAnswered > 0 && (
            <button
              type="button"
              onClick={onResetStats}
              title="Reset quiz stats"
              className="rounded-lg p-1.5 text-[#9B978D] hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Quiz Arena */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Live 3-Piece Outfit Card */}
        <div className="rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7A7770]">
              {currentQuestion.kind === 'rate'
                ? 'Outfit Check • 3-Piece Combo'
                : `Complete the Look • Missing ${SLOT_LABELS[currentQuestion.missingSlot]}`}
            </span>
            <span className="font-mono text-[10px] text-[#8A8780]">
              #{index + 1} / {deck.length}
            </span>
          </div>

          <div className="blueprint-grid relative mt-4 flex flex-col items-center rounded-xl border border-[#DFDDD5] px-4 py-6">
            <span className="pointer-events-none absolute top-2 left-2 h-2 w-2 border-t border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute top-2 right-2 h-2 w-2 border-t border-r border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 left-2 h-2 w-2 border-b border-l border-[#C7C4B9]" />
            <span className="pointer-events-none absolute bottom-2 right-2 h-2 w-2 border-b border-r border-[#C7C4B9]" />
            <OutfitSilhouette
              outfit={previewOutfit}
              missingSlot={missingSlot}
              size="md"
            />
          </div>

          {/* Swatch Chips Below Silhouette */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(['top', 'bottoms', 'shoes'] as const).map((slot) => {
              const isHidden = missingSlot === slot;
              const color = getColor(previewOutfit[slot]);
              return (
                <div
                  key={slot}
                  className={`rounded-lg border px-2.5 py-2 text-center ${
                    isHidden
                      ? 'border-dashed border-[#B5B1A6] bg-[#FAF9F6]'
                      : 'border-[#ECEAE4] bg-[#FAF9F6]'
                  }`}
                >
                  <div className="font-mono text-[9px] uppercase tracking-[0.09em] text-[#8A8780]">
                    {SLOT_LABELS[slot]}
                  </div>
                  <div className="mt-1 flex items-center justify-center gap-1.5">
                    {!isHidden && (
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-black/15"
                        style={{ backgroundColor: color.hex }}
                      />
                    )}
                    <span className="truncate text-xs font-medium text-[#1A1A19]">
                      {isHidden ? 'Pick one' : color.shortName}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Question Controls & Instant Feedback */}
        <div className="flex flex-col justify-between rounded-2xl border border-[#E2E0D8] bg-white p-5 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:p-7 lg:col-span-7">
          <div>
            <span className="inline-flex rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-3 py-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[#5E5C56]">
              {currentQuestion.kind === 'rate' ? 'Rate This Combo' : 'Choose the Best Match'}
            </span>

            <h2 className="mt-4 font-serif text-2xl leading-snug text-[#1A1A19] sm:text-3xl">
              {currentQuestion.prompt}
            </h2>

            {/* RATE QUESTION BUTTONS */}
            {currentQuestion.kind === 'rate' && (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {(
                  [
                    {
                      id: 'works',
                      title: 'Works Well',
                      desc: 'Balanced neutrals, tones, and contrast',
                      Icon: ThumbsUp,
                    },
                    {
                      id: 'swap',
                      title: 'Needs a Swap',
                      desc: 'Clashing undertones, muddle, or too busy',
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

            {/* PICK QUESTION OPTIONS */}
            {currentQuestion.kind === 'pick' && (
              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {currentQuestion.options.map((opt) => {
                  const color = getColor(opt.colorId);
                  const chosen = selectedAnswer === opt.colorId;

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
                      key={opt.colorId}
                      type="button"
                      disabled={isAnswered}
                      onClick={() => handlePickChoice(opt.colorId)}
                      className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${style}`}
                    >
                      <div
                        className="h-12 w-full rounded-lg border border-black/10"
                        style={{ backgroundColor: color.hex }}
                      />
                      <div className="mt-3 flex w-full items-center justify-between gap-1">
                        <span className="text-sm font-semibold text-[#1A1A19]">
                          {color.shortName}
                        </span>
                        {isAnswered && opt.isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#3B6241]" />
                        )}
                        {isAnswered && chosen && !opt.isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-[#A13B43]" />
                        )}
                      </div>
                      <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.08em] text-[#7A7770]">
                        {color.undertone} •{' '}
                        {color.neutralTier === 'accent' ? 'Accent' : 'Neutral'}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Instant One-Sentence Educational Feedback */}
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
                        {currentQuestion.kind === 'pick' && winningPickOption
                          ? ` — ${getColor(winningPickOption.colorId).name} is the cleanest match.`
                          : '.'}
                      </span>
                    </>
                  )}
                </div>

                <p className="mt-1.5 text-sm leading-relaxed text-[#2C2C2A]">
                  {currentQuestion.kind === 'pick' &&
                  selectedPickOption &&
                  !selectedPickOption.isCorrect
                    ? `${selectedPickOption.feedback} ${currentQuestion.explanation}`
                    : currentQuestion.explanation}
                </p>

                {currentQuestion.kind === 'rate' && currentQuestion.betterSwapNote && (
                  <p className="mt-2 text-xs font-medium text-[#57554F]">
                    Quick fix: {currentQuestion.betterSwapNote}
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
                      currentQuestion.kind === 'pick' && winningPickOption
                        ? {
                            ...currentQuestion.baseOutfit,
                            [currentQuestion.missingSlot]: winningPickOption.colorId,
                          }
                        : previewOutfit;
                    onLoadInSandbox(sandboxOutfit, 'Quiz Outfit');
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#5E5C56] hover:text-[#1A1A19]"
                >
                  <span>Inspect in Sandbox</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-[#1A1A19] px-5 py-2.5 text-xs font-medium text-[#F5F4F0] transition hover:bg-[#333330]"
                >
                  <span>Next Challenge</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </>
            ) : (
              <p className="text-xs text-[#7A7770]">
                Choose an answer above to reveal the fashion rule and update your streak.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
