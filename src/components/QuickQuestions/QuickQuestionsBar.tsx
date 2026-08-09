import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Zap, X, ArrowRight, MessageSquareQuote } from 'lucide-react';
import { QUICK_QUESTIONS } from '../../data/initialData';
import { QuickQuestion } from '../../types';

interface QuickQuestionsBarProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectQuestion: (question: QuickQuestion) => void;
}

export const QuickQuestionsBar: React.FC<QuickQuestionsBarProps> = ({
  isOpen,
  onClose,
  onSelectQuestion,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-40"
          />

          {/* Bottom Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto bg-slate-900 border-t border-x border-slate-800 rounded-t-3xl p-5 z-50 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                  <Zap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white text-base">
                    Quick Conversation Topics
                  </h3>
                  <p className="text-xs text-slate-400">
                    Tap any topic to ask Ayesha AI instantly
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chips Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
              {QUICK_QUESTIONS.map((q) => (
                <button
                  key={q.id}
                  onClick={() => {
                    onSelectQuestion(q);
                    onClose();
                  }}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/60 text-left transition-all group active:scale-[0.98]"
                >
                  <div className="space-y-0.5">
                    <span className="text-[10px] uppercase font-semibold text-emerald-400 tracking-wider">
                      {q.category}
                    </span>
                    <p className="text-xs font-medium text-slate-200 group-hover:text-white line-clamp-1">
                      "{q.label}"
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
