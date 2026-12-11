import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Headphones,
  LogIn,
  LogOut,
  Mic,
  PenTool,
  Trash2,
} from 'lucide-react';
import { auth, signInWithGoogle, signOutUser } from './firebase';
import {
  awardXpAndProgress,
  deleteMistake,
  deleteWritingSession,
  ensureUserProfile,
  listMistakes,
  listWritingSessions,
  updateMistakeMastery,
  updateTargetBand,
} from './services/firestoreService';
import type {
  MasteryStatus,
  MistakeItem,
  SkillId,
  UserProfile,
  WritingSession,
  WritingTaskType,
} from './types';
import { TRANSLATIONS, type AppLang } from './i18n/translations';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LanguageToggle } from './components/LanguageToggle';
import { MistakeReviewArchive } from './components/MistakeReviewArchive';
import { ReadingQuestWorkspace } from './components/ReadingQuestWorkspace';
import { SkillPlaceholderModal } from './components/SkillPlaceholderModal';
import { WritingQuestWorkspace } from './components/WritingQuestWorkspace';

type ActiveView = 'home' | 'writing' | 'reading' | 'mistakes';

const TARGET_BAND_OPTIONS = [6.0, 6.5, 7.0, 7.5, 8.0, 8.5];

export default function App() {
  const [lang, setLang] = useState<AppLang>(() => {
    if (typeof window !== 'undefined' && window.localStorage.getItem('arcana_lang') === 'en') {
      return 'en';
    }
    return 'vi';
  });

  const t = TRANSLATIONS[lang];

  function handleChangeLang(nextLang: AppLang) {
    setLang(nextLang);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('arcana_lang', nextLang);
      document.documentElement.lang = nextLang;
    }
  }

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<WritingSession[]>([]);
  const [mistakes, setMistakes] = useState<MistakeItem[]>([]);
  const [loadingUserData, setLoadingUserData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [writingTaskType, setWritingTaskType] = useState<WritingTaskType>('task2');
  const [resumedSession, setResumedSession] = useState<WritingSession | null>(null);
  const [modalSkill, setModalSkill] = useState<Exclude<SkillId, 'writing'> | null>(null);

  const loadUserWorkspace = useCallback(async (currentUser: User) => {
    setLoadingUserData(true);
    try {
      const prof = await ensureUserProfile(currentUser);
      setProfile(prof);
      const [sessList, mistakeList] = await Promise.all([
        listWritingSessions(currentUser.uid),
        listMistakes(currentUser.uid),
      ]);
      setSessions(sessList);
      setMistakes(mistakeList);
    } finally {
      setLoadingUserData(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (firebaseUser) {
        void loadUserWorkspace(firebaseUser);
      } else {
        setProfile(null);
        setSessions([]);
        setMistakes([]);
      }
    });
    return unsubscribe;
  }, [loadUserWorkspace]);

  async function handleSignIn() {
    setAuthError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (!msg.includes('popup-closed-by-user')) {
        setAuthError(t.errors.authFailed);
      }
    }
  }

  async function handleSignOut() {
    await signOutUser();
    setActiveView('home');
    setResumedSession(null);
  }

  function handleOpenWriting(taskType: WritingTaskType, session: WritingSession | null = null) {
    setWritingTaskType(taskType);
    setResumedSession(session);
    setActiveView('writing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  async function handleRefreshUserData() {
    if (!user) return;
    const [sessList, mistakeList] = await Promise.all([
      listWritingSessions(user.uid),
      listMistakes(user.uid),
    ]);
    setSessions(sessList);
    setMistakes(mistakeList);
  }

  async function handleQuestCompleted(xpDelta: number, incrementCompleted: boolean) {
    if (!user || !profile) return;
    if (xpDelta === 0 && !incrementCompleted) return;
    const updated = await awardXpAndProgress(
      user.uid,
      profile.xp,
      profile.completedCount,
      xpDelta,
      incrementCompleted,
    );
    setProfile((prev) => (prev ? { ...prev, ...updated } : prev));
  }

  async function handleTargetBandChange(nextBand: number) {
    if (!user || !profile) return;
    setProfile({ ...profile, targetBand: nextBand });
    await updateTargetBand(user.uid, nextBand);
  }

  async function handleToggleMistakeMastery(mistakeId: string, nextStatus: MasteryStatus) {
    if (!user) return;
    await updateMistakeMastery(user.uid, mistakeId, nextStatus);
    setMistakes((prev) =>
      prev.map((m) => (m.id === mistakeId ? { ...m, masteryStatus: nextStatus } : m)),
    );
  }

  async function handleDeleteMistake(mistakeId: string) {
    if (!user) return;
    await deleteMistake(user.uid, mistakeId);
    setMistakes((prev) => prev.filter((m) => m.id !== mistakeId));
  }

  async function handlePracticePassed(mistakeId: string) {
    if (!user) return;
    await updateMistakeMastery(user.uid, mistakeId, 'mastered');
    setMistakes((prev) =>
      prev.map((m) => (m.id === mistakeId ? { ...m, masteryStatus: 'mastered' } : m)),
    );
    if (profile) {
      const updated = await awardXpAndProgress(
        user.uid,
        profile.xp,
        profile.completedCount,
        25,
        false,
      );
      setProfile((prev) => (prev ? { ...prev, ...updated } : prev));
    }
  }

  async function handleDeleteSession(sessionId: string) {
    if (!user) return;
    await deleteWritingSession(user.uid, sessionId);
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-[#0B101D] text-[#F1EDE4]">
        {/* Top Bar Contract: 3 zones separated by gap-8 */}
        <header className="sticky top-0 z-40 border-b border-[#E6C682]/20 bg-[#0B101D]/90 backdrop-blur-md">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
            <button
              type="button"
              onClick={() => {
                setActiveView('home');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="font-display text-lg sm:text-xl font-bold tracking-wide text-[#E6C682] whitespace-nowrap shrink-0 hover:brightness-110 transition-all"
            >
              Arcana IELTS
            </button>

            <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#CBD5E1]">
              <button
                type="button"
                onClick={() => setActiveView('home')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6C682] ${
                  activeView === 'home' ? 'text-[#E6C682] underline underline-offset-8' : ''
                }`}
              >
                {t.nav.home}
              </button>
              <button
                type="button"
                onClick={() => handleOpenWriting('task2', null)}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6C682] ${
                  activeView === 'writing' ? 'text-[#E6C682] underline underline-offset-8' : ''
                }`}
              >
                {t.nav.writing}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveView('reading');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6C682] ${
                  activeView === 'reading' ? 'text-[#E6C682] underline underline-offset-8' : ''
                }`}
              >
                {t.nav.reading}
              </button>
              <button
                type="button"
                onClick={() => setActiveView('mistakes')}
                className={`whitespace-nowrap shrink-0 transition-colors hover:text-[#E6C682] ${
                  activeView === 'mistakes' ? 'text-[#E6C682] underline underline-offset-8' : ''
                }`}
              >
                {t.nav.mistakes}
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveView('home');
                  setTimeout(() => {
                    document.getElementById('skills-hub')?.scrollIntoView({ behavior: 'smooth' });
                  }, 50);
                }}
                className="whitespace-nowrap shrink-0 transition-colors hover:text-[#E6C682]"
              >
                {t.nav.skills}
              </button>
            </nav>

            <div className="flex items-center shrink-0">
              {!authReady ? (
                <span className="text-xs text-[#A8B3CC] whitespace-nowrap">
                  {t.nav.connecting}
                </span>
              ) : user ? (
                <button
                  type="button"
                  title={t.nav.signOutTitle}
                  onClick={() => void handleSignOut()}
                  className="arcana-secondary-btn inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap shrink-0"
                >
                  {user.photoURL && (
                    <img
                      src={user.photoURL}
                      alt={profile?.displayName || 'Avatar'}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  )}
                  <span className="max-w-[120px] truncate">
                    {profile?.displayName || user.displayName || t.nav.defaultScholar}
                  </span>
                  <LogOut className="w-3.5 h-3.5 text-[#A8B3CC]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleSignIn()}
                  className="arcana-gold-btn inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-4 h-4" />
                  <span>{t.nav.signIn}</span>
                </button>
              )}
            </div>
          </div>
        </header>

        {authError && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-4 w-full">
            <div className="rounded-xl bg-rose-950/50 border border-rose-400/40 px-4 py-2.5 text-xs text-rose-200">
              {authError}
            </div>
          </div>
        )}

        <main className="flex-1">
          {activeView === 'writing' ? (
            <WritingQuestWorkspace
              lang={lang}
              onChangeLang={handleChangeLang}
              uid={user?.uid || null}
              initialSession={resumedSession}
              initialTaskType={writingTaskType}
              onBackHome={() => setActiveView('home')}
              onSessionSaved={handleRefreshUserData}
              onQuestCompleted={handleQuestCompleted}
              onRequireSignIn={() => void handleSignIn()}
            />
          ) : activeView === 'reading' ? (
            <ReadingQuestWorkspace
              lang={lang}
              onChangeLang={handleChangeLang}
              onBackHome={() => setActiveView('home')}
              onQuestCompleted={handleQuestCompleted}
            />
          ) : activeView === 'mistakes' ? (
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
              <MistakeReviewArchive
                lang={lang}
                onChangeLang={handleChangeLang}
                mistakes={mistakes}
                isSignedIn={Boolean(user)}
                onSignIn={() => void handleSignIn()}
                onToggleMastery={handleToggleMistakeMastery}
                onDeleteMistake={handleDeleteMistake}
                onPracticePassed={handlePracticePassed}
              />
            </div>
          ) : (
            <div className="space-y-14 pb-16">
              {/* Hero World Stage */}
              <section className="relative overflow-hidden border-b border-[#E6C682]/20">
                <div className="relative h-[430px] sm:h-[460px] w-full">
                  <img
                    src="/src/assets/images/hero_celestial_citadel_1796912326269.jpg"
                    alt="Arcana IELTS Academy"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B101D] via-[#0B101D]/60 to-[#0B101D]/25" />

                  {/* Language Switcher in Hero Top-Right */}
                  <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
                    <LanguageToggle lang={lang} onChange={handleChangeLang} />
                  </div>

                  <div className="absolute inset-0 max-w-7xl mx-auto px-4 sm:px-6 flex flex-col justify-end pb-10 sm:pb-12">
                    <div className="max-w-2xl space-y-4">
                      <p className="text-xs sm:text-sm text-[#4AC8D8] font-medium">
                        {t.hero.eyebrow}
                      </p>
                      <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#FFFDF8] leading-tight text-balance">
                        {t.hero.title}
                      </h1>
                      <p className="text-sm sm:text-base text-[#CBD5E1] leading-relaxed">
                        {t.hero.subtitle}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => handleOpenWriting('task2', null)}
                          className="arcana-gold-btn inline-flex items-center gap-2 px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap"
                        >
                          <span>{t.hero.enterWriting}</span>
                          <ArrowRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveView('mistakes')}
                          className="arcana-secondary-btn px-5 py-3 rounded-lg text-sm font-medium whitespace-nowrap"
                        >
                          {t.hero.openMistakes}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4-Column RPG Learner Status Strip */}
                <div className="bg-[#0E1526]/95 border-t border-[#E6C682]/15">
                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 grid grid-cols-2 lg:grid-cols-4 gap-5">
                    <div className="space-y-1">
                      <span className="text-xs text-[#A8B3CC] block">{t.hero.levelLabel}</span>
                      <span className="font-mono-tabular text-xl font-bold text-[#E6C682]">
                        Lv. {profile?.level ?? 1}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-[#A8B3CC] block">{t.hero.xpLabel}</span>
                      <span className="font-mono-tabular text-xl font-bold text-[#F1EDE4]">
                        {profile?.xp ?? 0} XP
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-[#A8B3CC] block">
                        {t.hero.completedLabel}
                      </span>
                      <span className="font-mono-tabular text-xl font-bold text-[#4AC8D8]">
                        {profile?.completedCount ?? 0} {t.hero.completedUnit}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <span className="text-xs text-[#A8B3CC] block">
                        {t.hero.targetBandLabel}
                      </span>
                      {user && profile ? (
                        <select
                          aria-label={t.hero.targetBandAria}
                          value={profile.targetBand}
                          onChange={(e) => void handleTargetBandChange(Number(e.target.value))}
                          className="font-mono-tabular bg-[#161F34] border border-[#E6C682]/35 rounded-lg px-3 py-1 text-sm font-semibold text-[#E6C682] focus:outline-none focus:border-[#E6C682]"
                        >
                          {TARGET_BAND_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              Band {b.toFixed(1)}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <span className="font-mono-tabular text-xl font-bold text-[#E6C682]">
                          7.0+
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </section>

              {/* 4-Skill Adventure Hub */}
              <section id="skills-hub" className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
                <div className="space-y-1.5">
                  <p className="text-xs text-[#4AC8D8] font-medium">{t.skills.eyebrow}</p>
                  <h2 className="font-display text-2xl sm:text-3xl text-[#F1EDE4]">
                    {t.skills.title}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
                  <article className="arcana-panel rounded-2xl overflow-hidden flex flex-col justify-between border-[#E6C682]/45">
                    <div>
                      <div className="relative h-44 w-full overflow-hidden">
                        <img
                          src="/src/assets/images/skill_writing_emblem_1796912326443.jpg"
                          alt={t.skills.writingTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151E33] via-transparent to-transparent" />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#4AC8D8] font-medium">{t.skills.writingTag}</span>
                          <PenTool className="w-4 h-4 text-[#E6C682]" />
                        </div>
                        <h3 className="font-display text-xl text-[#E6C682]">
                          {t.skills.writingTitle}
                        </h3>
                        <p className="text-xs text-[#A8B3CC] leading-relaxed">
                          {t.skills.writingDesc}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0 grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => handleOpenWriting('task1', null)}
                        className="arcana-secondary-btn py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap"
                      >
                        {t.skills.practiceTask1}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenWriting('task2', null)}
                        className="arcana-gold-btn py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap"
                      >
                        {t.skills.practiceTask2}
                      </button>
                    </div>
                  </article>

                  <article className="arcana-panel rounded-2xl overflow-hidden flex flex-col justify-between border-[#4AC8D8]/35">
                    <div>
                      <div className="relative h-44 w-full overflow-hidden">
                        <img
                          src="/src/assets/images/skill_reading_emblem_1796912327321.jpg"
                          alt={t.skills.readingTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151E33] via-transparent to-transparent" />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#4AC8D8] font-medium">{t.skills.readingTag}</span>
                          <BookOpen className="w-4 h-4 text-[#4AC8D8]" />
                        </div>
                        <h3 className="font-display text-xl text-[#F1EDE4]">
                          {t.skills.readingTitle}
                        </h3>
                        <p className="text-xs text-[#A8B3CC] leading-relaxed">
                          {t.skills.readingDesc}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveView('reading');
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="arcana-gold-btn w-full py-2 px-3 rounded-lg text-xs font-semibold whitespace-nowrap"
                      >
                        {t.skills.enterReading}
                      </button>
                    </div>
                  </article>

                  <article className="arcana-panel rounded-2xl overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="relative h-44 w-full overflow-hidden">
                        <img
                          src="/src/assets/images/skill_listening_emblem_1796912326731.jpg"
                          alt={t.skills.listeningTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151E33] via-transparent to-transparent" />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#A8B3CC]">{t.skills.readyTag}</span>
                          <Headphones className="w-4 h-4 text-[#A8B3CC]" />
                        </div>
                        <h3 className="font-display text-xl text-[#F1EDE4]">
                          {t.skills.listeningTitle}
                        </h3>
                        <p className="text-xs text-[#A8B3CC] leading-relaxed">
                          {t.skills.listeningDesc}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        onClick={() => setModalSkill('listening')}
                        className="arcana-secondary-btn w-full py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap"
                      >
                        {t.skills.viewRoadmap}
                      </button>
                    </div>
                  </article>

                  <article className="arcana-panel rounded-2xl overflow-hidden flex flex-col justify-between">
                    <div>
                      <div className="relative h-44 w-full overflow-hidden">
                        <img
                          src="/src/assets/images/skill_speaking_emblem_1796912328911.jpg"
                          alt={t.skills.speakingTitle}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-85"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#151E33] via-transparent to-transparent" />
                      </div>
                      <div className="p-5 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-[#A8B3CC]">{t.skills.readyTag}</span>
                          <Mic className="w-4 h-4 text-[#A8B3CC]" />
                        </div>
                        <h3 className="font-display text-xl text-[#F1EDE4]">
                          {t.skills.speakingTitle}
                        </h3>
                        <p className="text-xs text-[#A8B3CC] leading-relaxed">
                          {t.skills.speakingDesc}
                        </p>
                      </div>
                    </div>

                    <div className="p-5 pt-0">
                      <button
                        type="button"
                        onClick={() => setModalSkill('speaking')}
                        className="arcana-secondary-btn w-full py-2 px-3 rounded-lg text-xs font-medium whitespace-nowrap"
                      >
                        {t.skills.viewRoadmap}
                      </button>
                    </div>
                  </article>
                </div>
              </section>

              {/* Mistake Review Archive Section on Homepage */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6">
                <MistakeReviewArchive
                  lang={lang}
                  mistakes={mistakes}
                  isSignedIn={Boolean(user)}
                  onSignIn={() => void handleSignIn()}
                  onToggleMastery={handleToggleMistakeMastery}
                  onDeleteMistake={handleDeleteMistake}
                  onPracticePassed={handlePracticePassed}
                  compact
                  onOpenFullArchive={() => setActiveView('mistakes')}
                />
              </div>

              {/* Saved Writing Sessions History */}
              {user && (
                <section className="max-w-7xl mx-auto px-4 sm:px-6 space-y-5">
                  <div className="space-y-1">
                    <p className="text-xs text-[#4AC8D8] font-medium">{t.sessions.eyebrow}</p>
                    <h2 className="font-display text-2xl text-[#F1EDE4]">{t.sessions.title}</h2>
                  </div>

                  {loadingUserData ? (
                    <div className="arcana-panel-soft rounded-xl p-6 text-sm text-[#A8B3CC]">
                      {t.sessions.loading}
                    </div>
                  ) : sessions.length === 0 ? (
                    <div className="arcana-panel-soft rounded-xl p-6 text-sm text-[#A8B3CC]">
                      {t.sessions.empty}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {sessions.map((sess) => (
                        <article
                          key={sess.id}
                          className="arcana-panel rounded-xl p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs text-[#A8B3CC]">
                              <span>
                                {sess.taskType === 'task1' ? 'Task 1' : 'Task 2'} ·{' '}
                                {sess.topicCategory}
                              </span>
                              <span
                                className={`inline-flex items-center gap-1 font-medium ${
                                  sess.status === 'completed'
                                    ? 'text-emerald-400'
                                    : 'text-[#E6C682]'
                                }`}
                              >
                                {sess.status === 'completed' ? (
                                  <>
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>{t.sessions.completed}</span>
                                  </>
                                ) : (
                                  <>
                                    <Clock className="w-3.5 h-3.5" />
                                    <span>
                                      {t.sessions.stepPrefix} {sess.currentStep}/5
                                    </span>
                                  </>
                                )}
                              </span>
                            </div>

                            <h3 className="text-sm font-semibold text-[#F1EDE4] line-clamp-2">
                              {sess.promptTitle}
                            </h3>
                            <p className="text-xs text-[#A8B3CC] line-clamp-2">
                              {sess.promptText}
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#E6C682]/15">
                            <button
                              type="button"
                              onClick={() => handleOpenWriting(sess.taskType, sess)}
                              className="arcana-secondary-btn px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap"
                            >
                              {sess.status === 'completed'
                                ? t.sessions.review
                                : t.sessions.continueWork}
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteSession(sess.id)}
                              aria-label={t.sessions.deleteAria}
                              className="p-2 rounded-lg text-[#94A3B8] hover:text-rose-300 hover:bg-rose-950/30 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </main>

        <footer className="border-t border-[#E6C682]/15 bg-[#080C16] py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#94A3B8]">
            <span>{t.footer.left}</span>
            <div className="flex flex-wrap items-center gap-4">
              <span>{t.footer.right}</span>
              <LanguageToggle lang={lang} onChange={handleChangeLang} />
            </div>
          </div>
        </footer>

        <SkillPlaceholderModal
          lang={lang}
          skill={modalSkill}
          onClose={() => setModalSkill(null)}
          onGoToWriting={() => handleOpenWriting('task2', null)}
        />
      </div>
    </ErrorBoundary>
  );
}
