import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Loader2,
  Sparkles,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import {
  CURATED_READING_PASSAGES,
  READING_BANDS,
  READING_TOPICS,
} from '../data/readingPassages';
import type { ReadingBandTier, ReadingPassage } from '../types';
import { TRANSLATIONS, type AppLang } from '../i18n/translations';
import { LanguageToggle } from './LanguageToggle';
import { playChime } from '../utils/soundFx';

interface ReadingQuestWorkspaceProps {
  lang: AppLang;
  onChangeLang: (lang: AppLang) => void;
  onBackHome: () => void;
  onQuestCompleted: (xpDelta: number, incrementCompleted: boolean) => Promise<void>;
}

export function ReadingQuestWorkspace({
  lang,
  onChangeLang,
  onBackHome,
  onQuestCompleted,
}: ReadingQuestWorkspaceProps) {
  const t = TRANSLATIONS[lang].reading;

  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [selectedBand, setSelectedBand] = useState<'all' | ReadingBandTier>('all');
  const [customPassages, setCustomPassages] = useState<ReadingPassage[]>([]);
  const [activePassage, setActivePassage] = useState<ReadingPassage | null>(null);

  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const allPassages = useMemo(
    () => [...customPassages, ...CURATED_READING_PASSAGES],
    [customPassages],
  );

  const filteredPassages = useMemo(() => {
    return allPassages.filter((p) => {
      if (selectedTopic !== 'all' && p.topic !== selectedTopic) return false;
      if (selectedBand !== 'all' && p.band !== selectedBand) return false;
      return true;
    });
  }, [allPassages, selectedTopic, selectedBand]);

  function openPassage(passage: ReadingPassage) {
    setActivePassage(passage);
    setAnswers({});
    setSubmitted(false);
    setErrorMsg(null);
    playChime('reveal');
  }

  async function handleGeneratePassage() {
    setErrorMsg(null);
    setGenerating(true);
    try {
      const targetTopic =
        selectedTopic === 'all' ? 'Science & Astronomy' : selectedTopic;
      const targetBand: ReadingBandTier =
        selectedBand === 'all' ? '6.0 - 6.5' : selectedBand;

      const res = await fetch('/api/reading/generate-passage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: targetTopic,
          band: targetBand,
          uiLang: lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || t.generateError);
      }

      const generated: ReadingPassage = {
        id: `rd_ai_${Date.now()}`,
        title: data.title,
        topic: data.topic || targetTopic,
        band: (data.band || targetBand) as ReadingBandTier,
        wordCount: Number(data.wordCount || 320),
        paragraphs: Array.isArray(data.paragraphs) ? data.paragraphs : [],
        questions: Array.isArray(data.questions) ? data.questions : [],
      };

      setCustomPassages((prev) => [generated, ...prev]);
      openPassage(generated);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : t.generateError);
    } finally {
      setGenerating(false);
    }
  }

  async function handleSubmitAnswers() {
    if (!activePassage) return;
    setSubmitted(true);
    const correctCount = activePassage.questions.filter(
      (q) => answers[q.id] === q.correctAnswer,
    ).length;
    playChime(correctCount >= Math.ceil(activePassage.questions.length / 2) ? 'victory' : 'step');
    const earnedXp = correctCount * 20;
    if (earnedXp > 0) {
      await onQuestCompleted(earnedXp, false);
    }
  }

  const scoreCount = activePassage
    ? activePassage.questions.filter((q) => answers[q.id] === q.correctAnswer).length
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => {
              if (activePassage) {
                setActivePassage(null);
              } else {
                onBackHome();
              }
            }}
            className="arcana-secondary-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{activePassage ? t.backToList : t.backHome}</span>
          </button>
          <div>
            <p className="text-xs text-[#4AC8D8] font-medium">{t.eyebrow}</p>
            <h1 className="font-display text-xl sm:text-2xl text-[#F1EDE4]">
              {activePassage ? activePassage.title : t.title}
            </h1>
          </div>
        </div>

        <LanguageToggle lang={lang} onChange={onChangeLang} />
      </div>

      {errorMsg && (
        <div className="rounded-xl bg-rose-950/50 border border-rose-400/40 px-4 py-3 text-sm text-rose-200 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!activePassage ? (
        <div className="space-y-6">
          {/* Two-Criteria Selection Bar: Topic & Band */}
          <div className="arcana-panel rounded-2xl p-6 space-y-5">
            <div className="space-y-1">
              <h2 className="font-display text-lg text-[#E6C682]">{t.filterHeading}</h2>
              <p className="text-xs text-[#A8B3CC]">{t.filterDesc}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              {/* Criterion 1: Topic */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#E6C682]">
                  {t.topicLabel}
                </label>
                <select
                  aria-label={t.topicLabel}
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full rounded-lg bg-[#0B101D] border border-[#E6C682]/30 px-3.5 py-2.5 text-sm text-[#F1EDE4] focus:outline-none focus:border-[#E6C682]"
                >
                  {READING_TOPICS.map((tp) => (
                    <option key={tp.value} value={tp.value}>
                      {lang === 'vi' ? tp.labelVi : tp.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              {/* Criterion 2: Band Score */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-[#E6C682]">
                  {t.bandLabel}
                </label>
                <select
                  aria-label={t.bandLabel}
                  value={selectedBand}
                  onChange={(e) =>
                    setSelectedBand(e.target.value as 'all' | ReadingBandTier)
                  }
                  className="w-full rounded-lg bg-[#0B101D] border border-[#E6C682]/30 px-3.5 py-2.5 text-sm text-[#F1EDE4] focus:outline-none focus:border-[#E6C682]"
                >
                  {READING_BANDS.map((bd) => (
                    <option key={bd.value} value={bd.value}>
                      {lang === 'vi' ? bd.labelVi : bd.labelEn}
                    </option>
                  ))}
                </select>
              </div>

              {/* AI Generate by Selected Topic + Band */}
              <div>
                <button
                  type="button"
                  disabled={generating}
                  onClick={() => void handleGeneratePassage()}
                  className="arcana-gold-btn w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
                >
                  {generating ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  <span>{generating ? t.generatingBtn : t.generateBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Matching Passages Grid */}
          {filteredPassages.length === 0 ? (
            <div className="arcana-panel-soft rounded-2xl p-8 text-center space-y-4">
              <p className="text-sm text-[#CBD5E1]">{t.noExactMatch}</p>
              <button
                type="button"
                disabled={generating}
                onClick={() => void handleGeneratePassage()}
                className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
              >
                {generating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>{t.generateBtn}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredPassages.map((p) => {
                const topicObj = READING_TOPICS.find((x) => x.value === p.topic);
                const topicLabel = topicObj
                  ? lang === 'vi'
                    ? topicObj.labelVi
                    : topicObj.labelEn
                  : p.topic;

                return (
                  <article
                    key={p.id}
                    className="arcana-panel rounded-xl p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A8B3CC]">
                        <span className="text-[#4AC8D8] font-medium">{topicLabel}</span>
                        <span className="font-mono-tabular text-[#E6C682] font-semibold">
                          Band {p.band}
                        </span>
                      </div>

                      <h3 className="font-display text-lg text-[#F1EDE4] leading-snug">
                        {p.title}
                      </h3>

                      <p className="text-xs text-[#A8B3CC] line-clamp-3 leading-relaxed">
                        {p.paragraphs[0]}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#E6C682]/15">
                      <span className="font-mono-tabular text-xs text-[#A8B3CC]">
                        {p.wordCount} {t.wordsUnit} · {p.questions.length} {t.questionsUnit}
                      </span>
                      <button
                        type="button"
                        onClick={() => openPassage(p)}
                        className="arcana-secondary-btn inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>{t.startReading}</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        /* Active Reading Split Stage */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Academic Passage */}
          <article className="lg:col-span-7 arcana-panel rounded-2xl p-6 sm:p-8 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A8B3CC] pb-3 border-b border-[#E6C682]/15">
              <span>{activePassage.topic}</span>
              <span className="font-mono-tabular text-[#E6C682]">
                Band {activePassage.band} · {activePassage.wordCount} {t.wordsUnit}
              </span>
            </div>

            <div className="space-y-4">
              {activePassage.paragraphs.map((para, idx) => (
                <p
                  key={idx}
                  className="text-sm sm:text-base text-[#F1EDE4] leading-relaxed"
                >
                  <span className="font-mono-tabular text-xs text-[#E6C682] font-semibold mr-2">
                    [{String.fromCharCode(65 + idx)}]
                  </span>
                  {para}
                </p>
              ))}
            </div>
          </article>

          {/* Right: Interactive Questions */}
          <div className="lg:col-span-5 space-y-4">
            <div className="arcana-panel rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-lg text-[#E6C682]">{t.questionsHeading}</h2>
                {submitted && (
                  <span className="font-mono-tabular text-sm font-bold text-[#4AC8D8]">
                    {scoreCount} / {activePassage.questions.length}
                  </span>
                )}
              </div>

              <div className="space-y-5">
                {activePassage.questions.map((q) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctAnswer;
                  const expText =
                    lang === 'en' && q.explanationEn ? q.explanationEn : q.explanation;

                  return (
                    <div
                      key={q.id}
                      className="arcana-panel-soft rounded-xl p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-sm text-[#FFFDF8] font-medium leading-relaxed">
                          <span className="font-mono-tabular text-[#E6C682] mr-1.5">
                            Q{q.id}.
                          </span>
                          {q.prompt}
                        </p>
                        {submitted && (
                          <span className="shrink-0 mt-0.5">
                            {isCorrect ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-rose-400" />
                            )}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        {q.options.map((opt) => {
                          const isSelected = chosen === opt;
                          const showAsCorrect = submitted && opt === q.correctAnswer;
                          const showAsWrong = submitted && isSelected && !isCorrect;

                          return (
                            <button
                              key={opt}
                              type="button"
                              disabled={submitted}
                              onClick={() =>
                                setAnswers((prev) => ({ ...prev, [q.id]: opt }))
                              }
                              className={`w-full text-left px-3.5 py-2 rounded-lg text-xs transition-colors border ${
                                showAsCorrect
                                  ? 'bg-emerald-950/50 border-emerald-400/60 text-emerald-200 font-semibold'
                                  : showAsWrong
                                    ? 'bg-rose-950/50 border-rose-400/60 text-rose-200'
                                    : isSelected
                                      ? 'bg-[#E6C682] text-[#16120A] border-[#E6C682] font-semibold'
                                      : 'bg-[#0B101D] text-[#CBD5E1] border-[#E6C682]/15 hover:border-[#E6C682]/45'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      {submitted && (
                        <p className="text-xs text-[#A8B3CC] leading-relaxed pt-1 border-t border-white/10">
                          {expText}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="pt-2 border-t border-[#E6C682]/15 flex flex-wrap items-center justify-between gap-3">
                {!submitted ? (
                  <button
                    type="button"
                    disabled={Object.keys(answers).length === 0}
                    onClick={() => void handleSubmitAnswers()}
                    className="arcana-gold-btn w-full py-2.5 px-5 rounded-lg text-sm font-semibold whitespace-nowrap"
                  >
                    {t.submitAnswers}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setAnswers({});
                      setSubmitted(false);
                    }}
                    className="arcana-secondary-btn w-full py-2.5 px-5 rounded-lg text-sm font-semibold whitespace-nowrap"
                  >
                    {t.retryPassage}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
