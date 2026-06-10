// ============================================================
// LOADING SPINNER COMPONENT
// Full-screen loading state shown while Cohere generates questions.
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import type { Category } from '../types';
import { CATEGORY_ICONS, CATEGORY_LABELS } from '../types';

interface LoadingSpinnerProps {
  category: Category;
  message?: string;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  category,
  message = 'Generating your personalized questions...',
}) => {
  const steps = [
    'Connecting to AI...',
    'Crafting interview-level questions...',
    'Checking for duplicates...',
    'Preparing your quiz...',
  ];

  const [currentStep, setCurrentStep] = React.useState(0);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setCurrentStep(prev => (prev + 1) % steps.length);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center justify-center py-20 px-6 text-center"
    >
      {/* Animated spinner rings */}
      <div className="relative w-24 h-24 mb-8">
        {/* Outer ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-4 border-indigo-100 border-t-indigo-500"
        />
        {/* Middle ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-3 rounded-full border-4 border-violet-100 border-t-violet-500"
        />
        {/* Center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <motion.span
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="text-2xl"
          >
            {CATEGORY_ICONS[category]}
          </motion.span>
        </div>
      </div>

      {/* Category badge */}
      <div className="mb-4">
        <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
          {category === 'Mixed' ? 'Mixed Mode' : CATEGORY_LABELS[category]}
        </span>
      </div>

      {/* Main message */}
      <h3 className="text-xl font-bold text-gray-800 mb-2">Preparing Your Quiz</h3>
      <p className="text-gray-500 text-sm mb-6 max-w-xs">{message}</p>

      {/* Step indicator */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -5 }}
        className="flex items-center gap-2 text-sm text-gray-400"
      >
        <motion.div
          animate={{ scale: [1, 1.3, 1] }}
          transition={{ duration: 0.8, repeat: Infinity }}
          className="w-1.5 h-1.5 bg-indigo-400 rounded-full"
        />
        {steps[currentStep]}
      </motion.div>

      {/* Dots row */}
      <div className="flex gap-2 mt-8">
        {steps.map((_, i) => (
          <motion.div
            key={i}
            animate={{
              scale: currentStep === i ? 1.3 : 1,
              backgroundColor: currentStep === i ? '#6366f1' : '#e0e7ff',
            }}
            className="w-2 h-2 rounded-full"
            transition={{ duration: 0.3 }}
          />
        ))}
      </div>
    </motion.div>
  );
};

export default LoadingSpinner;
