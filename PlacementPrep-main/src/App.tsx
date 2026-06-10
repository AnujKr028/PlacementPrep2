// ============================================================
// APP.TSX — Main Entry Point
// ============================================================

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Brain, Sparkles, RefreshCw, BarChart3, ChevronDown,
  ChevronUp, BookOpen, AlertTriangle, Trash2, Info
} from 'lucide-react';
import type { Category, Question } from './types';
import { CATEGORY_LABELS, CATEGORY_COLORS, CATEGORY_ICONS } from './types';
import CategorySelector from './components/CategorySelector';
import LoadingSpinner from './components/LoadingSpinner';
import QuizView from './components/QuizView';
import StatsPanel from './components/StatsPanel';
import HowItWorks from './components/HowItWorks';
import { generateMCQs } from './services/cohereService';
import {
  saveQuestions,
  getSeenQuestionTexts,
  filterNewQuestions,
  clearAllData,
} from './services/storageService';

type AppView = 'home' | 'quiz';
type LoadState = 'idle' | 'loading' | 'error';

interface ErrorInfo {
  message: string;
  hint?: string;
}

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<Category>('OS');
  const [questionCount, setQuestionCount] = useState(10);
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [loadState, setLoadState] = useState<LoadState>('idle');
  const [errorInfo, setErrorInfo] = useState<ErrorInfo | null>(null);
  const [showStats, setShowStats] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const handleGenerateQuestions = useCallback(async () => {
    setLoadState('loading');
    setErrorInfo(null);

    try {
      const previousTexts = getSeenQuestionTexts(selectedCategory);
      const fetchCount = questionCount + 2;

      const rawQuestions = await generateMCQs(selectedCategory, fetchCount, previousTexts);
      const newQuestions = filterNewQuestions(rawQuestions);

      if (newQuestions.length === 0) {
        const retryQuestions = await generateMCQs(selectedCategory, questionCount, previousTexts);
        const finalQuestions = retryQuestions.slice(0, questionCount);

        saveQuestions(finalQuestions);
        setCurrentQuestions(finalQuestions);
      } else {
        const finalQuestions = newQuestions.slice(0, questionCount);
        saveQuestions(finalQuestions);
        setCurrentQuestions(finalQuestions);
      }

      setLoadState('idle');
      setView('quiz');
    } catch (err: unknown) {
      console.error('[App] Error generating questions:', err);
      setLoadState('error');

      const message = err instanceof Error ? err.message : 'Unknown error occurred';

      let hint = 'Please try again in a moment.';
      if (message.includes('rate limit') || message.includes('429')) {
        hint = 'API rate limit reached. Please wait a minute and try again.';
      } else if (message.includes('fetch') || message.includes('network')) {
        hint = 'Network error. Please check your internet connection.';
      } else if (message.includes('parse') || message.includes('JSON')) {
        hint = 'AI returned unexpected format. Try generating again.';
      } else if (message.includes('401') || message.includes('unauthorized')) {
        hint = 'Invalid API key. Please check the Cohere API key.';
      }

      setErrorInfo({ message, hint });
    }
  }, [selectedCategory, questionCount]);

  const handleGoHome = useCallback(() => {
    setView('home');
    setCurrentQuestions([]);
  }, []);

  const handleClearData = useCallback(() => {
    clearAllData();
    setShowResetConfirm(false);
    window.location.reload();
  }, []);

  if (view === 'quiz' && currentQuestions.length > 0) {
    return (
      <QuizView
        questions={currentQuestions}
        category={selectedCategory}
        onHome={handleGoHome}
      />
    );
  }

  const colors = CATEGORY_COLORS[selectedCategory];

  return (
    <div className="min-h-screen bg-gray-950 font-inter text-gray-100">

      {/* HEADER */}
      <header className="bg-gray-900 border-b border-gray-800 shadow-sm">
        <div className="container mx-auto px-4 py-4 max-w-4xl flex items-center justify-between">

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl flex items-center justify-center shadow-md">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-gray-100 leading-none">PrepMCQ</h1>
              <p className="text-xs text-gray-400 font-medium">Daily Placement Practice</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 bg-gray-800 border border-gray-700 px-3 py-1.5 rounded-xl">
              <span className="text-xs text-gray-400">
                {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
              </span>
            </div>

            <button
              onClick={() => setShowStats(s => !s)}
              className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200
                ${showStats ? 'bg-indigo-900/40 text-indigo-300 border border-indigo-700' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="hidden sm:inline">Stats</span>
              {showStats ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">

        <AnimatePresence>
          {showStats && (
            <motion.div className="mb-8 overflow-hidden">
              <StatsPanel />
            </motion.div>
          )}
        </AnimatePresence>

        {/* HERO */}
        <motion.div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-indigo-900/40 text-indigo-300 px-4 py-2 rounded-full text-sm font-semibold mb-4">
            <Sparkles className="w-4 h-4" />
            AI-Powered Daily Practice
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-gray-100 mb-3">
            Ace Your Placement
            <span className="bg-gradient-to-r from-indigo-500 to-violet-600 bg-clip-text text-transparent"> Interviews</span>
          </h2>

          <p className="text-gray-400 text-base max-w-xl mx-auto">
            Practice with fresh AI-generated MCQs daily.
          </p>
        </motion.div>

        {/* MAIN CARD */}
        <motion.div className="bg-gray-900 rounded-3xl border border-gray-800 p-6 sm:p-8 mb-6">

          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-400" />
              Choose Subject
            </h3>

            <CategorySelector
              selected={selectedCategory}
              onChange={setSelectedCategory}
            />
          </div>

          <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Info className="w-4 h-4 text-indigo-400" />
              Number of Questions
            </h3>

            <div className="flex gap-3">
              {[5, 10, 15, 20].map(count => (
                <motion.button
                  key={count}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setQuestionCount(count)}
                  className={`flex-1 py-3 rounded-xl border-2 font-bold text-sm
                    ${questionCount === count
                      ? 'bg-indigo-900/40 border-indigo-500 text-indigo-300'
                      : 'bg-gray-800 border-gray-700 text-gray-400 hover:border-gray-600'
                    }`}
                >
                  {count}
                </motion.button>
              ))}
            </div>
          </div>

          {/* 🔥 RESTORED LOADING LOGIC */}
          {loadState === 'loading' ? (
            <LoadingSpinner category={selectedCategory} />
          ) : (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleGenerateQuestions}
              className="w-full flex items-center justify-center gap-3 py-4 px-6
                bg-gradient-to-r from-indigo-500 to-violet-600
                hover:from-indigo-600 hover:to-violet-700
                text-white font-bold text-base rounded-2xl
                shadow-lg hover:shadow-xl transition-all duration-200"
            >
              {loadState === 'error' ? (
                <>
                  <RefreshCw className="w-5 h-5" />
                  Retry Generation
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate {questionCount} Questions
                </>
              )}
            </motion.button>
          )}
        </motion.div>

        <HowItWorks />

        <div className="text-center">
          <button
            onClick={() => setShowResetConfirm(true)}
            className="text-gray-500 hover:text-red-400 text-xs"
          >
            Reset All Data
          </button>
        </div>
      </main>

      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center">
            <div className="bg-gray-900 p-6 rounded-2xl">
              <h3 className="text-gray-100 font-bold">Reset All Data?</h3>

              <div className="flex gap-3 mt-4">
                <button className="border border-gray-700 text-gray-300 px-4 py-2 rounded">
                  Cancel
                </button>
                <button className="bg-red-500 text-white px-4 py-2 rounded">
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}