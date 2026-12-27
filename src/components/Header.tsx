import {
  ArrowLeft,
  BookOpen,
  Palette,
  Search,
  Shirt,
  Sparkles,
} from 'lucide-react';
import { AccountMenu } from './AccountMenu';
import { BrandLogo } from './BrandLogo';

export type AppTab =
  | 'sandbox'
  | 'colors'
  | 'guide'
  | 'quiz';

interface HeaderProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  quizStreak: number;
  onOpenSearch?: () => void;
}

const TABS: {
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: typeof Shirt;
}[] = [
  { id: 'sandbox', label: 'Sandbox', shortLabel: 'Sandbox', icon: Shirt },
  { id: 'colors', label: 'Colors', shortLabel: 'Colors', icon: Palette },
  { id: 'guide', label: 'Style Guide', shortLabel: 'Guide', icon: BookOpen },
  { id: 'quiz', label: 'Quiz', shortLabel: 'Quiz', icon: Sparkles },
];

export function Header({
  activeTab,
  onSelectTab,
  quizStreak,
  onOpenSearch,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#DCDAD1] bg-[#F5F4F0]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:py-3.5">
        {/* Editorial Blueprint Brand Mark */}
        <div className="flex min-w-0 items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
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
              className="group flex min-w-0 items-center gap-2.5 text-left focus:outline-none sm:gap-3"
            >
              <BrandLogo className="h-8 w-8 shrink-0 transition-transform duration-200 group-hover:scale-[1.03] sm:h-9 sm:w-9" />
              <div className="flex min-w-0 flex-col">
                <span className="truncate font-serif text-[20px] leading-none tracking-[-0.01em] text-[#1A1A19] sm:text-[25px]">
                  Men&apos;s Style Blueprint
                </span>
                <span className="mt-1 hidden font-mono text-[9.5px] uppercase tracking-[0.14em] text-[#75726B] sm:block">
                  Color, Layering &amp; Fits for Men
                </span>
              </div>
            </button>
          </div>

          {/* Mobile Compact Utility Controls (Search Icon + Quiz Streak + Sign In / Account) */}
          <div className="flex shrink-0 items-center gap-1.5 lg:hidden">
            {onOpenSearch && (
              <button
                type="button"
                onClick={onOpenSearch}
                data-testid="header-search-mobile"
                aria-label="Open quick search"
                title="Search guides, saved outfits & closet"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DCDAD1] bg-white text-[#464540] transition hover:border-[#1A1A19] hover:text-[#1A1A19]"
              >
                <Search className="h-4 w-4" strokeWidth={1.9} />
              </button>
            )}

            {quizStreak > 0 && (
              <button
                type="button"
                onClick={() => onSelectTab('quiz')}
                className="inline-flex items-center gap-1 rounded-full border border-[#DCDAD1] bg-white px-2 py-1 font-mono text-[11px] text-[#1A1A19] transition hover:border-[#BDB9AE]"
                title="Current Quiz Streak"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#556041]" />
                <span>{quizStreak}</span>
              </button>
            )}

            <AccountMenu compact />
          </div>
        </div>

        {/* 4-Tab Structured Editorial Navigation + Desktop Quick Search & Account */}
        <div className="flex w-full min-w-0 items-center gap-2 lg:w-auto">
          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              data-testid="header-search-desktop"
              aria-label="Open quick search (Command K)"
              title="Quick Search (⌘K / Ctrl+K)"
              className="hidden h-[44px] items-center gap-2 rounded-xl border border-[#DCDAD1] bg-white px-3 text-xs font-medium text-[#5E5C56] shadow-[0_1px_2px_rgba(26,26,25,0.03)] transition hover:border-[#1A1A19] hover:text-[#1A1A19] lg:inline-flex"
            >
              <Search className="h-3.5 w-3.5 shrink-0 text-[#7A7770]" strokeWidth={1.9} />
              <span>Search</span>
              <kbd className="rounded-md border border-[#E2E0D8] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] leading-none text-[#7A7770]">
                ⌘K
              </kbd>
            </button>
          )}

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

          <div className="hidden lg:block">
            <AccountMenu />
          </div>
        </div>
      </div>
    </header>
  );
}
