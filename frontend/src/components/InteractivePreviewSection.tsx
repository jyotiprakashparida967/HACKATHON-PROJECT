import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, ArrowRight, CheckCircle2, HelpCircle } from 'lucide-react';

interface PreviewScenario {
  id: string;
  title: string;
  learnerInput: string;
  diagnosis: string;
  actionBadge: string;
  tutorReply: string;
  low: number;
  high: number;
  mid: number | null;
  status: 'misconception' | 'partial' | 'mastered';
}

const PREVIEW_SCENARIOS: PreviewScenario[] = [
  {
    id: 'misconception',
    title: 'Off-by-One Boundary Misconception',
    learnerInput:
      'low = 0, high = 8, mid = 4 (value 23). Since 31 > 23, I update low = 4 and check again.',
    diagnosis: 'Kept mid (index 4) inside the next search interval instead of excluding it.',
    actionBadge: 'Hint 2 · Boundary Correction',
    tutorReply:
      'You compared array[4] = 23 with 31 accurately. Since index 4 is already proven not to be 31, why should low move to mid + 1 instead of staying at 4?',
    low: 4,
    high: 8,
    mid: 4,
    status: 'misconception',
  },
  {
    id: 'partial',
    title: 'Answer Without Reasoning',
    learnerInput: 'The target 31 is at index 5.',
    diagnosis: 'Final index stated without boundary transitions or middle inspection count.',
    actionBadge: 'Neutral Clarification',
    tutorReply:
      'Walk through your reasoning from initial low and high—which middle elements did you inspect and how did the boundaries narrow to index 5?',
    low: 0,
    high: 8,
    mid: null,
    status: 'partial',
  },
  {
    id: 'mastered',
    title: 'Complete First-Principles Trace',
    learnerInput:
      'Start low=0, high=8. Mid 4 (23 < 31) -> low=5. Mid 6 (38 > 31) -> high=5. Mid 5 (31) found at index 5 after 3 inspections.',
    diagnosis: 'Zero gaps detected. All five required Binary Search checkpoints verified.',
    actionBadge: 'DEMONSTRATED UNDERSTANDING',
    tutorReply:
      'Verified end-to-end trace across all three iterations. Halving the range located 31 in 3 middle-element inspections.',
    low: 5,
    high: 5,
    mid: 5,
    status: 'mastered',
  },
];

const ARRAY_VALUES = [3, 8, 12, 17, 23, 31, 38, 42, 56];

export const InteractivePreviewSection: React.FC<{
  onStartLearning: () => void;
}> = ({ onStartLearning }) => {
  const [selectedId, setSelectedId] = useState<string>(PREVIEW_SCENARIOS[0].id);
  const scenario =
    PREVIEW_SCENARIOS.find((s) => s.id === selectedId) ?? PREVIEW_SCENARIOS[0];

  return (
    <div className="lab-panel p-6 md:p-8">
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Scenario selector */}
        <div className="lg:col-span-5 space-y-3">
          <p className="section-eyebrow text-[#67D8CB]">
            Test Reasoning Paths
          </p>
          <p className="text-sm text-slate-600 dark:text-[#A4B1C0] leading-relaxed">
            Inspect how MINDORA identifies exact logic gaps in real student attempts without giving away the answer prematurely.
          </p>
          <div className="space-y-2.5 pt-2">
            {PREVIEW_SCENARIOS.map((item) => {
              const active = item.id === scenario.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full text-left rounded-lg p-3.5 border transition-all duration-150 ${
                    active
                      ? 'bg-[#B6F36A]/[0.09] border-[#B6F36A]/60'
                      : 'bg-slate-50/90 dark:bg-[#101927] border-slate-200 dark:border-white/[0.08] hover:border-slate-300 dark:hover:border-[#67D8CB]/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-display font-semibold text-slate-900 dark:text-[#F4F5F1]">
                      {item.title}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded ${
                        active
                          ? 'bg-[#B6F36A]/20 text-[#497810] dark:text-[#B6F36A]'
                          : 'bg-slate-200/70 dark:bg-white/[0.06] text-slate-600 dark:text-[#A4B1C0]'
                      }`}
                    >
                      {item.status === 'mastered'
                        ? 'PASS'
                        : item.status === 'partial'
                          ? 'CLARIFY'
                          : 'HINT'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1.5 line-clamp-2 leading-relaxed">
                    "{item.learnerInput}"
                  </p>
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={onStartLearning}
            className="group mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#497810] dark:text-[#B6F36A] hover:underline rounded px-1 py-0.5"
          >
            Test your own reasoning in the Learning Lab
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        {/* Live diagnosis & visualizer output */}
        <AnimatePresence mode="wait">
          <motion.div
            key={scenario.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 rounded-xl bg-slate-50/90 dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.08] p-5 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono text-slate-500 dark:text-[#A4B1C0] tabular-nums">
                ARRAY [0..8] · TARGET = 31
              </span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-semibold border ${
                  scenario.status === 'mastered'
                    ? 'bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]'
                    : scenario.status === 'partial'
                      ? 'bg-[#67D8CB]/15 border-[#67D8CB]/40 text-[#126b61] dark:text-[#67D8CB]'
                      : 'bg-[#F2A65A]/15 border-[#F2A65A]/40 text-[#9a5512] dark:text-[#F2A65A]'
                }`}
              >
                {scenario.status === 'mastered' ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : scenario.status === 'partial' ? (
                  <HelpCircle className="h-3.5 w-3.5" />
                ) : (
                  <AlertTriangle className="h-3.5 w-3.5" />
                )}
                {scenario.actionBadge}
              </span>
            </div>

            <div className="grid grid-cols-9 gap-1.5">
              {ARRAY_VALUES.map((val, idx) => {
                const inRange = idx >= scenario.low && idx <= scenario.high;
                const isMid = scenario.mid === idx;
                return (
                  <div
                    key={val}
                    className={`rounded-md py-2.5 text-center border transition-all duration-200 tabular-nums ${
                      scenario.status === 'mastered' && idx === 5
                        ? 'bg-[#B6F36A]/20 border-[#B6F36A] text-[#3f6a0b] dark:text-[#B6F36A]'
                        : isMid
                          ? 'bg-[#F2A65A]/20 border-[#F2A65A] text-[#9a5512] dark:text-[#F2A65A]'
                          : inRange
                            ? 'bg-white dark:bg-[#142132] border-slate-300 dark:border-[#67D8CB]/30 text-slate-800 dark:text-[#F4F5F1]'
                            : 'bg-slate-200/50 dark:bg-white/[0.02] border-transparent text-slate-400 opacity-30'
                    }`}
                  >
                    <div className="text-xs font-mono font-bold">{val}</div>
                    <div className="text-[10px] font-mono opacity-60">{idx}</div>
                  </div>
                );
              })}
            </div>

            <div className="space-y-3">
              <div className="rounded-lg bg-white dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-4">
                <div className="section-eyebrow text-[#F2A65A] mb-1.5">
                  WHAT I NOTICED
                </div>
                <p className="text-sm text-slate-800 dark:text-[#F4F5F1] leading-relaxed">
                  {scenario.diagnosis}
                </p>
              </div>
              <div className="rounded-lg bg-[#67D8CB]/[0.08] border border-[#67D8CB]/30 p-4">
                <div className="section-eyebrow text-[#126b61] dark:text-[#67D8CB] mb-1.5">
                  MINDORA GUIDANCE
                </div>
                <p className="text-sm text-slate-800 dark:text-[#F4F5F1] leading-relaxed">
                  {scenario.tutorReply}
                </p>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};
