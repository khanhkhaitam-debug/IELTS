import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Loader2,
  RefreshCw,
  Save,
  Sparkles,
  Volume2,
  VolumeX,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import type {
  EnhanceVietnameseResponse,
  EvaluateTranslationsResponse,
  GeneratePromptResponse,
  StepEvaluation,
  WritingSession,
  WritingTaskType,
} from '../types';
import { Task1Chart } from './Task1Chart';
import {
  completeStep5Quest,
  createWritingSession,
  saveOrIncrementMistake,
  saveStep2Draft,
  saveStep3Enhancement,
  saveStep4Translations,
  updateWritingSessionStep,
} from '../services/firestoreService';
import { getSoundMuted, playChime, setSoundMuted } from '../utils/soundFx';
import { TRANSLATIONS, type AppLang } from '../i18n/translations';
import { LanguageToggle } from './LanguageToggle';

interface WritingQuestWorkspaceProps {
  lang: AppLang;
  onChangeLang: (lang: AppLang) => void;
  uid: string | null;
  initialSession: WritingSession | null;
  initialTaskType: WritingTaskType;
  onBackHome: () => void;
  onSessionSaved: () => Promise<void>;
  onQuestCompleted: (xpDelta: number, incrementCompleted: boolean) => Promise<void>;
  onRequireSignIn: () => void;
}

const STARTER_PROMPTS: Record<WritingTaskType, GeneratePromptResponse> = {
  task1: {
    topicCategory: 'Năng lượng & Phát triển bền vững',
    promptTitle: 'Tỷ lệ sử dụng năng lượng tái tạo tại hai quốc gia',
    promptText:
      'The chart below shows the percentage of electricity generated from renewable sources in Germany and Japan between 2005 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    chartType: 'line',
    chartTitle: 'Electricity from Renewable Sources (2005–2020)',
    chartUnit: '%',
    chartLabels: ['2005', '2010', '2015', '2020'],
    chartSeriesAName: 'Germany',
    chartSeriesAValues: [11, 18, 30, 45],
    chartSeriesBName: 'Japan',
    chartSeriesBValues: [9, 11, 15, 22],
    outline: [
      'Mở bài: Diễn đạt lại (paraphrase) đề bài — biểu đồ đường so sánh tỷ lệ điện sản xuất từ năng lượng tái tạo ở Đức và Nhật Bản từ 2005 đến 2020.',
      'Tổng quan (Overview): Cả hai nước đều có xu hướng tăng liên tục, trong đó Đức luôn dẫn đầu và có tốc độ tăng trưởng mạnh hơn hẳn Nhật Bản.',
      'Thân bài 1 (Giai đoạn 2005–2010): Năm 2005, hai nước khá sát nhau (Đức 11%, Nhật 9%). Đến 2010, Đức vọt lên 18% còn Nhật tăng nhẹ lên 11%.',
      'Thân bài 2 (Giai đoạn 2015–2020): Đức bứt phá mạnh mẽ lên 30% (2015) và chạm mốc 45% (2020), cao gấp đôi mức 22% của Nhật Bản vào cuối kỳ.',
    ],
  },
  task2: {
    topicCategory: 'Công nghệ & Giáo dục',
    promptTitle: 'Trí tuệ nhân tạo trong giảng dạy học đường',
    promptText:
      'Some people believe that artificial intelligence tools will eventually replace human teachers in schools, while others argue that teachers remain irreplaceable. Discuss both views and give your own opinion.',
    chartType: 'none',
    chartTitle: '',
    chartUnit: '',
    chartLabels: [],
    chartSeriesAName: '',
    chartSeriesAValues: [],
    chartSeriesBName: '',
    chartSeriesBValues: [],
    outline: [
      'Mở bài: Giới thiệu bối cảnh AI phát triển mạnh trong giáo dục. Nêu rõ hai luồng ý kiến và khẳng định quan điểm cá nhân (AI chỉ hỗ trợ, không thể thay thế hoàn toàn giáo viên).',
      'Thân bài 1 (Lý do nhiều người tin AI có thể thay thế): Cá nhân hóa lộ trình học 24/7, chấm bài tức thì và cung cấp kho tri thức khổng lồ với chi phí thấp.',
      'Thân bài 2 (Lý do giáo viên vẫn không thể thay thế): Sự thấu cảm, truyền cảm hứng đạo đức, quản lý cảm xúc học sinh và khả năng xử lý tình huống linh hoạt trên lớp.',
      'Kết bài: Tóm tắt lại hai quan điểm và tái khẳng định mô hình kết hợp giữa giáo viên và AI là tối ưu nhất.',
    ],
  },
};

export function WritingQuestWorkspace({
  lang,
  onChangeLang,
  uid,
  initialSession,
  initialTaskType,
  onBackHome,
  onSessionSaved,
  onQuestCompleted,
  onRequireSignIn,
}: WritingQuestWorkspaceProps) {
  const t = TRANSLATIONS[lang].writing;

  const [taskType, setTaskType] = useState<WritingTaskType>(
    initialSession?.taskType || initialTaskType,
  );
  const [sessionId, setSessionId] = useState<string | null>(initialSession?.id || null);
  const [sessionStatus, setSessionStatus] = useState<'in_progress' | 'completed'>(
    initialSession?.status || 'in_progress',
  );
  const [currentStep, setCurrentStep] = useState<number>(initialSession?.currentStep || 1);
  const [maxUnlockedStep, setMaxUnlockedStep] = useState<number>(
    initialSession?.status === 'completed'
      ? 5
      : Math.max(
          initialSession?.currentStep || 1,
          initialSession?.enhancedVietnamese ? 4 : initialSession?.vietnameseDraft ? 2 : 1,
        ),
  );

  const [topicHint, setTopicHint] = useState('');
  const [promptData, setPromptData] = useState<GeneratePromptResponse>(() => {
    if (initialSession) {
      return {
        topicCategory: initialSession.topicCategory,
        promptTitle: initialSession.promptTitle,
        promptText: initialSession.promptText,
        chartType: initialSession.chartType,
        chartTitle: initialSession.chartTitle || '',
        chartUnit: initialSession.chartUnit || '',
        chartLabels: initialSession.chartLabels || [],
        chartSeriesAName: initialSession.chartSeriesAName || '',
        chartSeriesAValues: initialSession.chartSeriesAValues || [],
        chartSeriesBName: initialSession.chartSeriesBName || '',
        chartSeriesBValues: initialSession.chartSeriesBValues || [],
        outline: initialSession.outline || [],
      };
    }
    return STARTER_PROMPTS[initialTaskType];
  });
  const [showOutline, setShowOutline] = useState(false);
  const [vietnameseDraft, setVietnameseDraft] = useState(initialSession?.vietnameseDraft || '');
  const [enhancedData, setEnhancedData] = useState<EnhanceVietnameseResponse | null>(() => {
    if (initialSession?.enhancedVietnamese) {
      return {
        estimatedBandBefore: initialSession.estimatedBandBefore || 5.5,
        estimatedBandAfter: initialSession.estimatedBandAfter || 6.5,
        enhancedVietnamese: initialSession.enhancedVietnamese,
        enhancementExplanation: initialSession.enhancementExplanation || '',
        sentencesVi: initialSession.sentencesVi || [],
      };
    }
    return null;
  });

  const [translationsEn, setTranslationsEn] = useState<string[]>(
    initialSession?.translationsEn || [],
  );
  const [activeSentenceIdx, setActiveSentenceIdx] = useState(0);

  const [evaluationResult, setEvaluationResult] = useState<EvaluateTranslationsResponse | null>(
    null,
  );
  const [savedSummaryText, setSavedSummaryText] = useState(initialSession?.feedbackSummary || '');

  const [loadingAction, setLoadingAction] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [noticeMsg, setNoticeMsg] = useState<string | null>(null);
  const [muted, setMuted] = useState<boolean>(getSoundMuted());

  useEffect(() => {
    if (initialSession) {
      setSessionId(initialSession.id);
      setTaskType(initialSession.taskType);
      setSessionStatus(initialSession.status);
      setCurrentStep(initialSession.currentStep);
      setMaxUnlockedStep(
        initialSession.status === 'completed'
          ? 5
          : Math.max(
              initialSession.currentStep,
              initialSession.enhancedVietnamese ? 4 : initialSession.vietnameseDraft ? 2 : 1,
            ),
      );
      setPromptData({
        topicCategory: initialSession.topicCategory,
        promptTitle: initialSession.promptTitle,
        promptText: initialSession.promptText,
        chartType: initialSession.chartType,
        chartTitle: initialSession.chartTitle || '',
        chartUnit: initialSession.chartUnit || '',
        chartLabels: initialSession.chartLabels || [],
        chartSeriesAName: initialSession.chartSeriesAName || '',
        chartSeriesAValues: initialSession.chartSeriesAValues || [],
        chartSeriesBName: initialSession.chartSeriesBName || '',
        chartSeriesBValues: initialSession.chartSeriesBValues || [],
        outline: initialSession.outline || [],
      });
      setVietnameseDraft(initialSession.vietnameseDraft || '');
      if (initialSession.enhancedVietnamese) {
        setEnhancedData({
          estimatedBandBefore: initialSession.estimatedBandBefore || 5.5,
          estimatedBandAfter: initialSession.estimatedBandAfter || 6.5,
          enhancedVietnamese: initialSession.enhancedVietnamese,
          enhancementExplanation: initialSession.enhancementExplanation || '',
          sentencesVi: initialSession.sentencesVi || [],
        });
      } else {
        setEnhancedData(null);
      }
      setTranslationsEn(initialSession.translationsEn || []);
      setSavedSummaryText(initialSession.feedbackSummary || '');
      setShowOutline(false);
    }
  }, [initialSession]);

  const draftWordCount = useMemo(() => {
    const trimmed = vietnameseDraft.trim();
    if (!trimmed) return 0;
    return trimmed.split(/\s+/).length;
  }, [vietnameseDraft]);

  const sentencesVi = enhancedData?.sentencesVi || [];
  const translatedCount = useMemo(
    () => sentencesVi.filter((_, idx) => Boolean(translationsEn[idx]?.trim())).length,
    [sentencesVi, translationsEn],
  );

  function showNotice(msg: string) {
    setNoticeMsg(msg);
    setTimeout(() => setNoticeMsg(null), 3500);
  }

  async function ensureSessionCreated(targetStep: number): Promise<string | null> {
    if (!uid) return null;
    if (sessionId) return sessionId;

    const created = await createWritingSession(uid, {
      taskType,
      topicCategory: promptData.topicCategory || 'Tổng hợp',
      promptTitle: promptData.promptTitle,
      promptText: promptData.promptText,
      chartType: promptData.chartType,
      chartTitle: promptData.chartTitle,
      chartUnit: promptData.chartUnit,
      chartLabels: promptData.chartLabels,
      chartSeriesAName: promptData.chartSeriesAName,
      chartSeriesAValues: promptData.chartSeriesAValues,
      chartSeriesBName: promptData.chartSeriesBName,
      chartSeriesBValues: promptData.chartSeriesBValues,
      outline: promptData.outline,
      vietnameseDraft,
      currentStep: targetStep,
      status: 'in_progress',
    });
    setSessionId(created.id);
    await onSessionSaved();
    return created.id;
  }

  async function handleGeneratePrompt(targetTask: WritingTaskType) {
    setErrorMsg(null);
    setLoadingAction('generate-prompt');
    try {
      const res = await fetch('/api/writing/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ taskType: targetTask, topicHint }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error generating prompt.');

      setTaskType(targetTask);
      setPromptData(data);
      setSessionId(null);
      setSessionStatus('in_progress');
      setShowOutline(false);
      setVietnameseDraft('');
      setEnhancedData(null);
      setTranslationsEn([]);
      setEvaluationResult(null);
      setSavedSummaryText('');
      setCurrentStep(1);
      setMaxUnlockedStep(1);
      playChime('reveal');
      showNotice(t.noticeNewPrompt);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAction(null);
    }
  }

  function handleSwitchTaskType(nextTask: WritingTaskType) {
    setTaskType(nextTask);
    setTopicHint('');
    setPromptData(STARTER_PROMPTS[nextTask]);
    setSessionId(null);
    setSessionStatus('in_progress');
    setShowOutline(false);
    setVietnameseDraft('');
    setEnhancedData(null);
    setTranslationsEn([]);
    setEvaluationResult(null);
    setSavedSummaryText('');
    setCurrentStep(1);
    setMaxUnlockedStep(1);
  }

  async function handleStartStep2() {
    setErrorMsg(null);
    setLoadingAction('start-step2');
    try {
      if (uid) {
        const sid = await ensureSessionCreated(2);
        if (sid && sessionStatus !== 'completed') {
          await updateWritingSessionStep(uid, sid, 2);
        }
      }
      setCurrentStep(2);
      setMaxUnlockedStep((m) => Math.max(m, 2));
      playChime('step');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleSaveStep2Draft() {
    if (!uid) {
      onRequireSignIn();
      return;
    }
    setErrorMsg(null);
    setLoadingAction('save-draft');
    try {
      const sid = await ensureSessionCreated(2);
      if (sid && sessionStatus !== 'completed') {
        await saveStep2Draft(uid, sid, vietnameseDraft, 2);
        await onSessionSaved();
        showNotice(t.noticeDraftSaved);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleEnhanceVietnamese() {
    if (vietnameseDraft.trim().length < 30) {
      setErrorMsg(t.errMinDraft);
      return;
    }
    setErrorMsg(null);
    setLoadingAction('enhance-vi');
    try {
      const chartContext =
        promptData.chartType !== 'none'
          ? `${promptData.chartTitle} (${promptData.chartUnit}): Labels=${promptData.chartLabels.join(', ')}; ${promptData.chartSeriesAName}=${promptData.chartSeriesAValues.join(', ')}; ${promptData.chartSeriesBName}=${promptData.chartSeriesBValues.join(', ')}`
          : '';

      const res = await fetch('/api/writing/enhance-vietnamese', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType,
          promptText: promptData.promptText,
          chartContext,
          vietnameseDraft,
          uiLang: lang,
        }),
      });
      const data: EnhanceVietnameseResponse = await res.json();
      if (!res.ok) {
        throw new Error((data as unknown as { error?: string }).error || 'Error upgrading draft.');
      }

      const initTranslations = new Array(data.sentencesVi.length).fill('');
      setEnhancedData(data);
      setTranslationsEn(initTranslations);
      setActiveSentenceIdx(0);
      setEvaluationResult(null);

      if (uid) {
        const sid = await ensureSessionCreated(3);
        if (sid && sessionStatus !== 'completed') {
          await saveStep3Enhancement(uid, sid, {
            vietnameseDraft,
            enhancedVietnamese: data.enhancedVietnamese,
            enhancementExplanation: data.enhancementExplanation,
            estimatedBandBefore: data.estimatedBandBefore,
            estimatedBandAfter: data.estimatedBandAfter,
            sentencesVi: data.sentencesVi,
            translationsEn: initTranslations,
            currentStep: 3,
          });
          await onSessionSaved();
        }
      }

      setCurrentStep(3);
      setMaxUnlockedStep((m) => Math.max(m, 4));
      playChime('reveal');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleGoToStep4() {
    setErrorMsg(null);
    if (uid && sessionId && sessionStatus !== 'completed') {
      try {
        await updateWritingSessionStep(uid, sessionId, 4);
      } catch (err) {
        console.error(err);
      }
    }
    setCurrentStep(4);
    setMaxUnlockedStep((m) => Math.max(m, 4));
    playChime('step');
  }

  async function handleSaveStep4Translations() {
    if (!uid) {
      onRequireSignIn();
      return;
    }
    if (!sessionId || sessionStatus === 'completed') return;
    setLoadingAction('save-trans');
    try {
      await saveStep4Translations(uid, sessionId, translationsEn, 4);
      await onSessionSaved();
      showNotice(t.noticeTransSaved);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleEvaluateStep5() {
    if (sentencesVi.length === 0) return;
    const hasAny = translationsEn.some((tr) => Boolean(tr?.trim()));
    if (!hasAny) {
      setErrorMsg(t.errNoTranslations);
      return;
    }

    setErrorMsg(null);
    setLoadingAction('evaluate-en');
    try {
      const res = await fetch('/api/writing/evaluate-translations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskType,
          promptText: promptData.promptText,
          sentencesVi,
          translationsEn,
          uiLang: lang,
        }),
      });
      const data: EvaluateTranslationsResponse = await res.json();
      if (!res.ok) {
        throw new Error(
          (data as unknown as { error?: string }).error || 'Error evaluating translations.',
        );
      }

      setEvaluationResult(data);
      const summaryText = `Overall Band: ${data.overallBand} (Lexical: ${data.estimatedLexicalBand} · Grammar: ${data.estimatedGrammarBand})\n\n${data.overallSummaryVi}`;
      setSavedSummaryText(summaryText);

      if (uid) {
        const sid = await ensureSessionCreated(5);
        if (sid) {
          const wasCompleted = sessionStatus === 'completed';
          if (!wasCompleted) {
            await completeStep5Quest(uid, sid, translationsEn, summaryText);
            setSessionStatus('completed');
          }

          const mistakesToSave = data.sentenceEvaluations.filter(
            (ev: StepEvaluation) => ev.hasMistake && ev.errorCategory && ev.subTopic,
          );
          for (const mk of mistakesToSave) {
            await saveOrIncrementMistake(uid, sid, taskType, mk);
          }

          await onQuestCompleted(wasCompleted ? 0 : 120, !wasCompleted);
          await onSessionSaved();
          showNotice(t.noticeCompletedSaved(mistakesToSave.length));
        }
      }

      setCurrentStep(5);
      setMaxUnlockedStep(5);
      playChime('victory');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error');
    } finally {
      setLoadingAction(null);
    }
  }

  async function handleStepTabClick(stepNum: number) {
    if (stepNum > maxUnlockedStep) return;
    setCurrentStep(stepNum);
    if (uid && sessionId && sessionStatus !== 'completed') {
      try {
        await updateWritingSessionStep(uid, sessionId, stepNum);
      } catch {
        // Non-blocking step sync
      }
    }
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Top Quest Control Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="arcana-secondary-btn inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backHome}</span>
          </button>
          <div>
            <p className="text-xs text-[#4AC8D8] font-medium">
              {t.questLabel} · {taskType === 'task1' ? t.task1Short : t.task2Short}
            </p>
            <h1 className="font-display text-lg sm:text-xl text-[#F1EDE4]">
              {promptData.promptTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <LanguageToggle lang={lang} onChange={onChangeLang} />
          <button
            type="button"
            onClick={() => {
              const next = !muted;
              setMuted(next);
              setSoundMuted(next);
            }}
            aria-label={muted ? t.unmuteAria : t.muteAria}
            className="p-2.5 rounded-lg bg-[#161F34] border border-[#E6C682]/25 text-[#CBD5E1] hover:text-[#E6C682] transition-colors"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* 5-Step RPG Progress Bar */}
      <nav
        aria-label={t.questLabel}
        className="arcana-panel rounded-xl p-2 grid grid-cols-2 sm:grid-cols-5 gap-2"
      >
        {t.steps.map((stepTitle, idx) => {
          const stepNum = idx + 1;
          const isActive = currentStep === stepNum;
          const isUnlocked = stepNum <= maxUnlockedStep;
          const isDone =
            stepNum < currentStep || (sessionStatus === 'completed' && stepNum === 5);

          return (
            <button
              key={stepNum}
              type="button"
              disabled={!isUnlocked}
              onClick={() => void handleStepTabClick(stepNum)}
              className={`px-3 py-2.5 rounded-lg text-left transition-all flex items-center gap-2.5 ${
                isActive
                  ? 'bg-[#E6C682] text-[#16120A] font-semibold shadow-sm'
                  : isUnlocked
                    ? 'bg-[#172138] text-[#F1EDE4] hover:bg-[#1F2D4D]'
                    : 'bg-[#0F1627]/60 text-[#64748B] cursor-not-allowed'
              }`}
            >
              <span
                className={`font-mono-tabular text-xs w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                  isActive
                    ? 'bg-[#16120A]/15 text-[#16120A]'
                    : isDone
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-[#0B101D]/60 text-[#A8B3CC]'
                }`}
              >
                {isDone && !isActive ? '✓' : `0${stepNum}`}
              </span>
              <span className="text-xs truncate">{stepTitle}</span>
            </button>
          );
        })}
      </nav>

      {errorMsg && (
        <div className="rounded-xl bg-rose-950/50 border border-rose-400/40 px-4 py-3 text-sm text-rose-200 flex items-center gap-2.5">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}
      {noticeMsg && (
        <div className="rounded-xl bg-emerald-950/50 border border-emerald-400/40 px-4 py-3 text-sm text-emerald-200 flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{noticeMsg}</span>
        </div>
      )}

      {/* STEP 1 */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="arcana-panel rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-1 p-1 bg-[#0B101D] rounded-lg border border-[#E6C682]/20">
              <button
                type="button"
                onClick={() => handleSwitchTaskType('task1')}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  taskType === 'task1'
                    ? 'bg-[#E6C682] text-[#16120A]'
                    : 'text-[#A8B3CC] hover:text-[#F1EDE4]'
                }`}
              >
                {t.task1Tab}
              </button>
              <button
                type="button"
                onClick={() => handleSwitchTaskType('task2')}
                className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  taskType === 'task2'
                    ? 'bg-[#E6C682] text-[#16120A]'
                    : 'text-[#A8B3CC] hover:text-[#F1EDE4]'
                }`}
              >
                {t.task2Tab}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2 flex-1 justify-end">
              <select
                aria-label={t.topicSelectAria}
                value={topicHint}
                onChange={(e) => setTopicHint(e.target.value)}
                className="w-full sm:w-72 rounded-lg bg-[#0B101D] border border-[#E6C682]/30 px-3.5 py-2 text-xs text-[#F1EDE4] focus:outline-none focus:border-[#E6C682]"
              >
                {(taskType === 'task2' ? t.task2Topics : t.task1Topics).map((opt) => (
                  <option key={opt.value || 'random'} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={loadingAction === 'generate-prompt'}
                onClick={() => void handleGeneratePrompt(taskType)}
                className="arcana-secondary-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
              >
                {loadingAction === 'generate-prompt' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="w-3.5 h-3.5" />
                )}
                <span>{t.newPrompt}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            <div className="lg:col-span-2 arcana-panel rounded-2xl p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A8B3CC]">
                <span>{promptData.topicCategory}</span>
                <span className="font-mono-tabular text-[#E6C682]">
                  {taskType === 'task1' ? t.min150 : t.min250}
                </span>
              </div>

              <p className="text-base sm:text-lg text-[#FFFDF8] leading-relaxed font-medium">
                {promptData.promptText}
              </p>

              {taskType === 'task1' && promptData.chartType !== 'none' && (
                <Task1Chart
                  lang={lang}
                  chartType={promptData.chartType}
                  chartTitle={promptData.chartTitle}
                  chartUnit={promptData.chartUnit}
                  chartLabels={promptData.chartLabels}
                  chartSeriesAName={promptData.chartSeriesAName}
                  chartSeriesAValues={promptData.chartSeriesAValues}
                  chartSeriesBName={promptData.chartSeriesBName}
                  chartSeriesBValues={promptData.chartSeriesBValues}
                />
              )}

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6C682]/15">
                <p className="text-xs text-[#A8B3CC]">{t.step1NextHint}</p>
                <button
                  type="button"
                  disabled={loadingAction === 'start-step2'}
                  onClick={() => void handleStartStep2()}
                  className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
                >
                  {loadingAction === 'start-step2' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <ArrowRight className="w-4 h-4" />
                  )}
                  <span>{t.startStep2}</span>
                </button>
              </div>
            </div>

            <div className="arcana-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display text-base text-[#E6C682]">{t.outlineTitle}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setShowOutline((v) => !v);
                    if (!showOutline) playChime('reveal');
                  }}
                  className="arcana-secondary-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap"
                >
                  {showOutline ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>{t.hideOutline}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{t.showOutline}</span>
                    </>
                  )}
                </button>
              </div>

              {!showOutline ? (
                <div className="arcana-panel-soft rounded-xl p-5 text-center space-y-2">
                  <p className="text-sm text-[#CBD5E1]">{t.outlineHiddenMsg}</p>
                  <p className="text-xs text-[#A8B3CC]">{t.outlineHiddenHint}</p>
                </div>
              ) : (
                <ul className="space-y-3 text-sm text-[#E2E8F0]">
                  {promptData.outline.map((point, idx) => (
                    <li
                      key={idx}
                      className="arcana-panel-soft rounded-lg p-3 leading-relaxed flex gap-2.5"
                    >
                      <span className="font-mono-tabular text-xs text-[#E6C682] font-semibold mt-0.5">
                        0{idx + 1}.
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 */}
      {currentStep === 2 && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            <div className="arcana-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-[#A8B3CC]">
                <span>{t.promptRef}</span>
                <span>{promptData.topicCategory}</span>
              </div>
              <p className="text-sm text-[#F1EDE4] leading-relaxed">{promptData.promptText}</p>
              {taskType === 'task1' && promptData.chartType !== 'none' && (
                <Task1Chart
                  lang={lang}
                  chartType={promptData.chartType}
                  chartTitle={promptData.chartTitle}
                  chartUnit={promptData.chartUnit}
                  chartLabels={promptData.chartLabels}
                  chartSeriesAName={promptData.chartSeriesAName}
                  chartSeriesAValues={promptData.chartSeriesAValues}
                  chartSeriesBName={promptData.chartSeriesBName}
                  chartSeriesBValues={promptData.chartSeriesBValues}
                />
              )}
            </div>

            <div className="arcana-panel rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-[#E6C682]">{t.outlineTitle}</span>
                <button
                  type="button"
                  onClick={() => setShowOutline((v) => !v)}
                  className="text-xs text-[#4AC8D8] hover:underline inline-flex items-center gap-1"
                >
                  {showOutline ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  <span>{showOutline ? t.hideOutline : t.showOutline}</span>
                </button>
              </div>
              {showOutline && (
                <ul className="space-y-2 text-xs text-[#CBD5E1]">
                  {promptData.outline.map((point, idx) => (
                    <li key={idx} className="leading-relaxed">
                      <span className="text-[#E6C682] font-mono-tabular mr-1.5">0{idx + 1}.</span>
                      {point}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 arcana-panel rounded-2xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-lg text-[#E6C682]">{t.step2Title}</h2>
                <p className="text-xs text-[#A8B3CC]">{t.step2Desc}</p>
              </div>
              <span className="font-mono-tabular text-xs text-[#4AC8D8]">
                {draftWordCount} {t.wordsUnit}
              </span>
            </div>

            <textarea
              rows={14}
              value={vietnameseDraft}
              disabled={sessionStatus === 'completed'}
              onChange={(e) => setVietnameseDraft(e.target.value)}
              placeholder={t.draftPlaceholder}
              className="w-full rounded-xl bg-[#0B101D] border border-[#E6C682]/30 p-4 text-sm sm:text-base text-[#F1EDE4] leading-relaxed placeholder:text-[#64748B] focus:outline-none focus:border-[#E6C682]"
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E6C682]/15">
              <button
                type="button"
                disabled={loadingAction === 'save-draft' || sessionStatus === 'completed'}
                onClick={() => void handleSaveStep2Draft()}
                className="arcana-secondary-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
              >
                {loadingAction === 'save-draft' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                <span>{t.saveDraft}</span>
              </button>

              <button
                type="button"
                disabled={loadingAction === 'enhance-vi' || sessionStatus === 'completed'}
                onClick={() => void handleEnhanceVietnamese()}
                className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
              >
                {loadingAction === 'enhance-vi' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                <span>
                  {loadingAction === 'enhance-vi' ? t.upgradingBtn : t.upgradeBtn}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3 */}
      {currentStep === 3 && enhancedData && (
        <div className="space-y-6">
          <div className="arcana-panel rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-xs text-[#4AC8D8] font-medium">{t.step3Eyebrow}</p>
              <h2 className="font-display text-xl text-[#E6C682]">{t.step3Title}</h2>
            </div>

            <div className="flex items-center gap-4 bg-[#0B101D] px-5 py-3 rounded-xl border border-[#E6C682]/25">
              <div className="text-center">
                <span className="text-xs text-[#A8B3CC] block">{t.draftBand}</span>
                <span className="font-mono-tabular text-lg font-semibold text-[#CBD5E1]">
                  {enhancedData.estimatedBandBefore.toFixed(1)}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-[#E6C682]" />
              <div className="text-center">
                <span className="text-xs text-[#4AC8D8] block">{t.upgradedBand}</span>
                <span className="font-mono-tabular text-xl font-bold text-[#E6C682]">
                  {enhancedData.estimatedBandAfter.toFixed(1)}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="arcana-panel-soft rounded-2xl p-6 space-y-3">
              <h3 className="text-sm font-semibold text-[#A8B3CC]">{t.originalDraft}</h3>
              <div className="text-sm text-[#CBD5E1] leading-relaxed whitespace-pre-line">
                {vietnameseDraft}
              </div>
            </div>

            <div className="arcana-panel rounded-2xl p-6 space-y-3 border-[#4AC8D8]/35">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#4AC8D8]">{t.upgradedVersion}</h3>
                <span className="font-mono-tabular text-xs text-[#E6C682]">
                  {enhancedData.sentencesVi.length} {t.sentencesToTranslateSuffix}
                </span>
              </div>
              <div className="text-sm sm:text-base text-[#FFFDF8] leading-relaxed whitespace-pre-line">
                {enhancedData.enhancedVietnamese}
              </div>
            </div>
          </div>

          <div className="arcana-panel rounded-2xl p-6 space-y-3">
            <div className="flex items-center gap-2 text-[#E6C682]">
              <BookOpen className="w-4 h-4" />
              <h3 className="font-display text-base">{t.explanationTitle}</h3>
            </div>
            <div className="text-sm text-[#E2E8F0] leading-relaxed whitespace-pre-line">
              {enhancedData.enhancementExplanation}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E6C682]/15">
              <button
                type="button"
                onClick={() => setCurrentStep(2)}
                className="arcana-secondary-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>{t.editDraft}</span>
              </button>

              <button
                type="button"
                onClick={() => void handleGoToStep4()}
                className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
              >
                <span>{t.goStep4}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 4 */}
      {currentStep === 4 && sentencesVi.length > 0 && (
        <div className="space-y-6">
          <div className="arcana-panel rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg text-[#E6C682]">{t.step4Title}</h2>
                <p className="text-xs text-[#A8B3CC]">{t.step4Desc}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono-tabular text-xs text-[#4AC8D8]">
                  {t.translatedPrefix} {translatedCount} / {sentencesVi.length} {t.sentenceUnit}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {sentencesVi.map((_, idx) => {
                const filled = Boolean(translationsEn[idx]?.trim());
                const isCurrent = activeSentenceIdx === idx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveSentenceIdx(idx)}
                    className={`font-mono-tabular w-9 h-9 rounded-lg text-xs font-semibold transition-colors ${
                      isCurrent
                        ? 'bg-[#E6C682] text-[#16120A]'
                        : filled
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                          : 'bg-[#0B101D] text-[#A8B3CC] border border-[#E6C682]/20 hover:border-[#E6C682]/50'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="arcana-panel rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between text-xs text-[#A8B3CC]">
              <span className="font-mono-tabular text-[#4AC8D8] font-semibold">
                {t.sentencePrefix} {activeSentenceIdx + 1} / {sentencesVi.length}
              </span>
              <span>{t.sourceToTarget}</span>
            </div>

            <div className="p-4 rounded-xl bg-[#0B101D]/90 border border-[#E6C682]/20">
              <p className="text-base sm:text-lg text-[#FFFDF8] leading-relaxed">
                {sentencesVi[activeSentenceIdx]}
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-medium text-[#E6C682]">
                {t.yourTranslationLabel}
              </label>
              <textarea
                rows={3}
                disabled={sessionStatus === 'completed'}
                value={translationsEn[activeSentenceIdx] || ''}
                onChange={(e) => {
                  const val = e.target.value;
                  setTranslationsEn((prev) => {
                    const copy = [...prev];
                    copy[activeSentenceIdx] = val;
                    return copy;
                  });
                }}
                placeholder={t.translationPlaceholder}
                className="w-full rounded-xl bg-[#0B101D] border border-[#E6C682]/35 p-4 text-sm sm:text-base text-[#F1EDE4] placeholder:text-[#64748B] focus:outline-none focus:border-[#E6C682]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeSentenceIdx === 0}
                  onClick={() => setActiveSentenceIdx((i) => Math.max(0, i - 1))}
                  className="arcana-secondary-btn px-3.5 py-2 rounded-lg text-xs font-medium disabled:opacity-40 whitespace-nowrap"
                >
                  {t.prevSentence}
                </button>
                <button
                  type="button"
                  disabled={activeSentenceIdx >= sentencesVi.length - 1}
                  onClick={() =>
                    setActiveSentenceIdx((i) => Math.min(sentencesVi.length - 1, i + 1))
                  }
                  className="arcana-secondary-btn px-3.5 py-2 rounded-lg text-xs font-medium disabled:opacity-40 whitespace-nowrap"
                >
                  {t.nextSentence}
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={loadingAction === 'save-trans' || sessionStatus === 'completed'}
                  onClick={() => void handleSaveStep4Translations()}
                  className="arcana-secondary-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
                >
                  {loadingAction === 'save-trans' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  <span>{t.saveTranslations}</span>
                </button>

                <button
                  type="button"
                  disabled={loadingAction === 'evaluate-en'}
                  onClick={() => void handleEvaluateStep5()}
                  className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
                >
                  {loadingAction === 'evaluate-en' ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>
                    {loadingAction === 'evaluate-en' ? t.evaluatingBtn : t.evaluateBtn}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div className="arcana-panel-soft rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-[#CBD5E1]">{t.allSentencesTitle}</h3>
            <div className="space-y-2.5">
              {sentencesVi.map((vi, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSentenceIdx(idx)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-colors ${
                    activeSentenceIdx === idx
                      ? 'bg-[#1B2640] border-[#E6C682]/50'
                      : 'bg-[#0E1525] border-[#E6C682]/10 hover:border-[#E6C682]/30'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono-tabular text-xs text-[#E6C682] mt-0.5 shrink-0">
                      0{idx + 1}
                    </span>
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-xs text-[#CBD5E1]">{vi}</p>
                      <p className="text-xs text-[#4AC8D8]">
                        {translationsEn[idx]?.trim() || t.notTranslated}
                      </p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 5 */}
      {currentStep === 5 && (
        <div className="space-y-6">
          {evaluationResult ? (
            <>
              <div className="arcana-panel rounded-2xl p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs text-emerald-400 font-medium">{t.step5Eyebrow}</p>
                    <h2 className="font-display text-2xl text-[#E6C682]">{t.step5Title}</h2>
                  </div>

                  <div className="flex items-center gap-5 bg-[#0B101D] px-5 py-3 rounded-xl border border-[#E6C682]/25">
                    <div className="text-center">
                      <span className="text-xs text-[#A8B3CC] block">Lexical</span>
                      <span className="font-mono-tabular text-lg font-semibold text-[#F1EDE4]">
                        {evaluationResult.estimatedLexicalBand.toFixed(1)}
                      </span>
                    </div>
                    <div className="text-center">
                      <span className="text-xs text-[#A8B3CC] block">Grammar</span>
                      <span className="font-mono-tabular text-lg font-semibold text-[#F1EDE4]">
                        {evaluationResult.estimatedGrammarBand.toFixed(1)}
                      </span>
                    </div>
                    <div className="text-center pl-4 border-l border-[#E6C682]/20">
                      <span className="text-xs text-[#4AC8D8] block">Overall</span>
                      <span className="font-mono-tabular text-2xl font-bold text-[#E6C682]">
                        {evaluationResult.overallBand.toFixed(1)}
                      </span>
                    </div>
                  </div>
                </div>

                <p className="text-sm text-[#E2E8F0] leading-relaxed">
                  {evaluationResult.overallSummaryVi}
                </p>

                {!uid && (
                  <div className="p-4 rounded-xl bg-amber-950/35 border border-amber-400/35 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-amber-200">{t.guestBanner}</p>
                    <button
                      type="button"
                      onClick={onRequireSignIn}
                      className="arcana-gold-btn px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap"
                    >
                      {t.signInNow}
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {evaluationResult.sentenceEvaluations.map((ev) => (
                  <div key={ev.index} className="arcana-panel rounded-xl p-5 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap items-center gap-2 text-[#A8B3CC]">
                        <span className="font-mono-tabular text-[#E6C682] font-semibold">
                          {t.sentencePrefix} {ev.index + 1}
                        </span>
                        {ev.hasMistake && ev.errorCategory && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#4AC8D8]">{ev.errorCategory}</span>
                            <span aria-hidden="true">·</span>
                            <span>{ev.subTopic}</span>
                          </>
                        )}
                      </div>
                      <span
                        className={`font-medium ${
                          ev.isAccurate ? 'text-emerald-400' : 'text-amber-300'
                        }`}
                      >
                        {ev.isAccurate ? t.accurate : t.needsFixSaved}
                      </span>
                    </div>

                    <p className="text-sm text-[#CBD5E1]">{ev.vietnameseSource}</p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-lg bg-[#0B101D] border border-white/10">
                        <span className="text-xs text-[#A8B3CC] block mb-1">
                          {t.yourAttempt}
                        </span>
                        <p className="text-sm text-[#F1EDE4]">
                          {ev.userAttempt || t.emptyAttempt}
                        </p>
                      </div>
                      <div className="p-3.5 rounded-lg bg-emerald-950/25 border border-emerald-500/30">
                        <span className="text-xs text-emerald-300 block mb-1">
                          {t.band75Suggestion}
                        </span>
                        <p className="text-sm text-[#FFFDF8] font-medium">
                          {ev.correctedEnglish}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-[#A8B3CC] leading-relaxed">
                      {ev.feedbackVi}
                    </p>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="arcana-panel rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-[#E6C682]">
                <FileText className="w-5 h-5" />
                <h2 className="font-display text-xl">{t.completedTitle}</h2>
              </div>
              {savedSummaryText && (
                <p className="text-sm text-[#E2E8F0] whitespace-pre-line leading-relaxed">
                  {savedSummaryText}
                </p>
              )}
              <div className="space-y-3 pt-2">
                {sentencesVi.map((vi, idx) => (
                  <div key={idx} className="arcana-panel-soft rounded-xl p-4 space-y-1">
                    <p className="text-xs text-[#A8B3CC]">{vi}</p>
                    <p className="text-sm text-[#F1EDE4]">
                      {translationsEn[idx] || t.noTranslationSaved}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onBackHome}
              className="arcana-secondary-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{t.backHomeArchive}</span>
            </button>
            <button
              type="button"
              onClick={() => void handleGeneratePrompt(taskType)}
              className="arcana-gold-btn inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold whitespace-nowrap"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{t.practiceNewPrompt}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
