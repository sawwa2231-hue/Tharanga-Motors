import React from 'react';
import { GitCompareArrows, X } from 'lucide-react';
import { TRANSLATIONS } from '../i18n/translations';
import { Language, Vehicle } from '../types/showroom';

interface CompareBarProps {
  items: Vehicle[];
  language: Language;
  onRemove: (id: string) => void;
  onClear: () => void;
  onOpenModal: () => void;
}

export const CompareBar: React.FC<CompareBarProps> = ({
  items,
  language,
  onRemove,
  onClear,
  onOpenModal,
}) => {
  if (items.length === 0) return null;
  const t = TRANSLATIONS[language].compare;

  return (
    <div className="fixed bottom-20 sm:bottom-4 left-1/2 -translate-x-1/2 z-30 w-[calc(100%-1.5rem)] max-w-3xl bg-[#071f47]/95 backdrop-blur-lg border border-blue-400/40 text-white rounded-2xl px-3.5 sm:px-4 py-3 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-2.5 sm:gap-3">
      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 sm:gap-2 min-w-0">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#93c5fd] mr-1">
          <GitCompareArrows className="w-4 h-4 shrink-0" />
          {t.selectedLabel} ({items.length}/3):
        </span>

        {items.map((item) => (
          <span
            key={item.id}
            className="inline-flex items-center gap-1.5 bg-white/10 border border-white/20 rounded-full px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-semibold max-w-full"
          >
            <span className="max-w-[110px] sm:max-w-[140px] truncate">{item.name}</span>
            <button
              type="button"
              onClick={() => onRemove(item.id)}
              aria-label={`Remove ${item.name} from compare`}
              className="text-blue-200 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </span>
        ))}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onClear}
          className="px-3 py-2 text-xs font-bold text-blue-200 hover:text-white cursor-pointer"
        >
          {t.clear}
        </button>
        <button
          type="button"
          onClick={onOpenModal}
          disabled={items.length < 2}
          className="bg-white hover:bg-blue-50 disabled:opacity-50 text-[#0052cc] px-4 py-2 text-xs font-extrabold uppercase tracking-wider rounded-full transition-colors cursor-pointer"
        >
          {t.compareNow}
        </button>
      </div>
    </div>
  );
};
