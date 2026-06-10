// ============================================================
// STATS PANEL COMPONENT
// Displays lifetime performance statistics from localStorage.
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Award, BookOpen, Percent } from 'lucide-react';
import { getLifetimeStats, getAllDailyStats } from '../services/storageService';
import { CATEGORY_COLORS, CATEGORY_ICONS } from '../types';
import type { Category } from '../types';

const StatsPanel: React.FC = () => {
  const lifetimeStats = getLifetimeStats();
  const dailyStats = getAllDailyStats();

  // Get recent sessions (last 5)
  const recentSessions = [...dailyStats].reverse().slice(0, 5);

  // Category breakdown
  const categoryBreakdown = ['OS', 'DBMS', 'CN', 'CA'].map(cat => {
    const sessions = dailyStats.filter(s => s.category === cat);
    const total = sessions.reduce((sum, s) => sum + s.totalQuestions, 0);
    const correct = sessions.reduce((sum, s) => sum + s.correctAnswers, 0);
    return {
      category: cat as Category,
      sessions: sessions.length,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      total,
    };
  });

  if (lifetimeStats.totalSessions === 0) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
        <BarChart3 className="w-12 h-12 text-gray-300 mx-auto mb-3" />
        <h3 className="font-semibold text-gray-600 mb-1">No Statistics Yet</h3>
        <p className="text-sm text-gray-400">Complete your first quiz to see stats here.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Lifetime Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { icon: <BookOpen className="w-5 h-5 text-indigo-500" />, label: 'Sessions', value: lifetimeStats.totalSessions, bg: 'bg-indigo-50' },
          { icon: <BarChart3 className="w-5 h-5 text-violet-500" />, label: 'Questions', value: lifetimeStats.totalQuestions, bg: 'bg-violet-50' },
          { icon: <Award className="w-5 h-5 text-emerald-500" />, label: 'Correct', value: lifetimeStats.totalCorrect, bg: 'bg-emerald-50' },
          { icon: <Percent className="w-5 h-5 text-amber-500" />, label: 'Accuracy', value: `${lifetimeStats.accuracy}%`, bg: 'bg-amber-50' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`${stat.bg} rounded-2xl p-4 flex flex-col items-center gap-1`}
          >
            {stat.icon}
            <span className="text-xl font-bold text-gray-800">{stat.value}</span>
            <span className="text-xs text-gray-500">{stat.label}</span>
          </motion.div>
        ))}
      </div>

      {/* Category Breakdown */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-gray-100">
          <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-indigo-500" />
            Category Performance
          </h3>
        </div>
        <div className="p-4 space-y-3">
          {categoryBreakdown.map(item => {
            const colors = CATEGORY_COLORS[item.category];
            return (
              <div key={item.category}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700 flex items-center gap-1.5">
                    <span>{CATEGORY_ICONS[item.category]}</span>
                    {item.category}
                  </span>
                  <span className={`text-xs font-semibold ${colors.text}`}>
                    {item.total > 0 ? `${item.accuracy}% • ${item.total}Q` : 'No data'}
                  </span>
                </div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${item.accuracy}%` }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className={`h-full rounded-full ${colors.bg.replace('bg-', 'bg-').replace('-50', '-400')}`}
                    style={{
                      background: item.category === 'OS' ? '#8b5cf6'
                        : item.category === 'DBMS' ? '#3b82f6'
                        : item.category === 'CN' ? '#10b981'
                        : '#f59e0b'
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Sessions */}
      {recentSessions.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-gray-100">
            <h3 className="font-semibold text-gray-700 text-sm flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-500" />
              Recent Sessions
            </h3>
          </div>
          <div className="divide-y divide-gray-50">
            {recentSessions.map((session, idx) => {
              const pct = Math.round((session.correctAnswers / session.totalQuestions) * 100);
                  return (
                <div key={idx} className="px-5 py-3 flex items-center gap-3">
                  <span className="text-lg">{CATEGORY_ICONS[session.category]}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-700">{session.category}</p>
                    <p className="text-xs text-gray-400">{session.date}</p>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-bold ${pct >= 75 ? 'text-emerald-600' : pct >= 50 ? 'text-amber-600' : 'text-red-500'}`}>
                      {pct}%
                    </p>
                    <p className="text-xs text-gray-400">{session.correctAnswers}/{session.totalQuestions}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsPanel;
