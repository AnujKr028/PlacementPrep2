// ============================================================
// SCORE SCREEN COMPONENT
// Shows the final quiz results with detailed breakdown.
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, RotateCcw, Home, CheckCircle2, XCircle, Target, Zap } from 'lucide-react';
import type { QuizSession } from '../types';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../types';

interface ScoreScreenProps {
  session: QuizSession;
  onRetry: () => void;
  onHome: () => void;
}

const ScoreScreen: React.FC<ScoreScreenProps> = ({ session, onRetry, onHome }) => {
  const { questions, answers } = session;
  const totalQuestions = questions.length;
  const correctCount = answers.filter(a => a.isCorrect).length;
  const incorrectCount = totalQuestions - correctCount;
  const scorePercent = Math.round((correctCount / totalQuestions) * 100);

  // Time taken
  const timeTakenMs = (session.endTime ?? Date.now()) - session.startTime;
  const timeTakenMin = Math.floor(timeTakenMs / 60000);
  const timeTakenSec = Math.floor((timeTakenMs % 60000) / 1000);

  // Performance tier
  function getPerformanceTier(): { label: string; color: string; emoji: string } {
    if (scorePercent >= 90) return { label: 'Excellent!', color: 'text-emerald-600', emoji: '🏆' };
    if (scorePercent >= 75) return { label: 'Great Job!', color: 'text-blue-600', emoji: '🌟' };
    if (scorePercent >= 60) return { label: 'Good Work', color: 'text-amber-600', emoji: '👍' };
    if (scorePercent >= 40) return { label: 'Keep Practicing', color: 'text-orange-600', emoji: '💪' };
    return { label: 'Needs Improvement', color: 'text-red-600', emoji: '📚' };
  }

  const tier = getPerformanceTier();

  // Score ring circumference
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (scorePercent / 100) * circumference;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="w-full max-w-2xl mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
          className="text-5xl mb-3"
        >
          {tier.emoji}
        </motion.div>
        <h2 className="text-3xl font-bold text-gray-800 mb-1">{tier.label}</h2>
        <p className="text-gray-500">Quiz Complete</p>
      </div>

      {/* Score Ring */}
      <div className="flex justify-center mb-8">
        <div className="relative">
          <svg width="140" height="140" viewBox="0 0 140 140">
            {/* Background track */}
            <circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke="#e5e7eb"
              strokeWidth="12"
            />
            {/* Progress arc */}
            <motion.circle
              cx="70" cy="70" r={radius}
              fill="none"
              stroke={scorePercent >= 75 ? '#22c55e' : scorePercent >= 50 ? '#f59e0b' : '#ef4444'}
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1.2, ease: 'easeOut', delay: 0.3 }}
              transform="rotate(-90 70 70)"
            />
          </svg>
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8 }}
              className="text-3xl font-bold text-gray-800"
            >
              {scorePercent}%
            </motion.span>
            <span className="text-xs text-gray-500">Score</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        {[
          { icon: <Target className="w-5 h-5 text-indigo-500" />, label: 'Total', value: totalQuestions, bg: 'bg-indigo-50' },
          { icon: <CheckCircle2 className="w-5 h-5 text-emerald-500" />, label: 'Correct', value: correctCount, bg: 'bg-emerald-50' },
          { icon: <XCircle className="w-5 h-5 text-red-500" />, label: 'Wrong', value: incorrectCount, bg: 'bg-red-50' },
          { icon: <Zap className="w-5 h-5 text-amber-500" />, label: 'Time', value: `${timeTakenMin}m ${timeTakenSec}s`, bg: 'bg-amber-50' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
            className={`${stat.bg} rounded-2xl p-4 flex flex-col items-center gap-1`}
          >
            {stat.icon}
            <span className="text-xl font-bold text-gray-800">{stat.value}</span>
            <span className="text-xs text-gray-500">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Question-by-question breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm mb-6 overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-indigo-500" />
          <h3 className="font-semibold text-gray-700 text-sm">Question Breakdown</h3>
        </div>
        <div className="divide-y divide-gray-50 max-h-72 overflow-y-auto">
          {questions.map((q, idx) => {
            const answer = answers[idx];
            const colors = CATEGORY_COLORS[q.category];
            return (
              <div key={q.id} className="px-5 py-3 flex items-start gap-3">
                {/* Q number */}
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-100 text-gray-500 text-xs font-bold flex items-center justify-center mt-0.5">
                  {idx + 1}
                </span>
                {/* Question text */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-700 truncate font-medium">{q.question}</p>
                  <span className={`inline-block text-xs px-2 py-0.5 rounded-full mt-1 ${colors.badge}`}>
                    {CATEGORY_ICONS[q.category]} {q.category}
                  </span>
                </div>
                {/* Result icon */}
                <div className="flex-shrink-0 mt-0.5">
                  {answer?.isCorrect
                    ? <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    : <XCircle className="w-5 h-5 text-red-400" />
                  }
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onRetry}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6
            bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700
            text-white font-semibold rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
        >
          <RotateCcw className="w-4 h-4" />
          Retry Quiz
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onHome}
          className="flex-1 flex items-center justify-center gap-2 py-3.5 px-6
            bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl
            hover:bg-gray-50 hover:border-gray-300 transition-all duration-200"
        >
          <Home className="w-4 h-4" />
          Back to Home
        </motion.button>
      </div>
    </motion.div>
  );
};

export default ScoreScreen;
