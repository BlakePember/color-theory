import { useState } from 'react';
import { Compass, Palette } from 'lucide-react';
import { OutfitState } from '../data/colors';
import { ColorWheelTab } from './ColorWheelTab';
import { PalettesTab } from './PalettesTab';

export type ColorsSubTab = 'wheel' | 'palettes';

interface ColorsTabProps {
  onLoadInSandbox: (outfit: OutfitState, label: string) => void;
  initialSubTab?: ColorsSubTab;
}

const SUB_TABS: {
  id: ColorsSubTab;
  label: string;
  description: string;
  icon: typeof Compass;
}[] = [
  {
    id: 'wheel',
    label: 'Color Wheel',
    description: 'Primary, secondary & harmony rules',
    icon: Compass,
  },
  {
    id: 'palettes',
    label: 'Curated Palettes',
    description: 'Ready-to-wear outfit color formulas',
    icon: Palette,
  },
];

export function ColorsTab({
  onLoadInSandbox,
  initialSubTab = 'wheel',
}: ColorsTabProps) {
  const [subTab, setSubTab] = useState<ColorsSubTab>(initialSubTab);

  return (
    <div className="space-y-6">
      {/* Unified Colors Sub-Tab Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DFDDD5] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(26,26,25,0.03)] sm:px-5">
        <div
          role="tablist"
          aria-label="Colors sections"
          className="inline-flex rounded-xl border border-[#DCDAD1] bg-[#ECEAE4]/85 p-1"
        >
          {SUB_TABS.map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                aria-selected={active}
                type="button"
                onClick={() => setSubTab(item.id)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition sm:px-4 sm:text-[13px] ${
                  active
                    ? 'border border-[#E2E0D8] bg-white text-[#1A1A19] shadow-[0_1px_2px_rgba(26,26,25,0.06)]'
                    : 'border border-transparent text-[#66645E] hover:text-[#1A1A19]'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[10.5px] uppercase tracking-[0.11em] text-[#7A7770]">
          {SUB_TABS.find((t) => t.id === subTab)?.description}
        </span>
      </div>

      {subTab === 'wheel' ? (
        <ColorWheelTab onLoadInSandbox={onLoadInSandbox} />
      ) : (
        <PalettesTab onLoadInSandbox={onLoadInSandbox} />
      )}
    </div>
  );
}
