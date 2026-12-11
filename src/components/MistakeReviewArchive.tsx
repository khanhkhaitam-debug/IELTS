import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  BookMarked,
  RotateCcw,
  Send,
  Trash2,
  AlertCircle,
  Loader2,
  Sparkles,
} from 'lucide-react';
import type { MistakeItem, MasteryStatus } from '../types';
import { playChime } from '../utils/soundFx';
import { TRANSLATIONS, type AppLang } from '../i18n/translations';
import { LanguageToggle } from './LanguageToggle';

interface MistakeReviewArchiveProps {
  lang: AppLang;
  onChangeLang?: (lang: AppLang) => void;
  mistakes: MistakeItem[];
  isSignedIn: boolean;
  onSignIn: () => void;
  onToggleMastery: (mistakeId: string, nextStatus: MasteryStatus) => Promise<void>;
  onDeleteMistake: (mistakeId: string) => Promise<void>;
  onPracticePassed: (mistakeId: string) => Promise<void>;
  compact?: boolean;
  onOpenFullArchive?: () => void;
}

interface PracticeState {
  attempt: string;
  loading: boolean;
  result: {
    passed: boolean;
    feedbackVi: string;
    suggestedSentence: string;
  } | null;
  error: string | null;
}

export function MistakeReviewArchive({
  lang,
  onChangeLang,
  mistakes,
  isSignedIn,
  onSignIn,
  onToggleMastery,
  onDeleteMistake,
  onPracticePassed,
  compact = false,
  onOpenFullArchive,
}: MistakeReviewArchiveProps) {
  const t = TRANSLATIONS[lang].mistakes;
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'needs_review' | 'mastered'>('all');
  const [activeDrillId, setActiveDrillId] = useState<string | null>(null);
  const [practiceMap, setPracticeMap] = useState<Record<string, PracticeState>>({});

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    mistakes.forEach((m) => {
      counts.set(m.category, (counts.get(m.category) || 0) + m.occurrenceCount);
    });
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [mistakes]);

  const filtered = useMemo(() => {
    return mistakes.filter((m) => {
      if (selectedCategory !== 'all' && m.category !== selectedCategory) return false;
      if (statusFilter !== 'all' && m.masteryStatus !== statusFilter) return false;
      return true;
    });
  }, [mistakes, selectedCategory, statusFilter]);

  const visibleItems = compact ? filtered.slice(0, 4) : filtered;
  const needsReviewCount = mistakes.filter((m) => m.masteryStatus === 'needs_review').length;
  const masteredCount = mistakes.filter((m) => m.masteryStatus === 'mastered').length;

  async function handleRunPractice(item: MistakeItem) {
    const current = practiceMap[item.id];
    const attempt = current?.attempt?.trim() || '';
    if (!attempt) return;

    setPracticeMap((prev) => ({
      ...prev,
      [item.id]: { attempt, loading: true, result: null, error: null },
    }));

    try {
      const res = await fetch('/api/mistakes/practice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: item.category,
          subTopic: item.subTopic,
          vietnameseSource: item.vietnameseSource,
          correctedEnglish: item.correctedEnglish,
          userPracticeAttempt: attempt,
          uiLang: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          data.error ||
            (lang === 'en' ? 'Unable to evaluate practice.' : 'Không thể kiểm tra câu ôn tập.'),
        );
      }

      setPracticeMap((prev) => ({
        ...prev,
        [item.id]: { attempt, loading: false, result: data, error: null },
      }));

      if (data.passed) {
        playChime('victory');
        await onPracticePassed(item.id);
      }
    } catch (err) {
      setPracticeMap((prev) => ({
        ...prev,
        [item.id]: {
          attempt,
          loading: false,
          result: null,
          error:
            err instanceof Error
              ? err.message
              : lang === 'en'
                ? 'Server connection error.'
                : 'Lỗi kết nối máy chủ.',
        },
      }));
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs text-[#4AC8D8] font-medium">{t.eyebrow}</p>
          <h2 className="font-display text-2xl sm:text-3xl text-[#F1EDE4]">{t.title}</h2>
          <p className="text-sm text-[#A8B3CC] max-w-2xl">{t.subtitle}</p>
        </div>

        <div className="flex items-center gap-3">
          {!compact && onChangeLang && (
            <LanguageToggle lang={lang} onChange={onChangeLang} />
          )}
          {compact && onOpenFullArchive && mistakes.length > 0 && (
            <button
              type="button"
              onClick={onOpenFullArchive}
              className="arcana-secondary-btn px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap shrink-0"
            >
              {t.viewAll} ({mistakes.length})
            </button>
          )}
        </div>
      </div>

      {!isSignedIn ? (
        <div className="arcana-panel rounded-2xl p-8 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#E6C682]/10 border border-[#E6C682]/30 flex items-center justify-center text-[#E6C682]">
            <BookMarked className="w-6 h-6" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h3 className="font-display text-lg text-[#F1EDE4]">{t.signInTitle}</h3>
            <p className="text-sm text-[#A8B3CC]">{t.signInDesc}</p>
          </div>
          <button
            type="button"
            onClick={onSignIn}
            className="arcana-gold-btn px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
          >
            {t.signInBtn}
          </button>
        </div>
      ) : mistakes.length === 0 ? (
        <div className="arcana-panel rounded-2xl p-8 text-center space-y-3">
          <div className="mx-auto w-12 h-12 rounded-xl bg-[#4AC8D8]/10 border border-[#4AC8D8]/30 flex items-center justify-center text-[#4AC8D8]">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="font-display text-lg text-[#F1EDE4]">{t.emptyTitle}</h3>
          <p className="text-sm text-[#A8B3CC] max-w-md mx-auto">{t.emptyDesc}</p>
        </div>
      ) : (
        <div className="space-y-5">
          {/* Summary Stats + Filters */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#E6C682]/15">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                  selectedCategory === 'all'
                    ? 'bg-[#E6C682] text-[#16120A]'
                    : 'bg-[#172138] text-[#CBD5E1] hover:text-[#F1EDE4]'
                }`}
              >
                {t.filterAll} ({mistakes.length})
              </button>
              {categories.map(([cat, count]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    selectedCategory === cat
                      ? 'bg-[#E6C682] text-[#16120A]'
                      : 'bg-[#172138] text-[#CBD5E1] hover:text-[#F1EDE4]'
                  }`}
                >
                  {cat} · <span className="font-mono-tabular">{count}</span>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 p-1 bg-[#131B2E] rounded-lg border border-[#E6C682]/15">
              <button
                type="button"
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === 'all' ? 'bg-[#233152] text-[#F1EDE4]' : 'text-[#A8B3CC]'
                }`}
              >
                {t.filterAll}
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('needs_review')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === 'needs_review'
                    ? 'bg-[#233152] text-[#E6C682]'
                    : 'text-[#A8B3CC]'
                }`}
              >
                {t.filterNeedsReview} ({needsReviewCount})
              </button>
              <button
                type="button"
                onClick={() => setStatusFilter('mastered')}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                  statusFilter === 'mastered'
                    ? 'bg-[#233152] text-emerald-300'
                    : 'text-[#A8B3CC]'
                }`}
              >
                {t.filterMastered} ({masteredCount})
              </button>
            </div>
          </div>

          {visibleItems.length === 0 ? (
            <div className="arcana-panel-soft rounded-xl p-6 text-center text-sm text-[#A8B3CC]">
              {t.noMatch}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {visibleItems.map((item) => {
                const isDrilling = activeDrillId === item.id;
                const drillState = practiceMap[item.id] || {
                  attempt: '',
                  loading: false,
                  result: null,
                  error: null,
                };
                const isMastered = item.masteryStatus === 'mastered';

                return (
                  <article
                    key={item.id}
                    className="arcana-panel rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <div className="flex flex-wrap items-center gap-2 text-[#A8B3CC]">
                          <span className="text-[#E6C682] font-medium">
                            {item.taskType === 'task1' ? 'Task 1' : 'Task 2'}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{item.category}</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono-tabular">
                            {t.repeatedPrefix} {item.occurrenceCount}
                            {t.repeatedSuffix === 'x' ? 'x' : ` ${t.repeatedSuffix}`}
                          </span>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            isMastered ? 'text-emerald-400' : 'text-amber-300'
                          }`}
                        >
                          {isMastered ? (
                            <>
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>{t.statusMastered}</span>
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>{t.statusNeedsReview}</span>
                            </>
                          )}
                        </span>
                      </div>

                      <h3 className="text-base font-semibold text-[#F1EDE4]">
                        {item.subTopic}
                      </h3>

                      <div className="space-y-2 text-sm">
                        <p className="text-[#CBD5E1]">
                          <span className="text-[#A8B3CC] text-xs block">{t.sourceLabel}</span>
                          {item.vietnameseSource}
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                          <div className="p-3 rounded-lg bg-rose-950/25 border border-rose-500/20">
                            <span className="text-xs text-rose-300 block mb-1">
                              {t.wrongLabel}
                            </span>
                            <p className="text-xs text-[#F1EDE4] leading-relaxed">
                              {item.userAttempt}
                            </p>
                          </div>
                          <div className="p-3 rounded-lg bg-emerald-950/25 border border-emerald-500/25">
                            <span className="text-xs text-emerald-300 block mb-1">
                              {t.correctedLabel}
                            </span>
                            <p className="text-xs text-[#F1EDE4] leading-relaxed">
                              {item.correctedEnglish}
                            </p>
                          </div>
                        </div>
                        <p className="text-xs text-[#A8B3CC] leading-relaxed pt-1">
                          {item.explanationVi}
                        </p>
                      </div>
                    </div>

                    {isDrilling && (
                      <div className="pt-3 border-t border-[#E6C682]/15 space-y-3">
                        <label className="block text-xs font-medium text-[#E6C682]">
                          {t.practicePrompt}
                        </label>
                        <textarea
                          rows={2}
                          value={drillState.attempt}
                          onChange={(e) =>
                            setPracticeMap((prev) => ({
                              ...prev,
                              [item.id]: {
                                ...drillState,
                                attempt: e.target.value,
                              },
                            }))
                          }
                          placeholder={t.practicePlaceholder}
                          className="w-full rounded-lg bg-[#0B101D] border border-[#E6C682]/30 px-3 py-2 text-sm text-[#F1EDE4] placeholder:text-[#64748B] focus:outline-none focus:border-[#E6C682]"
                        />
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveDrillId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs text-[#A8B3CC] hover:text-[#F1EDE4]"
                          >
                            {t.close}
                          </button>
                          <button
                            type="button"
                            disabled={drillState.loading || !drillState.attempt.trim()}
                            onClick={() => void handleRunPractice(item)}
                            className="arcana-hydro-btn inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap"
                          >
                            {drillState.loading ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Send className="w-3.5 h-3.5" />
                            )}
                            <span>{t.check}</span>
                          </button>
                        </div>

                        {drillState.error && (
                          <p className="text-xs text-rose-300">{drillState.error}</p>
                        )}
                        {drillState.result && (
                          <div
                            className={`p-3 rounded-lg text-xs space-y-1.5 ${
                              drillState.result.passed
                                ? 'bg-emerald-950/40 border border-emerald-500/35 text-emerald-200'
                                : 'bg-amber-950/35 border border-amber-500/35 text-amber-100'
                            }`}
                          >
                            <p className="font-semibold">
                              {drillState.result.passed ? t.passedTitle : t.retryTitle}
                            </p>
                            <p>{drillState.result.feedbackVi}</p>
                            <p className="text-[#E6C682]">
                              {t.suggestionPrefix} {drillState.result.suggestedSentence}
                            </p>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#E6C682]/15">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setActiveDrillId(isDrilling ? null : item.id)}
                          className="arcana-secondary-btn px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap"
                        >
                          {isDrilling ? t.hidePractice : t.practiceNow}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            void onToggleMastery(
                              item.id,
                              isMastered ? 'needs_review' : 'mastered',
                            )
                          }
                          className="px-3 py-1.5 rounded-lg text-xs font-medium text-[#CBD5E1] hover:text-[#F1EDE4] bg-[#161F34] hover:bg-[#1E2A45] transition-colors whitespace-nowrap"
                        >
                          {isMastered ? (
                            <span className="inline-flex items-center gap-1">
                              <RotateCcw className="w-3.5 h-3.5" />
                              {t.reviewAgain}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              {t.markMastered}
                            </span>
                          )}
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => void onDeleteMistake(item.id)}
                        aria-label={t.deleteAria}
                        className="p-2 rounded-lg text-[#94A3B8] hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
