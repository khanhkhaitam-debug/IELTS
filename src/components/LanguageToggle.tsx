import { Languages } from 'lucide-react';
import type { AppLang } from '../i18n/translations';

interface LanguageToggleProps {
  lang: AppLang;
  onChange: (lang: AppLang) => void;
}

export function LanguageToggle({ lang, onChange }: LanguageToggleProps) {
  return (
    <div
      role="group"
      aria-label={lang === 'vi' ? 'Chọn ngôn ngữ giao diện' : 'Select interface language'}
      className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0E1526]/95 border border-[#E6C682]/30 shadow-sm shrink-0"
    >
      <span className="px-2 text-[#E6C682] flex items-center" aria-hidden="true">
        <Languages className="w-3.5 h-3.5" />
      </span>
      <button
        type="button"
        onClick={() => onChange('vi')}
        aria-pressed={lang === 'vi'}
        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
          lang === 'vi'
            ? 'bg-[#E6C682] text-[#16120A]'
            : 'text-[#CBD5E1] hover:text-[#F1EDE4]'
        }`}
      >
        Tiếng Việt
      </button>
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={lang === 'en'}
        className={`px-2.5 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
          lang === 'en'
            ? 'bg-[#E6C682] text-[#16120A]'
            : 'text-[#CBD5E1] hover:text-[#F1EDE4]'
        }`}
      >
        English
      </button>
    </div>
  );
}
