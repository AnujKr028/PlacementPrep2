// ============================================================
// HOW IT WORKS COMPONENT
// Brief onboarding guide shown on the dashboard.
// ============================================================

import React from 'react';
import { motion } from 'framer-motion';
import { MousePointerClick, BrainCircuit, CheckSquare, TrendingUp } from 'lucide-react';

const steps = [
  {
    icon: <MousePointerClick className="w-5 h-5 text-indigo-500" />,
    bg: 'bg-indigo-50',
    title: 'Pick a Subject',
    desc: 'Choose from OS, DBMS, CN, CA or go Mixed mode.',
    step: '01',
  },
  {
    icon: <BrainCircuit className="w-5 h-5 text-violet-500" />,
    bg: 'bg-violet-50',
    title: 'AI Generates Questions',
    desc: "Cohere's AI creates fresh, unique questions every session.",
    step: '02',
  },
  {
    icon: <CheckSquare className="w-5 h-5 text-emerald-500" />,
    bg: 'bg-emerald-50',
    title: 'Answer & Learn',
    desc: 'Select your answer and instantly see explanations.',
    step: '03',
  },
  {
    icon: <TrendingUp className="w-5 h-5 text-amber-500" />,
    bg: 'bg-amber-50',
    title: 'Track Progress',
    desc: 'View your scores and accuracy in the stats panel.',
    step: '04',
  },
];

const HowItWorks: React.FC = () => {
  return (
    <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 mb-6">
      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-5 flex items-center gap-2">
        How it works
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {steps.map((step, i) => (
          <motion.div
            key={step.step}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.07 }}
            className="flex flex-col items-start gap-3"
          >
            {/* Icon + step number */}
            <div className="flex items-center justify-between w-full">
              <div className={`${step.bg} w-10 h-10 rounded-xl flex items-center justify-center`}>
                {step.icon}
              </div>
              <span className="text-2xl font-black text-gray-100">{step.step}</span>
            </div>
            <div>
              <p className="font-bold text-gray-800 text-sm mb-0.5">{step.title}</p>
              <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default HowItWorks;
