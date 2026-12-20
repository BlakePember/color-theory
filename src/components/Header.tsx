import {
  ArrowLeft,
  BookOpen,
  Compass,
  Palette,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export type AppTab =
  | 'sandbox'
  | 'wheel'
  | 'guide'
  | 'palettes'
  | 'quiz';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  quizStreak: number;
}

const TABS: {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: typeof Shirt;
}[] = [
  { id: 'sandbox', label: 'Sandbox', shortLabel: 'Sandbox', icon: Shirt },
  { id: 'wheel', label: 'Color Wheel', shortLabel: 'Wheel', icon: Compass },
  { id: 'guide', label: 'Style Guide', shortLabel: 'Guide', icon: BookOpen },
  { id: 'palettes', label: 'Palettes', shortLabel: 'Palettes', icon: Palette },
  { id: 'quiz', label: 'Quiz', shortLabel: 'Quiz', icon: Sparkles },
];

export function Header({ activeTab, onSelectTab, quizStreak }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DCDAD1] bg-[#F5F4F0]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-3.5">
        {/* Editorial Blueprint Brand Mark */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <a
              href="https://blakepember.net/"
              title="Back to Blake Pember's Portfolio"
              aria-label="Back to Portfolio"
              className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#DCDAD1] bg-[#ECEAE4]/85 text-[#66645E] transition-colors duration-150 hover:border-[#1A1A19] hover:bg-white hover:text-[#1A1A19] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1A1A19]"
            >
              <ArrowLeft size={15} strokeWidth={1.8} aria-hidden="true" />
            </a>

            <button
              type="button"
              onClick={() => onSelectTab('sandbox')}
              className="group flex items-center gap-3 text-left focus:outline-none"
            >
              <BrandLogo className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-[1.03] sm:h-9 sm:w-9" />
              <div className="flex flex-col">
                <span className="font-serif text-[22px] leading-none tracking-[-0.01em] text-[#1A1A19] sm:text-[25px]">
                  Men&apos;s Style Blueprint
                </span>
                <span className="mt-1 hidden font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#75726B] sm:block">
                  Color, Layering &amp; Fits for Men
                </span>
              </div>
            </button>
          </div>

          {quizStreak > 0 && (
            <button
              type="button"
              onClick={() => onSelectTab('quiz')}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCDAD1] bg-white px-2.5 py-1 font-mono text-[11px] text-[#1A1A19] transition hover:border-[#BDB9AE] lg:hidden"
              title="Current Quiz Streak"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-[#556041]" />
              Streak {quizStreak}
            </button>
          )}
        </div>

        {/* 5-Tab Structured Editorial Navigation (generous mobile padding + smooth horizontal scroll) */}
        <div className="relative w-full min-w-0 lg:w-auto">
          <nav
            aria-label="Primary sections"
            className="scrollbar-none flex min-h-[48px] flex-row flex-nowrap items-center gap-1.5 overflow-x-auto snap-x snap-mandatory whitespace-nowrap rounded-xl border border-[#DCDAD1] bg-[#ECEAE4]/85 px-2.5 py-1.5 sm:justify-between md:gap-2 lg:overflow-visible lg:px-1.5 lg:py-1.5 after:w-4 after:shrink-0 after:content-[''] sm:after:hidden"
          >
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onSelectTab(tab.id)}
                  className={`relative inline-flex min-h-[36px] shrink-0 snap-start items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-medium leading-normal transition-colors md:gap-2 lg:px-3.5 lg:text-[13px] ${
                    isActive
                      ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                      : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                  <span className="hidden leading-normal md:inline">{tab.label}</span>
                  <span className="leading-normal md:hidden">{tab.shortLabel}</span>
                  {tab.id === 'quiz' && quizStreak > 0 && (
                    <span className="ml-0.5 hidden rounded-full bg-[#1A1A19] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#F5F4F0] lg:inline">
                      {quizStreak}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Subtle right-edge fade hint on narrow mobile viewports so scrolled tabs never look clipped */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-px right-px bottom-px w-5 rounded-r-xl bg-gradient-to-l from-[#ECEAE4] to-transparent sm:hidden"
          />
        </div>
      </div>
    </header>
  );
}
