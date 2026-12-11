import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type {
  MasteryStatus,
  MistakeItem,
  StepEvaluation,
  UserProfile,
  WritingSession,
  WritingTaskType,
} from '../types';

function clampStr(val: string | undefined, maxLen: number): string {
  if (!val) return '';
  return val.slice(0, maxLen);
}

function clampListStr(arr: string[] | undefined, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr.slice(0, maxItems).map((item) => clampStr(String(item), maxLen));
}

function clampListNum(arr: number[] | undefined, maxItems: number): number[] {
  if (!Array.isArray(arr)) return [];
  return arr.slice(0, maxItems).map((n) => (typeof n === 'number' && Number.isFinite(n) ? n : 0));
}

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  return Date.now();
}

function makeSlugId(prefix: string, input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const hex = (hash >>> 0).toString(16);
  return `${prefix}_${hex}`.slice(0, 64);
}

export async function ensureUserProfile(user: User): Promise<UserProfile> {
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data();
      return {
        uid: String(data.uid),
        displayName: String(data.displayName || user.displayName || 'Học viên'),
        photoUrl: data.photoUrl ? String(data.photoUrl) : undefined,
        xp: Number(data.xp ?? 0),
        level: Number(data.level ?? 1),
        completedCount: Number(data.completedCount ?? 0),
        targetBand: Number(data.targetBand ?? 7.0),
      };
    }

    const newProfile = {
      uid: user.uid,
      displayName: clampStr(user.displayName || user.email?.split('@')[0] || 'Nhà Lữ Hành', 100),
      photoUrl: clampStr(user.photoURL || '', 500),
      xp: 0,
      level: 1,
      completedCount: 0,
      targetBand: 7.0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, newProfile);
    return {
      uid: newProfile.uid,
      displayName: newProfile.displayName,
      photoUrl: newProfile.photoUrl,
      xp: 0,
      level: 1,
      completedCount: 0,
      targetBand: 7.0,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateTargetBand(uid: string, targetBand: number): Promise<void> {
  const path = `users/${uid}`;
  try {
    const bounded = Math.min(9.0, Math.max(4.0, Math.round(targetBand * 2) / 2));
    await updateDoc(doc(db, 'users', uid), {
      targetBand: bounded,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function awardXpAndProgress(
  uid: string,
  currentXp: number,
  currentCompleted: number,
  xpDelta: number,
  incrementCompleted: boolean,
): Promise<{ xp: number; level: number; completedCount: number }> {
  const path = `users/${uid}`;
  const nextXp = Math.max(0, currentXp + xpDelta);
  const nextLevel = Math.max(1, Math.floor(nextXp / 200) + 1);
  const nextCompleted = incrementCompleted ? currentCompleted + 1 : currentCompleted;

  try {
    await updateDoc(doc(db, 'users', uid), {
      xp: nextXp,
      level: nextLevel,
      completedCount: nextCompleted,
      updatedAt: serverTimestamp(),
    });
    return { xp: nextXp, level: nextLevel, completedCount: nextCompleted };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function createWritingSession(
  uid: string,
  sessionInput: Omit<WritingSession, 'id' | 'userId' | 'createdAtMs' | 'updatedAtMs'>,
): Promise<WritingSession> {
  const sessionId = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const path = `users/${uid}/writingSessions/${sessionId}`;

  const payload = {
    userId: uid,
    taskType: sessionInput.taskType,
    topicCategory: clampStr(sessionInput.topicCategory || 'Tổng hợp', 80),
    promptTitle: clampStr(sessionInput.promptTitle, 200),
    promptText: clampStr(sessionInput.promptText, 3000),
    chartType: sessionInput.chartType || 'none',
    chartTitle: clampStr(sessionInput.chartTitle, 200),
    chartUnit: clampStr(sessionInput.chartUnit, 60),
    chartLabels: clampListStr(sessionInput.chartLabels, 12, 60),
    chartSeriesAName: clampStr(sessionInput.chartSeriesAName, 80),
    chartSeriesAValues: clampListNum(sessionInput.chartSeriesAValues, 12),
    chartSeriesBName: clampStr(sessionInput.chartSeriesBName, 80),
    chartSeriesBValues: clampListNum(sessionInput.chartSeriesBValues, 12),
    outline: clampListStr(sessionInput.outline, 15, 500),
    vietnameseDraft: clampStr(sessionInput.vietnameseDraft, 8000),
    enhancedVietnamese: clampStr(sessionInput.enhancedVietnamese, 10000),
    enhancementExplanation: clampStr(sessionInput.enhancementExplanation, 6000),
    estimatedBandBefore: Number(sessionInput.estimatedBandBefore ?? 0),
    estimatedBandAfter: Number(sessionInput.estimatedBandAfter ?? 0),
    sentencesVi: clampListStr(sessionInput.sentencesVi, 40, 1000),
    translationsEn: clampListStr(sessionInput.translationsEn, 40, 1000),
    feedbackSummary: clampStr(sessionInput.feedbackSummary, 8000),
    currentStep: Math.min(5, Math.max(1, sessionInput.currentStep || 1)),
    status: 'in_progress' as const,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, 'users', uid, 'writingSessions', sessionId), payload);
    const now = Date.now();
    return {
      ...payload,
      id: sessionId,
      createdAtMs: now,
      updatedAtMs: now,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateWritingSessionStep(
  uid: string,
  sessionId: string,
  currentStep: number,
): Promise<void> {
  const path = `users/${uid}/writingSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'writingSessions', sessionId), {
      currentStep: Math.min(5, Math.max(1, currentStep)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveStep2Draft(
  uid: string,
  sessionId: string,
  vietnameseDraft: string,
  currentStep: number,
): Promise<void> {
  const path = `users/${uid}/writingSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'writingSessions', sessionId), {
      vietnameseDraft: clampStr(vietnameseDraft, 8000),
      currentStep: Math.min(5, Math.max(1, currentStep)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveStep3Enhancement(
  uid: string,
  sessionId: string,
  data: {
    vietnameseDraft: string;
    enhancedVietnamese: string;
    enhancementExplanation: string;
    estimatedBandBefore: number;
    estimatedBandAfter: number;
    sentencesVi: string[];
    translationsEn: string[];
    currentStep: number;
  },
): Promise<void> {
  const path = `users/${uid}/writingSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'writingSessions', sessionId), {
      vietnameseDraft: clampStr(data.vietnameseDraft, 8000),
      enhancedVietnamese: clampStr(data.enhancedVietnamese, 10000),
      enhancementExplanation: clampStr(data.enhancementExplanation, 6000),
      estimatedBandBefore: Math.min(9.0, Math.max(0, data.estimatedBandBefore)),
      estimatedBandAfter: Math.min(9.0, Math.max(0, data.estimatedBandAfter)),
      sentencesVi: clampListStr(data.sentencesVi, 40, 1000),
      translationsEn: clampListStr(data.translationsEn, 40, 1000),
      currentStep: Math.min(5, Math.max(1, data.currentStep)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveStep4Translations(
  uid: string,
  sessionId: string,
  translationsEn: string[],
  currentStep: number,
): Promise<void> {
  const path = `users/${uid}/writingSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'writingSessions', sessionId), {
      translationsEn: clampListStr(translationsEn, 40, 1000),
      currentStep: Math.min(5, Math.max(1, currentStep)),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function completeStep5Quest(
  uid: string,
  sessionId: string,
  translationsEn: string[],
  feedbackSummary: string,
): Promise<void> {
  const path = `users/${uid}/writingSessions/${sessionId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'writingSessions', sessionId), {
      translationsEn: clampListStr(translationsEn, 40, 1000),
      feedbackSummary: clampStr(feedbackSummary, 8000),
      currentStep: 5,
      status: 'completed',
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function listWritingSessions(uid: string): Promise<WritingSession[]> {
  const path = `users/${uid}/writingSessions`;
  try {
    const q = query(
      collection(db, 'users', uid, 'writingSessions'),
      where('userId', '==', uid),
      limit(30),
    );
    const snap = await getDocs(q);
    const sessions: WritingSession[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        taskType: (data.taskType === 'task1' ? 'task1' : 'task2') as WritingTaskType,
        topicCategory: String(data.topicCategory || ''),
        promptTitle: String(data.promptTitle || ''),
        promptText: String(data.promptText || ''),
        chartType: data.chartType || 'none',
        chartTitle: data.chartTitle ? String(data.chartTitle) : '',
        chartUnit: data.chartUnit ? String(data.chartUnit) : '',
        chartLabels: Array.isArray(data.chartLabels) ? data.chartLabels : [],
        chartSeriesAName: data.chartSeriesAName ? String(data.chartSeriesAName) : '',
        chartSeriesAValues: Array.isArray(data.chartSeriesAValues) ? data.chartSeriesAValues : [],
        chartSeriesBName: data.chartSeriesBName ? String(data.chartSeriesBName) : '',
        chartSeriesBValues: Array.isArray(data.chartSeriesBValues) ? data.chartSeriesBValues : [],
        outline: Array.isArray(data.outline) ? data.outline : [],
        vietnameseDraft: data.vietnameseDraft ? String(data.vietnameseDraft) : '',
        enhancedVietnamese: data.enhancedVietnamese ? String(data.enhancedVietnamese) : '',
        enhancementExplanation: data.enhancementExplanation ? String(data.enhancementExplanation) : '',
        estimatedBandBefore: typeof data.estimatedBandBefore === 'number' ? data.estimatedBandBefore : 0,
        estimatedBandAfter: typeof data.estimatedBandAfter === 'number' ? data.estimatedBandAfter : 0,
        sentencesVi: Array.isArray(data.sentencesVi) ? data.sentencesVi : [],
        translationsEn: Array.isArray(data.translationsEn) ? data.translationsEn : [],
        feedbackSummary: data.feedbackSummary ? String(data.feedbackSummary) : '',
        currentStep: Number(data.currentStep ?? 1),
        status: data.status === 'completed' ? 'completed' : 'in_progress',
        createdAtMs: toMillis(data.createdAt),
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
    return sessions.sort((a, b) => (b.updatedAtMs ?? 0) - (a.updatedAtMs ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteWritingSession(uid: string, sessionId: string): Promise<void> {
  const path = `users/${uid}/writingSessions/${sessionId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'writingSessions', sessionId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveOrIncrementMistake(
  uid: string,
  sessionId: string,
  taskType: WritingTaskType,
  item: StepEvaluation,
): Promise<void> {
  const category = clampStr(item.errorCategory || 'Ngữ pháp & Thì (Grammar & Tenses)', 80);
  const subTopic = clampStr(item.subTopic || 'Lỗi diễn đạt', 120);
  const mistakeId = makeSlugId('mk', `${category}::${subTopic}`);
  const path = `users/${uid}/mistakes/${mistakeId}`;
  const ref = doc(db, 'users', uid, 'mistakes', mistakeId);

  try {
    const existingSnap = await getDoc(ref);
    if (existingSnap.exists()) {
      const prevCount = Number(existingSnap.data().occurrenceCount ?? 1);
      await updateDoc(ref, {
        occurrenceCount: Math.min(10000, prevCount + 1),
        vietnameseSource: clampStr(item.vietnameseSource || 'Câu luyện tập', 1000),
        userAttempt: clampStr(item.userAttempt || '(Bỏ trống)', 1000),
        correctedEnglish: clampStr(item.correctedEnglish, 1000),
        explanationVi: clampStr(item.feedbackVi, 2000),
        masteryStatus: 'needs_review',
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        userId: uid,
        sessionId,
        taskType,
        category,
        subTopic,
        vietnameseSource: clampStr(item.vietnameseSource || 'Câu luyện tập', 1000),
        userAttempt: clampStr(item.userAttempt || '(Bỏ trống)', 1000),
        correctedEnglish: clampStr(item.correctedEnglish, 1000),
        explanationVi: clampStr(item.feedbackVi, 2000),
        occurrenceCount: 1,
        masteryStatus: 'needs_review',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function listMistakes(uid: string): Promise<MistakeItem[]> {
  const path = `users/${uid}/mistakes`;
  try {
    const q = query(
      collection(db, 'users', uid, 'mistakes'),
      where('userId', '==', uid),
      limit(50),
    );
    const snap = await getDocs(q);
    const items: MistakeItem[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId),
        sessionId: String(data.sessionId),
        taskType: (data.taskType === 'task1' ? 'task1' : 'task2') as WritingTaskType,
        category: String(data.category || ''),
        subTopic: String(data.subTopic || ''),
        vietnameseSource: String(data.vietnameseSource || ''),
        userAttempt: String(data.userAttempt || ''),
        correctedEnglish: String(data.correctedEnglish || ''),
        explanationVi: String(data.explanationVi || ''),
        occurrenceCount: Number(data.occurrenceCount ?? 1),
        masteryStatus: data.masteryStatus === 'mastered' ? 'mastered' : 'needs_review',
        updatedAtMs: toMillis(data.updatedAt),
      };
    });
    return items.sort((a, b) => {
      if (a.masteryStatus !== b.masteryStatus) {
        return a.masteryStatus === 'needs_review' ? -1 : 1;
      }
      return b.occurrenceCount - a.occurrenceCount;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateMistakeMastery(
  uid: string,
  mistakeId: string,
  masteryStatus: MasteryStatus,
): Promise<void> {
  const path = `users/${uid}/mistakes/${mistakeId}`;
  try {
    await updateDoc(doc(db, 'users', uid, 'mistakes', mistakeId), {
      masteryStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMistake(uid: string, mistakeId: string): Promise<void> {
  const path = `users/${uid}/mistakes/${mistakeId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'mistakes', mistakeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
