import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  Bookmark,
  CornerDownLeft,
  Search,
  Shirt,
  Sparkles,
  X,
} from 'lucide-react';
import { ClosetItem } from '../data/closet';
import {
  GlobalSearchItem,
  POPULAR_SEARCH_CHIPS,
  SearchResultGroup,
  searchGlobalCatalog,
} from '../data/globalSearchIndex';
import { SavedOutfit } from '../data/savedOutfits';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  savedOutfits: SavedOutfit[];
  closetItems: ClosetItem[];
  onSelectResult: (item: GlobalSearchItem) => void;
}

const GROUP_ORDER: SearchResultGroup[] = [
  'Saved Outfits',
  'My Closet',
  'Style Guide · Tailoring & Details',
  'Style Guide · Foundations',
  'Style Guide · Personal Style',
  'Style Guide · Care',
  'Tools & Studio',
];

function groupIcon(group: SearchResultGroup) {
  if (group === 'Saved Outfits') return Bookmark;
  if (group === 'My Closet') return Shirt;
  if (group === 'Tools & Studio') return Sparkles;
  return BookOpen;
}

export function GlobalSearchModal({
  isOpen,
  onClose,
  savedOutfits,
  closetItems,
  onSelectResult,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    const id = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 10);
    return () => window.clearTimeout(id);
  }, [isOpen]);

  const rawResults = useMemo(
    () => searchGlobalCatalog(query, savedOutfits, closetItems),
    [query, savedOutfits, closetItems]
  );

  // Organize into stable ordered groups and build a matching flat list for keyboard nav
  const { grouped, flatResults } = useMemo(() => {
    const byGroup = new Map<SearchResultGroup, GlobalSearchItem[]>();
    for (const item of rawResults) {
      const arr = byGroup.get(item.group) ?? [];
      arr.push(item);
      byGroup.set(item.group, arr);
    }
    const orderedGroups: { group: SearchResultGroup; items: GlobalSearchItem[] }[] = [];
    const flat: GlobalSearchItem[] = [];
    for (const g of GROUP_ORDER) {
      const list = byGroup.get(g);
      if (list && list.length > 0) {
        orderedGroups.push({ group: g, items: list });
        flat.push(...list);
      }
    }
    return { grouped: orderedGroups, flatResults: flat };
  }, [rawResults]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Keep highlighted row scrolled into view on arrow-key nav
  useEffect(() => {
    if (!isOpen || !listRef.current) return;
    const el = listRef.current.querySelector<HTMLElement>(
      `[data-search-idx="${activeIndex}"]`
    );
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [activeIndex, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (flatResults.length > 0) {
          setActiveIndex((prev) => (prev + 1) % flatResults.length);
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (flatResults.length > 0) {
          setActiveIndex(
            (prev) => (prev - 1 + flatResults.length) % flatResults.length
          );
        }
      } else if (e.key === 'Enter') {
        if (flatResults[activeIndex]) {
          e.preventDefault();
          onSelectResult(flatResults[activeIndex]);
          onClose();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, flatResults, activeIndex, onClose, onSelectResult]);

  if (!isOpen) return null;

  let runningIdx = 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-[#1A1A19]/45 px-3 pt-12 pb-6 backdrop-blur-[2px] sm:pt-20"
      role="dialog"
      aria-modal="true"
      aria-label="Global Quick Search"
      data-testid="global-search-modal"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[82vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#D8D5CC] bg-[#FAF9F6] shadow-[0_24px_60px_rgba(26,26,25,0.22)]">
        {/* Search Input Header */}
        <div className="flex items-center gap-3 border-b border-[#E2E0D8] bg-white px-4 py-3.5">
          <Search className="h-4.5 w-4.5 shrink-0 text-[#7A7770]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Style Guide, stain fixes, watch sizing, Saved Outfits, My Closet…"
            aria-label="Search Men's Style Blueprint"
            className="w-full bg-transparent text-sm text-[#1A1A19] placeholder:text-[#9A968D] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="rounded-lg p-1 text-[#7A7770] transition hover:bg-[#ECEAE4] hover:text-[#1A1A19]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="hidden rounded-md border border-[#DCDAD1] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[10px] text-[#66645E] transition hover:border-[#1A1A19] hover:text-[#1A1A19] sm:inline-block"
          >
            ESC
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-lg p-1 text-[#66645E] hover:bg-[#ECEAE4] hover:text-[#1A1A19] sm:hidden"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Popular Search Chips (when empty) */}
        {!query.trim() && (
          <div className="border-b border-[#ECEAE4] bg-white/80 px-4 py-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[9.5px] uppercase tracking-[0.11em] text-[#7A7770]">
                Popular:
              </span>
              {POPULAR_SEARCH_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => {
                    setQuery(chip);
                    inputRef.current?.focus();
                  }}
                  className="rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#464540] transition hover:border-[#1A1A19] hover:bg-white hover:text-[#1A1A19]"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Results Body */}
        <div
          ref={listRef}
          className="flex-1 space-y-4 overflow-y-auto px-3 py-3"
        >
          {grouped.length === 0 ? (
            <div className="rounded-xl border border-dashed border-[#D8D5CC] bg-white px-5 py-10 text-center">
              <p className="font-serif text-lg text-[#1A1A19]">
                No matches for &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-[#66645E]">
                Try searching for a fabric (cashmere, linen), stain (oil stain), dress code (black tie), watch style (dive watch), or a saved outfit name.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-1.5">
                {POPULAR_SEARCH_CHIPS.map((chip) => (
                  <button
                    key={`empty-${chip}`}
                    type="button"
                    onClick={() => setQuery(chip)}
                    className="rounded-full border border-[#DCDAD1] bg-[#FAF9F6] px-3 py-1 text-xs font-medium text-[#1A1A19] hover:border-[#1A1A19]"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            grouped.map(({ group, items }) => {
              const Icon = groupIcon(group);
              return (
                <div key={group} className="space-y-1">
                  <div className="flex items-center gap-1.5 px-2 font-mono text-[10px] font-semibold uppercase tracking-[0.11em] text-[#7A7770]">
                    <Icon className="h-3 w-3" />
                    <span>{group}</span>
                  </div>

                  <div className="space-y-1">
                    {items.map((item) => {
                      const idx = runningIdx++;
                      const isHighlighted = idx === activeIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          data-search-idx={idx}
                          data-search-result={item.id}
                          onMouseEnter={() => setActiveIndex(idx)}
                          onClick={() => {
                            onSelectResult(item);
                            onClose();
                          }}
                          className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2.5 text-left transition ${
                            isHighlighted
                              ? 'border-[#1A1A19] bg-white shadow-[0_2px_8px_rgba(26,26,25,0.06)]'
                              : 'border-transparent bg-transparent hover:bg-white/75'
                          }`}
                        >
                          <div className="flex min-w-0 items-start gap-2.5">
                            {item.swatchHex ? (
                              <span
                                className="mt-0.5 h-4 w-4 shrink-0 rounded-md border border-black/15"
                                style={{ backgroundColor: item.swatchHex }}
                              />
                            ) : (
                              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#9A968D]" />
                            )}
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-semibold text-[#1A1A19] sm:text-[13px]">
                                  {item.title}
                                </span>
                                <span className="rounded-full border border-[#E6E4DD] bg-[#FAF9F6] px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-[#66645E]">
                                  {item.categoryBadge}
                                </span>
                              </div>
                              <p className="mt-0.5 line-clamp-1 text-[11.5px] text-[#66645E]">
                                {item.snippet}
                              </p>
                            </div>
                          </div>

                          <span
                            className={`shrink-0 transition ${
                              isHighlighted
                                ? 'text-[#1A1A19]'
                                : 'text-[#A8A49B]'
                            }`}
                          >
                            {isHighlighted ? (
                              <CornerDownLeft className="h-3.5 w-3.5" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Subtle Keyboard Hint Footer */}
        <div className="hidden items-center justify-between border-t border-[#E2E0D8] bg-white px-4 py-2 font-mono text-[10px] text-[#7A7770] sm:flex">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Jump / Load</span>
            <span>ESC Close</span>
          </div>
          <span>
            {flatResults.length}{' '}
            {flatResults.length === 1 ? 'result' : 'results'}
          </span>
        </div>
      </div>
    </div>
  );
}
