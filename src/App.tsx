import { useEffect, useState } from 'react';
import {
  GARMENT_COLORS,
  OutfitState,
  getDefaultBeltColor,
  resolveGarmentTypes,
} from './data/colors';
import { cloneOutfitState } from './data/savedOutfits';
import { readSharedOutfitFromLocation } from './data/outfitShare';
import { TOTAL_GARMENT_SILHOUETTES } from './data/garments';
import { FoldingFilterId } from './data/foldingGuide';
import { QUIZ_CATEGORIES, QuizCategory } from './engine/quizGenerator';
import { BrandLogo } from './components/BrandLogo';
import { ColorsTab } from './components/ColorsTab';
import { GuideSection, GuideTab } from './components/GuideTab';
import { AppTab, Header } from './components/Header';
import { QuizTab } from './components/QuizTab';
import { DEFAULT_SANDBOX_OUTFIT, SandboxTab } from './components/SandboxTab';

export interface CategoryStat {
  answered: number;
  correct: number;
}

export type CategoryStatsMap = Record<QuizCategory, CategoryStat>;

interface QuizStats {
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
  byCategory: CategoryStatsMap;
}

const STORAGE_KEY = 'mens-style-blueprint-quiz-stats-v1';
const LEGACY_STORAGE_KEY = 'atelier-tone-quiz-stats-v1';

function createEmptyCategoryStats(): CategoryStatsMap {
  return {
    color: { answered: 0, correct: 0 },
    layering: { answered: 0, correct: 0 },
    patterns: { answered: 0, correct: 0 },
    accessories: { answered: 0, correct: 0 },
    formalwear: { answered: 0, correct: 0 },
  };
}

function createEmptyQuizStats(): QuizStats {
  return {
    streak: 0,
    bestStreak: 0,
    totalAnswered: 0,
    totalCorrect: 0,
    byCategory: createEmptyCategoryStats(),
  };
}

function loadQuizStats(): QuizStats {
  if (typeof window === 'undefined') return createEmptyQuizStats();
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return createEmptyQuizStats();
    const parsed = JSON.parse(raw) as Partial<QuizStats>;
    const byCategory = createEmptyCategoryStats();
    if (parsed.byCategory && typeof parsed.byCategory === 'object') {
      for (const cat of QUIZ_CATEGORIES) {
        const entry = (parsed.byCategory as Record<string, Partial<CategoryStat>>)[cat.id];
        if (entry) {
          byCategory[cat.id] = {
            answered: typeof entry.answered === 'number' ? entry.answered : 0,
            correct: typeof entry.correct === 'number' ? entry.correct : 0,
          };
        }
      }
    }
    return {
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      byCategory,
    };
  } catch {
    return createEmptyQuizStats();
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('sandbox');
  const [guideSection, setGuideSection] = useState<GuideSection>('color');
  const [foldingInitialFilter, setFoldingInitialFilter] =
    useState<FoldingFilterId>('all');
  const [initialShared] = useState<OutfitState | null>(() =>
    readSharedOutfitFromLocation()
  );
  const [outfit, setOutfit] = useState<OutfitState>(
    () => initialShared ?? DEFAULT_SANDBOX_OUTFIT
  );
  const [loadedLabel, setLoadedLabel] = useState<string | null>(
    () => (initialShared ? 'Shared Outfit Link' : null)
  );
  const [editingOutfitId, setEditingOutfitId] = useState<string | null>(null);
  const [openPersonalizeOnMount, setOpenPersonalizeOnMount] = useState(false);
  const [quizStats, setQuizStats] = useState<QuizStats>(loadQuizStats);

  // Hydrate Sandbox if user navigates via browser history to a shared ?fit= URL
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPopState = () => {
      const shared = readSharedOutfitFromLocation();
      if (shared) {
        setOutfit(shared);
        setEditingOutfitId(null);
        setLoadedLabel('Shared Outfit Link');
        setActiveTab('sandbox');
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quizStats));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [quizStats]);

  const handleLoadInSandbox = (nextOutfit: OutfitState, label: string) => {
    const resolved = resolveGarmentTypes(nextOutfit);
    setOutfit((prev) => {
      const merged: OutfitState = {
        ...nextOutfit,
        outerType: resolved.outerType,
        hasMidLayer: Boolean(nextOutfit.hasMidLayer && resolved.midType !== 'none'),
        midType: resolved.midType,
        baseType: resolved.baseType,
        bottomsType: resolved.bottomsType,
        shoesType: resolved.shoesType,
        hasBelt: nextOutfit.hasBelt ?? prev.hasBelt ?? true,
        belt: nextOutfit.belt ?? getDefaultBeltColor(nextOutfit),
      };
      return cloneOutfitState(merged);
    });
    setEditingOutfitId(null);
    setLoadedLabel(label);
    setActiveTab('sandbox');
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRecordQuizAnswer = (category: QuizCategory, isCorrect: boolean) => {
    setQuizStats((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      const prevCat = prev.byCategory[category] ?? { answered: 0, correct: 0 };
      return {
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
        byCategory: {
          ...prev.byCategory,
          [category]: {
            answered: prevCat.answered + 1,
            correct: prevCat.correct + (isCorrect ? 1 : 0),
          },
        },
      };
    });
  };

  const handleResetQuizStats = () => {
    setQuizStats(createEmptyQuizStats());
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4F0] text-[#1A1A19]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        quizStreak={quizStats.streak}
      />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-6 sm:py-10">
        {activeTab === 'sandbox' && (
          <SandboxTab
            outfit={outfit}
            onChangeOutfit={setOutfit}
            loadedLabel={loadedLabel}
            onSetLoadedLabel={setLoadedLabel}
            onClearLoadedLabel={() => setLoadedLabel(null)}
            editingOutfitId={editingOutfitId}
            onSetEditingOutfitId={setEditingOutfitId}
            initialPersonalizeOpen={openPersonalizeOnMount}
            onOpenPatternGuide={() => {
              setGuideSection('patterns');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenAccessoryGuide={() => {
              setGuideSection('accessories');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenTieKnotsGuide={() => {
              setGuideSection('knots');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenFormalwearGuide={() => {
              setGuideSection('formalwear');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenFitGuide={() => {
              setGuideSection('fits');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenEyewearGuide={() => {
              setGuideSection('eyewear');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenFabricsGuide={() => {
              setGuideSection('fabrics');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenLaundryGuide={() => {
              setGuideSection('laundry');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenPackingGuide={() => {
              setFoldingInitialFilter('travel-packing');
              setGuideSection('folding');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenGroomingGuide={() => {
              setGuideSection('grooming');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'colors' && (
          <ColorsTab onLoadInSandbox={handleLoadInSandbox} />
        )}

        {activeTab === 'guide' && (
          <GuideTab
            section={guideSection}
            onChangeSection={(nextSection) => {
              if (nextSection !== 'folding') {
                setFoldingInitialFilter('all');
              }
              setGuideSection(nextSection);
            }}
            foldingInitialFilter={foldingInitialFilter}
            onLoadInSandbox={handleLoadInSandbox}
            onOpenPersonalizeInSandbox={() => {
              setOpenPersonalizeOnMount(true);
              setActiveTab('sandbox');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizTab
            streak={quizStats.streak}
            bestStreak={quizStats.bestStreak}
            totalAnswered={quizStats.totalAnswered}
            totalCorrect={quizStats.totalCorrect}
            categoryStats={quizStats.byCategory}
            onRecordAnswer={handleRecordQuizAnswer}
            onResetStats={handleResetQuizStats}
            onLoadInSandbox={handleLoadInSandbox}
          />
        )}
      </main>

      <footer className="border-t border-[#DCDAD1] bg-[#F5F4F0] py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-xs text-[#75726B] sm:flex-row sm:px-6">
          <div className="flex items-center gap-2.5">
            <BrandLogo className="h-5 w-5 shrink-0" />
            <span className="font-serif text-base text-[#1A1A19]">
              Men&apos;s Style Blueprint
            </span>
            <span className="hidden sm:inline">—</span>
            <span className="hidden sm:inline">Color, Layering &amp; Fits for Men</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.11em]">
            MSB // {GARMENT_COLORS.length} Curated Tones + Full HSL •{' '}
            {TOTAL_GARMENT_SILHOUETTES} Silhouettes
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
