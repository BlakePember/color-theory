import { useCallback, useEffect, useState } from 'react';
import {
  GARMENT_COLORS,
  OutfitState,
  getDefaultBeltColor,
  resolveGarmentTypes,
} from './data/colors';
import { applyClosetItemToOutfit, useClosetItems } from './data/closet';
import { cloneOutfitState, useSavedOutfits } from './data/savedOutfits';
import { readSharedOutfitFromLocation } from './data/outfitShare';
import { TOTAL_GARMENT_SILHOUETTES } from './data/garments';
import { FittingRoomFilterId } from './data/fittingRoomGuide';
import { FoldingFilterId } from './data/foldingGuide';
import { GlobalSearchItem } from './data/globalSearchIndex';
import { LaundryFilterId } from './data/laundryGuide';
import { SizingFilterId } from './data/sizingGuide';
import { WatchesFilterId } from './data/watchesGuide';
import { QUIZ_CATEGORIES, QuizCategory } from './engine/quizGenerator';
import { AuthSyncProvider } from './context/AuthSyncContext';
import {
  notifyLocalDataChanged,
  subscribeCloudHydration,
} from './lib/localStoreBus';
import { BrandLogo } from './components/BrandLogo';
import { ColorsTab } from './components/ColorsTab';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { GuideSection, GuideTab } from './components/GuideTab';
import { AppTab, Header } from './components/Header';
import { PrivacyPolicyPage, TermsOfServicePage } from './components/LegalPages';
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

type LegalRoute = 'privacy' | 'terms' | null;

export function getLegalRouteFromLocation(): LegalRoute {
  if (typeof window === 'undefined') return null;
  const path = (window.location.pathname || '').replace(/\/+$/, '').toLowerCase();
  if (path === '/privacy') return 'privacy';
  if (path === '/terms') return 'terms';
  const hash = (window.location.hash || '').replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  if (hash === 'privacy') return 'privacy';
  if (hash === 'terms') return 'terms';
  return null;
}

function AppContent() {
  const [legalRoute, setLegalRoute] = useState<LegalRoute>(
    getLegalRouteFromLocation
  );
  const [activeTab, setActiveTab] = useState<AppTab>('sandbox');
  const [guideSection, setGuideSection] = useState<GuideSection>('color');
  const [foldingInitialFilter, setFoldingInitialFilter] =
    useState<FoldingFilterId>('all');
  const [fittingRoomInitialFilter, setFittingRoomInitialFilter] =
    useState<FittingRoomFilterId>('all');
  const [watchesInitialFilter, setWatchesInitialFilter] =
    useState<WatchesFilterId>('all');
  const [laundryInitialFilter, setLaundryInitialFilter] =
    useState<LaundryFilterId>('all');
  const [sizingInitialFilter, setSizingInitialFilter] =
    useState<SizingFilterId>('all');
  const [guideJumpAnchorId, setGuideJumpAnchorId] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [requestedSandboxView, setRequestedSandboxView] = useState<
    'builder' | 'saved' | 'closet' | 'trip' | null
  >(null);
  const savedOutfits = useSavedOutfits();
  const closetItems = useClosetItems();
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

  const navigateToLegalRoute = useCallback((next: LegalRoute) => {
    setLegalRoute(next);
    if (typeof window !== 'undefined') {
      const targetPath = next === 'privacy' ? '/privacy' : next === 'terms' ? '/terms' : '/';
      if (window.location.pathname !== targetPath) {
        window.history?.pushState?.(null, '', targetPath);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Hydrate Sandbox if user navigates via browser history to a shared ?fit= URL or /privacy /terms
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onLocationChange = () => {
      setLegalRoute(getLegalRouteFromLocation());
      const shared = readSharedOutfitFromLocation();
      if (shared) {
        setOutfit(shared);
        setEditingOutfitId(null);
        setLoadedLabel('Shared Outfit Link');
        setActiveTab('sandbox');
      }
    };
    window.addEventListener('popstate', onLocationChange);
    window.addEventListener('hashchange', onLocationChange);
    return () => {
      window.removeEventListener('popstate', onLocationChange);
      window.removeEventListener('hashchange', onLocationChange);
    };
  }, []);

  useEffect(() => {
    return subscribeCloudHydration(() => {
      setQuizStats(loadQuizStats());
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quizStats));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [quizStats]);

  // Global Cmd+K / Ctrl+K shortcut for Quick Search
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const clearJumpAnchor = useCallback(() => {
    setGuideJumpAnchorId(null);
  }, []);

  const handleHandledSandboxView = useCallback(() => {
    setRequestedSandboxView(null);
  }, []);

  const handleHandledPersonalizeOpen = useCallback(() => {
    setOpenPersonalizeOnMount(false);
  }, []);

  const handleSelectSearchResult = (item: GlobalSearchItem) => {
    const t = item.target;
    if (t.kind === 'guide') {
      setFoldingInitialFilter(t.foldingFilter ?? 'all');
      setFittingRoomInitialFilter(t.fittingRoomFilter ?? 'all');
      setWatchesInitialFilter(t.watchesFilter ?? 'all');
      setLaundryInitialFilter(t.laundryFilter ?? 'all');
      setSizingInitialFilter(t.sizingFilter ?? 'all');
      setGuideSection(t.section);
      setActiveTab('guide');
      if (t.anchorId) {
        setGuideJumpAnchorId(t.anchorId);
      } else {
        setGuideJumpAnchorId(null);
        if (typeof window !== 'undefined') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
      return;
    }

    if (t.kind === 'tab') {
      if (t.tab === 'sandbox' && t.sandboxView) {
        setRequestedSandboxView(t.sandboxView);
      }
      if (t.tab === 'sandbox' && t.openPersonalize) {
        setOpenPersonalizeOnMount(true);
      }
      setActiveTab(t.tab);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }

    if (t.kind === 'saved-outfit') {
      setRequestedSandboxView('builder');
      handleLoadInSandbox(t.outfit.outfit, t.outfit.name);
      return;
    }

    // closet-item: apply directly onto Sandbox outfit
    const nextOutfit = applyClosetItemToOutfit(outfit, t.item);
    setRequestedSandboxView('builder');
    handleLoadInSandbox(nextOutfit, `My Closet: ${t.item.nickname}`);
  };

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
    notifyLocalDataChanged('preferences');
  };

  const handleResetQuizStats = () => {
    setQuizStats(createEmptyQuizStats());
    notifyLocalDataChanged('preferences');
  };

  if (legalRoute === 'privacy') {
    return (
      <PrivacyPolicyPage
        onBackToApp={() => navigateToLegalRoute(null)}
        onNavigateLegal={(page) => navigateToLegalRoute(page)}
      />
    );
  }

  if (legalRoute === 'terms') {
    return (
      <TermsOfServicePage
        onBackToApp={() => navigateToLegalRoute(null)}
        onNavigateLegal={(page) => navigateToLegalRoute(page)}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F4F0] text-[#1A1A19]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        quizStreak={quizStats.streak}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        savedOutfits={savedOutfits}
        closetItems={closetItems}
        onSelectResult={handleSelectSearchResult}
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
            onHandledPersonalizeOpen={handleHandledPersonalizeOpen}
            requestedView={requestedSandboxView}
            onHandledRequestedView={handleHandledSandboxView}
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
            onOpenSizingGuide={() => {
              setSizingInitialFilter('all');
              setGuideSection('sizing');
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
              if (nextSection !== 'folding') setFoldingInitialFilter('all');
              if (nextSection !== 'fitting-room') setFittingRoomInitialFilter('all');
              if (nextSection !== 'watches') setWatchesInitialFilter('all');
              if (nextSection !== 'laundry') setLaundryInitialFilter('all');
              if (nextSection !== 'sizing') setSizingInitialFilter('all');
              setGuideJumpAnchorId(null);
              setGuideSection(nextSection);
            }}
            foldingInitialFilter={foldingInitialFilter}
            fittingRoomInitialFilter={fittingRoomInitialFilter}
            watchesInitialFilter={watchesInitialFilter}
            laundryInitialFilter={laundryInitialFilter}
            sizingInitialFilter={sizingInitialFilter}
            jumpAnchorId={guideJumpAnchorId}
            onClearJumpAnchor={clearJumpAnchor}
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
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            <nav aria-label="Legal" className="flex items-center gap-3.5 text-[11.5px]">
              <a
                href="/privacy"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToLegalRoute('privacy');
                }}
                className="underline decoration-[#CBC7BC] underline-offset-4 transition hover:text-[#1A1A19]"
              >
                Privacy Policy
              </a>
              <span className="text-[#CBC7BC]" aria-hidden="true">
                ·
              </span>
              <a
                href="/terms"
                onClick={(e) => {
                  e.preventDefault();
                  navigateToLegalRoute('terms');
                }}
                className="underline decoration-[#CBC7BC] underline-offset-4 transition hover:text-[#1A1A19]"
              >
                Terms of Service
              </a>
            </nav>
            <span className="hidden text-[#CBC7BC] md:inline" aria-hidden="true">
              |
            </span>
            <span className="font-mono text-[10px] uppercase tracking-[0.11em]">
              MSB // {GARMENT_COLORS.length} Curated Tones + Full HSL •{' '}
              {TOTAL_GARMENT_SILHOUETTES} Silhouettes
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export function App() {
  return (
    <AuthSyncProvider>
      <AppContent />
    </AuthSyncProvider>
  );
}

export default App;
