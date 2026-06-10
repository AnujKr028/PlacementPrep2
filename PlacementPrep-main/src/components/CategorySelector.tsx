// ============================================================
// CATEGORY SELECTOR COMPONENT (DARK SOFT THEME)
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import type { Category } from '../types';
import { CATEGORY_LABELS, CATEGORY_ICONS, CATEGORY_COLORS } from '../types';

interface CategorySelectorProps {
  selected: Category;
  onChange: (category: Category) => void;
}

const CATEGORIES: Category[] = ['OS', 'DBMS', 'CN', 'CA', 'Mixed'];

const CategorySelector: React.FC<CategorySelectorProps> = ({ selected, onChange }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
      {CATEGORIES.map((cat, index) => {
        const colors = CATEGORY_COLORS[cat];
        const isSelected = selected === cat;

        return (
          <motion.button
            key={cat}
            onClick={() => onChange(cat)}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.96 }}
            className={`
              relative flex flex-col items-center gap-2 p-4 rounded-2xl border
              cursor-pointer transition-all duration-300 font-medium text-sm

              ${isSelected
                ? `${colors.bg} ${colors.border} ${colors.text} shadow-lg shadow-indigo-500/10 scale-[1.02]`
                : 'bg-gray-800 border-gray-700 text-gray-300 hover:bg-gray-700 hover:border-gray-600 shadow-md'
              }
            `}
          >
            {/* Selection indicator dot */}
            {isSelected && (
              <motion.div
                layoutId="category-indicator"
                className={`absolute top-2 right-2 w-2 h-2 rounded-full ${colors.text.replace('text-', 'bg-')}`}
                initial={false}
              />
            )}

            {/* Icon */}
            <span className="text-3xl" role="img" aria-label={CATEGORY_LABELS[cat]}>
              {CATEGORY_ICONS[cat]}
            </span>

            {/* Title */}
            <span className="leading-tight text-center font-semibold">
              {cat === 'Mixed' ? 'Mixed Mode' : cat}
            </span>

            {/* Subtitle */}
            {cat !== 'Mixed' && (
              <span className="text-xs opacity-70 text-center leading-tight">
                {CATEGORY_LABELS[cat].split(' ').slice(0, 2).join(' ')}
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
};

export default CategorySelector;