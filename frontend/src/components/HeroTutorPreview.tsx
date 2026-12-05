import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Compass, Cpu } from 'lucide-react';

const HERO_ARRAY = [3, 8, 12, 17, 23, 31, 38, 42, 56];

const HERO_STAGES = [
  {
    label: 'Turn 01 · Diagnostic Inquiry',
    low: 0,
    high: 8,
    mid: 4,
    learner: 'I start with low = 0, high = 8. Does mid start at index 4?',
    tutor:
      'Yes—floor((0 + 8) / 2) = 4, where array[4] = 23. Comparing 23 with target 31, which half can we eliminate?',
    badge: 'Hint 1 Active',
  },
  {
    label: 'Turn 02 · Boundary Shift',
    low: 5,
    high: 8,
    mid: 6,
    learner: 'Since 31 > 23, I set low = 5. Next mid is floor((5 + 8)/2) = 6 (value 38).',
    tutor:
      'Exact boundary update. Now 31 < 38—how does high update, and what happens on the final inspection?',
    badge: 'Guided Discovery',
  },
  {
    label: 'Completed · Understanding Verified',
    low: 5,
    high: 5,
    mid: 5,
    learner: 'high becomes 5, mid = 5, array[5] = 31. Found in 3 inspections.',
    tutor:
      'DEMONSTRATED UNDERSTANDING — You traced every boundary shift and verified target 31 at index 5.',
    badge: '3 Inspections',
  },
];

export const HeroTutorPreview: React.FC = () => {
  const [stageIdx, setStageIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStageIdx((prev) => (prev + 1) % HERO_STAGES.length);
    }, 4400);
    return () => window.clearInterval(timer);
  }, []);

  const stage = HERO_STAGES[stageIdx];

  return (
    <div className="lab-panel overflow-hidden">
      {/* Lab Telemetry Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/70 dark:bg-[#101927]">
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-600 dark:text-[#A4B1C0]">
          <Cpu className="h-3.5 w-3.5 text-[#67D8CB]" />
          <span>LIVE LAB PREVIEW · binary-search</span>
        </div>
        <div className="flex items-center gap-1.5">
          {HERO_STAGES.map((s, i) => (
            <button
              key={s.label}
              type="button"
              onClick={() => setStageIdx(i)}
              aria-label={`Preview stage ${i + 1}`}
              className={`h-1.5 rounded-full transition-all duration-200 ${
                i === stageIdx
                  ? 'w-5 bg-[#B6F36A]'
                  : 'w-1.5 bg-slate-400/40 hover:bg-slate-400/70'
              }`}
            />
          ))}
        </div>
      </div>

      <div className="p-4 space-y-3">
        <AnimatePresence mode="wait">
          <motion.div
            key={stage.label}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: 0.18 }}
            className="flex flex-wrap items-center justify-between gap-2"
          >
            <span className="text-[11px] font-mono font-semibold text-[#67D8CB]">
              {stage.label}
            </span>
            <span className="px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#B6F36A]/15 text-[#497810] dark:text-[#B6F36A] border border-[#B6F36A]/30 tabular-nums">
              {stage.badge}
            </span>
          </motion.div>
        </AnimatePresence>

        {/* Compact Array Strip */}
        <div className="rounded-lg bg-slate-100/90 dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.08] p-2.5">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-[#A4B1C0] mb-2 tabular-nums">
            <span>TARGET: 31</span>
            <span>
              LOW={stage.low} · MID={stage.mid} · HIGH={stage.high}
            </span>
          </div>
          <div className="grid grid-cols-9 gap-1">
            {HERO_ARRAY.map((val, idx) => {
              const inRange = idx >= stage.low && idx <= stage.high;
              const isMid = idx === stage.mid;
              const isFound = stageIdx === 2 && idx === 5;
              return (
                <motion.div
                  key={val}
                  layout
                  animate={{
                    scale: isMid ? 1.04 : 1,
                    opacity: inRange ? 1 : 0.3,
                  }}
                  transition={{ duration: 0.25 }}
                  className={`rounded py-1.5 border text-center tabular-nums ${
                    isFound
                      ? 'bg-[#B6F36A]/20 border-[#B6F36A] text-[#3f6a0b] dark:text-[#B6F36A]'
                      : isMid
                        ? 'bg-[#F2A65A]/20 border-[#F2A65A] text-[#9a5512] dark:text-[#F2A65A]'
                        : inRange
                          ? 'bg-white dark:bg-[#142132] border-slate-300 dark:border-[#67D8CB]/30 text-slate-800 dark:text-[#F4F5F1]'
                          : 'bg-slate-200/50 dark:bg-white/[0.02] border-transparent text-slate-400'
                  }`}
                >
                  <div className="text-[11px] font-mono font-bold">{val}</div>
                  <div className="text-[8px] font-mono opacity-65">{idx}</div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Live Reasoning Snippet */}
        <motion.div
          key={stageIdx}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
          className="space-y-2 text-xs"
        >
          <div className="rounded-lg bg-slate-100/80 dark:bg-[#101927] border-l-2 border-[#67D8CB] px-3 py-2 text-slate-700 dark:text-[#F4F5F1]">
            <span className="font-mono text-[9.5px] uppercase tracking-wider text-[#67D8CB] block mb-0.5">
              Learner
            </span>
            {stage.learner}
          </div>
          <div className="rounded-lg bg-slate-50 dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.08] border-l-2 border-l-[#B6F36A] px-3 py-2 text-slate-700 dark:text-[#F4F5F1]">
            <div className="flex items-center gap-1.5 font-mono text-[9.5px] uppercase tracking-wider text-[#497810] dark:text-[#B6F36A] mb-0.5">
              {stageIdx === 2 ? (
                <CheckCircle2 className="h-3 w-3" />
              ) : (
                <Compass className="h-3 w-3" />
              )}
              <span>MINDORA LAB</span>
            </div>
            {stage.tutor}
          </div>
        </motion.div>
      </div>
    </div>
  );
};
