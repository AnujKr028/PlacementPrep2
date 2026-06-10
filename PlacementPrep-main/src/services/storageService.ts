// ============================================================
// LOCAL STORAGE SERVICE
// Simulates the MongoDB database layer using browser localStorage.
// Tracks question history to prevent daily repetition.
// ============================================================

import type { Question, DailyStats, Category } from '../types';

const KEYS = {
  QUESTIONS: 'prepmcq_questions',        // All stored questions
  DAILY_STATS: 'prepmcq_daily_stats',    // Per-day performance records
  SEEN_IDS: 'prepmcq_seen_ids',          // Set of all previously seen question IDs
};

// ── QUESTION STORAGE ─────────────────────────────────────────

/** Save an array of questions to localStorage (deduplicates by ID) */
export function saveQuestions(questions: Question[]): void {
  const existing = getAllQuestions();
  const existingIds = new Set(existing.map(q => q.id));

  // Only add questions we haven't seen before
  const newQuestions = questions.filter(q => !existingIds.has(q.id));
  const updated = [...existing, ...newQuestions];

  // Keep only the most recent 500 questions to prevent storage bloat
  const trimmed = updated.slice(-500);
  localStorage.setItem(KEYS.QUESTIONS, JSON.stringify(trimmed));

  // Track seen IDs separately for quick lookup
  const seenIds = getSeenQuestionIds();
  newQuestions.forEach(q => seenIds.add(q.id));
  localStorage.setItem(KEYS.SEEN_IDS, JSON.stringify([...seenIds]));
}

/** Retrieve all stored questions */
export function getAllQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(KEYS.QUESTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Get questions filtered by category */
export function getQuestionsByCategory(category: Category): Question[] {
  const all = getAllQuestions();
  if (category === 'Mixed') return all;
  return all.filter(q => q.category === category);
}

/** Get set of all seen question IDs (used to avoid repetition in prompts) */
export function getSeenQuestionIds(): Set<string> {
  try {
    const raw = localStorage.getItem(KEYS.SEEN_IDS);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch {
    return new Set();
  }
}

/** Get previously seen question TEXTS for the prompt (to tell Cohere to avoid them) */
export function getSeenQuestionTexts(category: Category, limit = 30): string[] {
  const questions = getQuestionsByCategory(category);
  return questions
    .slice(-limit)  // Only pass the most recent ones to avoid prompt overflow
    .map(q => q.question);
}

/** Check if a question ID has been seen before */
export function isQuestionSeen(id: string): boolean {
  return getSeenQuestionIds().has(id);
}

/** Filter out already-seen questions from a new batch */
export function filterNewQuestions(questions: Question[]): Question[] {
  const seen = getSeenQuestionIds();
  return questions.filter(q => !seen.has(q.id));
}

// ── DAILY STATS STORAGE ──────────────────────────────────────

/** Save stats for today's quiz session */
export function saveDailyStats(stats: DailyStats): void {
  const all = getAllDailyStats();
  // Remove existing entry for same date + category if any
  const filtered = all.filter(
    s => !(s.date === stats.date && s.category === stats.category)
  );
  const updated = [...filtered, stats];
  localStorage.setItem(KEYS.DAILY_STATS, JSON.stringify(updated));
}

/** Get all historical daily stats */
export function getAllDailyStats(): DailyStats[] {
  try {
    const raw = localStorage.getItem(KEYS.DAILY_STATS);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

/** Get today's stats for a specific category */
export function getTodayStats(category: Category): DailyStats | null {
  const today = new Date().toISOString().split('T')[0];
  const all = getAllDailyStats();
  return all.find(s => s.date === today && s.category === category) ?? null;
}

/** Calculate lifetime stats across all sessions */
export function getLifetimeStats(): {
  totalSessions: number;
  totalQuestions: number;
  totalCorrect: number;
  accuracy: number;
} {
  const all = getAllDailyStats();
  const totalSessions = all.length;
  const totalQuestions = all.reduce((sum, s) => sum + s.totalQuestions, 0);
  const totalCorrect = all.reduce((sum, s) => sum + s.correctAnswers, 0);
  const accuracy = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
  return { totalSessions, totalQuestions, totalCorrect, accuracy };
}

/** Clear all stored data (factory reset) */
export function clearAllData(): void {
  Object.values(KEYS).forEach(key => localStorage.removeItem(key));
}
