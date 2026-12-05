import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Lightbulb } from 'lucide-react';

interface HintInteractionPanelProps {
  previousHints: string[];
  hintCount: number;
  attemptCount: number;
  hintPromptPending: boolean;
  isCompleted: boolean;
  isSubmitting: boolean;
  onRequestHint: () => void;
  onDeclineHint: () => void;
}

/**
 * Displays unlocked progressive discovery hints and the opt-in hint prompt
 * ("Would you like a hint to help you understand this problem?").
 */
export const HintInteractionPanel: React.FC<HintInteractionPanelProps> = ({
  previousHints,
  hintCount,
  attemptCount,
  hintPromptPending,
  isCompleted,
  isSubmitting,
  onRequestHint,
  onDeclineHint,
}) => {
  return (
    <>
      {previousHints.length > 0 && (
        <div className="space-y-2 rounded-lg bg-[#F2A65A]/[0.07] border border-[#F2A65A]/30 p-3">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#9a5512] dark:text-[#F2A65A] flex items-center gap-1.5">
              <Lightbulb className="h-3.5 w-3.5" />
              Discovery Hints Unlocked ({hintCount})
            </span>
          </div>
          <div className="space-y-1.5">
            {previousHints.map((hintText, idx) => (
              <div
                key={`${idx}-${hintText.slice(0, 18)}`}
                className="rounded-md bg-white/90 dark:bg-[#090E17] border border-[#F2A65A]/25 px-3 py-2 text-xs text-slate-800 dark:text-[#F4F5F1] leading-relaxed"
              >
                <span className="font-mono text-[10px] font-semibold uppercase text-[#9a5512] dark:text-[#F2A65A] mr-1.5">
                  Hint {idx + 1}:
                </span>
                {hintText}
              </div>
            ))}
          </div>
        </div>
      )}

      <AnimatePresence>
        {hintPromptPending && !isCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            className="rounded-lg bg-slate-100/90 dark:bg-[#101927] border border-[#67D8CB]/45 p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-[#F4F5F1]">
                  Would you like a hint to help you understand this problem?
                </div>
                <p className="text-[11px] text-slate-600 dark:text-[#A4B1C0]">
                  Request a contextual clue tailored to your latest reasoning, or continue thinking independently.
                </p>
              </div>
              <div className="font-mono text-[10.5px] text-slate-600 dark:text-[#A4B1C0] tabular-nums">
                Attempt #{attemptCount} · Hints: {hintCount}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onRequestHint}
                disabled={isSubmitting}
                className="btn-primary px-3 py-1.5 rounded-lg text-xs disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <Lightbulb className="h-3.5 w-3.5" />
                Yes, I Need a Hint
              </button>
              <button
                type="button"
                onClick={onDeclineHint}
                disabled={isSubmitting}
                className="btn-secondary px-3 py-1.5 rounded-lg text-xs"
              >
                No, I&apos;ll Try Myself
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
