import { useEffect, useState } from 'react';
import {
  GARMENT_COLORS,
  OutfitState,
  getDefaultBeltColor,
  resolveGarmentTypes,
} from './data/colors';
import { TOTAL_GARMENT_SILHOUETTES } from './data/garments';
import { BrandLogo } from './components/BrandLogo';
import { ColorWheelTab } from './components/ColorWheelTab';
import { GuideSection, GuideTab } from './components/GuideTab';
import { AppTab, Header } from './components/Header';
import { LayeringTab } from './components/LayeringTab';
import { PalettesTab } from './components/PalettesTab';
import { QuizTab } from './components/QuizTab';
import { DEFAULT_SANDBOX_OUTFIT, SandboxTab } from './components/SandboxTab';

interface QuizStats {
  streak: number;
  bestStreak: number;
  totalAnswered: number;
  totalCorrect: number;
}

const STORAGE_KEY = 'mens-style-blueprint-quiz-stats-v1';
const LEGACY_STORAGE_KEY = 'atelier-tone-quiz-stats-v1';

function loadQuizStats(): QuizStats {
  try {
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { streak: 0, bestStreak: 0, totalAnswered: 0, totalCorrect: 0 };
    const parsed = JSON.parse(raw) as Partial<QuizStats>;
    return {
      streak: typeof parsed.streak === 'number' ? parsed.streak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      totalAnswered: typeof parsed.totalAnswered === 'number' ? parsed.totalAnswered : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
    };
  } catch {
    return { streak: 0, bestStreak: 0, totalAnswered: 0, totalCorrect: 0 };
  }
}

export function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('sandbox');
  const [guideSection, setGuideSection] = useState<GuideSection>('color');
  const [outfit, setOutfit] = useState<OutfitState>(DEFAULT_SANDBOX_OUTFIT);
  const [loadedLabel, setLoadedLabel] = useState<string | null>(null);
  const [quizStats, setQuizStats] = useState<QuizStats>(loadQuizStats);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(quizStats));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [quizStats]);

  const handleLoadInSandbox = (nextOutfit: OutfitState, label: string) => {
    const resolved = resolveGarmentTypes(nextOutfit);
    setOutfit((prev) => ({
      ...nextOutfit,
      outerType: resolved.outerType,
      hasMidLayer: Boolean(nextOutfit.hasMidLayer && resolved.midType !== 'none'),
      midType: resolved.midType,
      baseType: resolved.baseType,
      bottomsType: resolved.bottomsType,
      shoesType: resolved.shoesType,
      hasBelt: nextOutfit.hasBelt ?? prev.hasBelt ?? true,
      belt: nextOutfit.belt ?? getDefaultBeltColor(nextOutfit),
      patterns: nextOutfit.patterns ? { ...nextOutfit.patterns } : {},
      accessories: nextOutfit.accessories ? { ...nextOutfit.accessories } : undefined,
    }));
    setLoadedLabel(label);
    setActiveTab('sandbox');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRecordQuizAnswer = (isCorrect: boolean) => {
    setQuizStats((prev) => {
      const nextStreak = isCorrect ? prev.streak + 1 : 0;
      return {
        streak: nextStreak,
        bestStreak: Math.max(prev.bestStreak, nextStreak),
        totalAnswered: prev.totalAnswered + 1,
        totalCorrect: prev.totalCorrect + (isCorrect ? 1 : 0),
      };
    });
  };

  const handleResetQuizStats = () => {
    setQuizStats({ streak: 0, bestStreak: 0, totalAnswered: 0, totalCorrect: 0 });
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
            onClearLoadedLabel={() => setLoadedLabel(null)}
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
            onOpenFormalwearGuide={() => {
              setGuideSection('formalwear');
              setActiveTab('guide');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeTab === 'wheel' && (
          <ColorWheelTab onLoadInSandbox={handleLoadInSandbox} />
        )}

        {activeTab === 'guide' && (
          <GuideTab
            section={guideSection}
            onChangeSection={setGuideSection}
            onLoadInSandbox={handleLoadInSandbox}
          />
        )}

        {activeTab === 'layering' && (
          <LayeringTab onLoadInSandbox={handleLoadInSandbox} />
        )}

        {activeTab === 'palettes' && (
          <PalettesTab onLoadInSandbox={handleLoadInSandbox} />
        )}

        {activeTab === 'quiz' && (
          <QuizTab
            streak={quizStats.streak}
            bestStreak={quizStats.bestStreak}
            totalAnswered={quizStats.totalAnswered}
            totalCorrect={quizStats.totalCorrect}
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
