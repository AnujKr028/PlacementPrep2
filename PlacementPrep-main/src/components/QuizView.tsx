// ============================================================
// QUIZ VIEW COMPONENT
// Manages the active quiz session: question navigation,
// answer tracking, and transitioning to the score screen.
// ============================================================

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, AlertCircle } from 'lucide-react';
import QuestionCard from './QuestionCard';
import ScoreScreen from './ScoreScreen';
import type { Question, QuizSession } from '../types';
import { saveDailyStats } from '../services/storageService';

interface QuizViewProps {
  questions: Question[];
  category: import('../types').Category;
  onHome: () => void;
}

const QuizView: React.FC<QuizViewProps> = ({ questions, category, onHome }) => {
  // Initialize quiz session state
  const [session, setSession] = useState<QuizSession>({
    questions,
    answers: questions.map(q => ({
      questionId: q.id,
      selectedOption: null,
      isCorrect: false,
    })),
    currentIndex: 0,
    isFinished: false,
    startTime: Date.now(),
  });

  // Track if user wants to exit early
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  const currentQuestion = session.questions[session.currentIndex];
  const currentAnswer = session.answers[session.currentIndex];
  const isLast = session.currentIndex === session.questions.length - 1;

  /**
   * Handle option selection — updates the answer state
   */
  const handleSelectOption = useCallback((optionIndex: number) => {
    if (currentAnswer.selectedOption !== null) return; // Already answered

    const isCorrect = optionIndex === currentQuestion.correctAnswer;

    setSession(prev => {
      const newAnswers = [...prev.answers];
      newAnswers[prev.currentIndex] = {
        questionId: currentQuestion.id,
        selectedOption: optionIndex,
        isCorrect,
      };
      return { ...prev, answers: newAnswers };
    });
  }, [currentAnswer.selectedOption, currentQuestion]);

  /**
   * Move to the next question or finish the quiz
   */
  const handleNext = useCallback(() => {
    if (isLast) {
      // Quiz finished — save stats and show score screen
      const endTime = Date.now();
      setSession(prev => ({ ...prev, isFinished: true, endTime }));

      // Persist daily stats to localStorage
      const finalAnswers = session.answers;
      const finalCorrect = finalAnswers.filter(a => a.isCorrect).length;

      saveDailyStats({
        date: new Date().toISOString().split('T')[0],
        category,
        totalQuestions: questions.length,
        correctAnswers: finalCorrect,
        questionsIds: questions.map(q => q.id),
      });
    } else {
      // Go to next question
      setSession(prev => ({ ...prev, currentIndex: prev.currentIndex + 1 }));
    }
  }, [isLast, session.answers, currentAnswer, category, questions]);

  /**
   * Retry the same quiz from the beginning
   */
  const handleRetry = useCallback(() => {
    setSession({
      questions,
      answers: questions.map(q => ({
        questionId: q.id,
        selectedOption: null,
        isCorrect: false,
      })),
      currentIndex: 0,
      isFinished: false,
      startTime: Date.now(),
    });
  }, [questions]);

  // Show score screen when quiz is finished
  if (session.isFinished) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="container mx-auto px-4 py-8 max-w-2xl">
          <ScoreScreen
            session={session}
            onRetry={handleRetry}
            onHome={onHome}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Quiz Header */}
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="container mx-auto px-4 py-3 max-w-2xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowExitConfirm(true)}
              className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500 hover:text-gray-700"
              title="Exit quiz"
            >
              <X className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-bold text-gray-800 text-sm sm:text-base">Daily Practice Quiz</h1>
              <p className="text-xs text-gray-400">{category} Mode</p>
            </div>
          </div>

          {/* Live score tracker */}
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <span className="font-semibold text-gray-700">
                {session.answers.filter(a => a.isCorrect).length}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
              <span className="font-semibold text-gray-700">
                {session.answers.filter(a => a.selectedOption !== null && !a.isCorrect).length}
              </span>
            </div>
          </div>
        </div>
      </header>

      {/* Question Area */}
      <main className="container mx-auto px-4 py-6 max-w-2xl">
        <AnimatePresence mode="wait">
          <QuestionCard
            key={currentQuestion.id}
            question={currentQuestion}
            questionNumber={session.currentIndex + 1}
            totalQuestions={session.questions.length}
            userAnswer={currentAnswer}
            onSelectOption={handleSelectOption}
            onNext={handleNext}
            isLast={isLast}
          />
        </AnimatePresence>
      </main>

      {/* Exit Confirmation Modal */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowExitConfirm(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full"
              onClick={e => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
                  <AlertCircle className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">Exit Quiz?</h3>
                  <p className="text-sm text-gray-500">Your progress will be lost.</p>
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 py-2.5 rounded-xl border-2 border-gray-200 text-gray-600 font-semibold hover:bg-gray-50 transition-colors"
                >
                  Continue
                </button>
                <button
                  onClick={onHome}
                  className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white font-semibold transition-colors"
                >
                  Exit
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default QuizView;
