import { X, BookOpen, Headphones, Mic, ArrowRight } from 'lucide-react';
import type { SkillId } from '../types';
import { TRANSLATIONS, type AppLang } from '../i18n/translations';

interface SkillPlaceholderModalProps {
  lang: AppLang;
  skill: Exclude<SkillId, 'writing'> | null;
  onClose: () => void;
  onGoToWriting: () => void;
}

const SKILL_IMAGES: Record<Exclude<SkillId, 'writing'>, string> = {
  reading: '/src/assets/images/skill_reading_emblem_1796912327321.jpg',
  listening: '/src/assets/images/skill_listening_emblem_1796912326731.jpg',
  speaking: '/src/assets/images/skill_speaking_emblem_1796912328911.jpg',
};

export function SkillPlaceholderModal({
  lang,
  skill,
  onClose,
  onGoToWriting,
}: SkillPlaceholderModalProps) {
  if (!skill) return null;

  const t = TRANSLATIONS[lang].modal;
  const info = t[skill];
  const Icon = skill === 'reading' ? BookOpen : skill === 'listening' ? Headphones : Mic;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="skill-modal-title"
    >
      <div className="arcana-panel max-w-2xl w-full rounded-2xl overflow-hidden">
        <div className="relative h-48 w-full overflow-hidden">
          <img
            src={SKILL_IMAGES[skill]}
            alt={info.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#101728] via-[#101728]/55 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeAria}
            className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-[#0B101D]/80 border border-[#E6C682]/30 text-[#F1EDE4] flex items-center justify-center hover:border-[#E6C682] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="absolute bottom-4 left-6 right-6 flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#E6C682]/15 border border-[#E6C682]/40 flex items-center justify-center text-[#E6C682] shrink-0">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xs text-[#4AC8D8] font-medium">{t.statusTag}</p>
              <h3 id="skill-modal-title" className="font-display text-xl text-[#F1EDE4]">
                {info.title}
              </h3>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <p className="text-sm text-[#A8B3CC] leading-relaxed">{info.subtitle}</p>

          <div className="space-y-3">
            {info.modules.map((mod, i) => (
              <div
                key={mod.name}
                className="arcana-panel-soft rounded-xl p-4 flex items-start gap-3"
              >
                <span className="font-mono-tabular text-xs font-semibold text-[#E6C682] mt-0.5">
                  0{i + 1}.
                </span>
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-[#F1EDE4]">{mod.name}</h4>
                  <p className="text-xs text-[#A8B3CC] leading-relaxed">{mod.detail}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-[#E6C682]/15">
            <button
              type="button"
              onClick={onClose}
              className="arcana-secondary-btn px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
            >
              {t.backHome}
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onGoToWriting();
              }}
              className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
            >
              <span>{t.goWriting}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
