// ============================================================
// QUESTION CARD COMPONENT
// Displays a single MCQ with options, handles answer selection,
// and reveals the explanation after answering.
// ============================================================

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Lightbulb, ChevronRight } from 'lucide-react';
import type { Question, UserAnswer } from '../types';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../types';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  userAnswer: UserAnswer;
  onSelectOption: (optionIndex: number) => void;
  onNext: () => void;
  isLast: boolean;
}

// Option labels: A, B, C, D
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  questionNumber,
  totalQuestions,
  userAnswer,
  onSelectOption,
  onNext,
  isLast,
}) => {
  const hasAnswered = userAnswer.selectedOption !== null;
  const colors = CATEGORY_COLORS[question.category];
  const progressPercent = ((questionNumber - 1) / totalQuestions) * 100;

  /**
   * Determines the visual style of each option button based on:
   * - Whether it's selected
   * - Whether we've answered
   * - Whether it's the correct answer
   */
  function getOptionStyle(index: number): string {
    const isSelected = userAnswer.selectedOption === index;
    const isCorrect = question.correctAnswer === index;

    if (!hasAnswered) {
      // Not yet answered — neutral styling with hover
      return `bg-white border-gray-200 text-gray-700 hover:border-gray-300 hover:bg-gray-50 cursor-pointer`;
    }

    // Already answered
    if (isCorrect) {
      // Always highlight the correct answer in green
      return `bg-emerald-50 border-emerald-400 text-emerald-800 cursor-default`;
    }
    if (isSelected && !isCorrect) {
      // User's wrong choice — red
      return `bg-red-50 border-red-400 text-red-800 cursor-default`;
    }
    // Other options — muted
    return `bg-gray-50 border-gray-200 text-gray-400 cursor-default`;
  }

  return (
    <motion.div
      key={question.id}
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -30 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className="w-full"
    >
      {/* Progress Bar */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            {/* Category badge */}
            <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold ${colors.badge}`}>
              <span>{CATEGORY_ICONS[question.category]}</span>
              {question.category}
            </span>
          </div>
          <span className="text-sm font-medium text-gray-500">
            Question <span className="text-gray-800 font-semibold">{questionNumber}</span> of {totalQuestions}
          </span>
        </div>
        {/* Progress bar track */}
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full bg-gradient-to-r from-indigo-400 to-violet-500`}
            initial={{ width: `${((questionNumber - 2) / totalQuestions) * 100}%` }}
            animate={{ width: `${progressPercent}%` }}
            transition={{ duration: 0.4, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Question Text */}
      <div className="mb-6">
        <p className="text-lg font-semibold text-gray-800 leading-relaxed">
          {question.question}
        </p>
      </div>

      {/* Options Grid */}
      <div className="space-y-3 mb-6">
        {question.options.map((option, index) => {
          const isSelected = userAnswer.selectedOption === index;
          const isCorrect = question.correctAnswer === index;

          return (
            <motion.button
              key={index}
              onClick={() => !hasAnswered && onSelectOption(index)}
              whileHover={!hasAnswered ? { scale: 1.01 } : {}}
              whileTap={!hasAnswered ? { scale: 0.99 } : {}}
              className={`
                w-full flex items-center gap-3 p-4 rounded-xl border-2 
                text-left transition-all duration-200 font-medium
                ${getOptionStyle(index)}
              `}
            >
              {/* Option label circle */}
              <span className={`
                flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center 
                text-sm font-bold transition-colors duration-200
                ${!hasAnswered
                  ? 'bg-gray-100 text-gray-500'
                  : isCorrect
                    ? 'bg-emerald-400 text-white'
                    : isSelected
                      ? 'bg-red-400 text-white'
                      : 'bg-gray-200 text-gray-400'
                }
              `}>
                {OPTION_LABELS[index]}
              </span>

              {/* Option text */}
              <span className="flex-1 text-sm sm:text-base">{option}</span>

              {/* Result icon */}
              {hasAnswered && (
                <span className="flex-shrink-0">
                  {isCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-500" />}
                  {isSelected && !isCorrect && <XCircle className="w-5 h-5 text-red-500" />}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Explanation Panel — appears after answering */}
      <AnimatePresence>
        {hasAnswered && (
          <motion.div
            initial={{ opacity: 0, height: 0, marginBottom: 0 }}
            animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
            exit={{ opacity: 0, height: 0, marginBottom: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Result Banner */}
            <div className={`
              flex items-center gap-2 px-4 py-2.5 rounded-t-xl font-semibold text-sm
              ${userAnswer.isCorrect
                ? 'bg-emerald-500 text-white'
                : 'bg-red-500 text-white'
              }
            `}>
              {userAnswer.isCorrect
                ? <><CheckCircle2 className="w-4 h-4" /> Correct! Well done!</>
                : <><XCircle className="w-4 h-4" /> Incorrect — but you can learn from this!</>
              }
            </div>

            {/* Explanation Box */}
            <div className="bg-amber-50 border border-amber-200 border-t-0 rounded-b-xl p-4">
              <div className="flex items-start gap-2">
                <Lightbulb className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">
                    Explanation
                  </p>
                  <p className="text-sm text-amber-900 leading-relaxed">
                    {question.explanation}
                  </p>
                  {!userAnswer.isCorrect && (
                    <p className="text-xs text-amber-700 mt-2 font-medium">
                      ✓ Correct answer: <span className="font-bold">
                        {OPTION_LABELS[question.correctAnswer]}. {question.options[question.correctAnswer]}
                      </span>
                    </p>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Next / Finish Button */}
      {hasAnswered && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <button
            onClick={onNext}
            className="w-full flex items-center justify-center gap-2 py-3.5 px-6
              bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700
              text-white font-semibold rounded-xl transition-all duration-200
              shadow-md hover:shadow-lg active:scale-95"
          >
            {isLast ? (
              <>View Results <span className="text-lg">🎉</span></>
            ) : (
              <>Next Question <ChevronRight className="w-4 h-4" /></>
            )}
          </button>
        </motion.div>
      )}
    </motion.div>
  );
};

export default QuestionCard;
