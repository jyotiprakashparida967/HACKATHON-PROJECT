import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Layers,
  Play,
  RotateCcw,
} from 'lucide-react';
import type { VisualizerState } from '../types/tutor';

interface BinarySearchVisualizerProps {
  visualizerState: VisualizerState;
  reducedMotion?: boolean;
}

export const BinarySearchVisualizer: React.FC<BinarySearchVisualizerProps> = ({
  visualizerState,
  reducedMotion = false,
}) => {
  const [stepIndex, setStepIndex] = useState<number>(-1);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);

  useEffect(() => {
    if (visualizerState.phase === 'completed') {
      setStepIndex(visualizerState.revealedIterations.length - 1);
      setIsAutoPlaying(false);
    } else if (visualizerState.revealedIterations.length > 0) {
      setStepIndex(visualizerState.revealedIterations.length - 1);
      setIsAutoPlaying(false);
    } else {
      setStepIndex(-1);
      setIsAutoPlaying(false);
    }
  }, [visualizerState.phase, visualizerState.revealedIterations.length]);

  useEffect(() => {
    if (!isAutoPlaying || visualizerState.phase !== 'completed') return;
    const total = visualizerState.revealedIterations.length;
    if (stepIndex >= total - 1) {
      setIsAutoPlaying(false);
      return;
    }
    const timer = window.setTimeout(
      () => setStepIndex((prev) => Math.min(total - 1, prev + 1)),
      reducedMotion ? 700 : 1200
    );
    return () => window.clearTimeout(timer);
  }, [
    isAutoPlaying,
    stepIndex,
    visualizerState.phase,
    visualizerState.revealedIterations.length,
    reducedMotion,
  ]);

  const activeIteration =
    stepIndex >= 0 && stepIndex < visualizerState.revealedIterations.length
      ? visualizerState.revealedIterations[stepIndex]
      : null;

  const displayLow = activeIteration ? activeIteration.low : visualizerState.low;
  const displayHigh = activeIteration
    ? activeIteration.high
    : visualizerState.high;
  const displayMid = activeIteration ? activeIteration.mid : visualizerState.mid;
  const isFoundStep =
    visualizerState.phase === 'completed' &&
    activeIteration?.iteration === 3 &&
    visualizerState.foundIndex !== null;

  const currentIterationLabel = activeIteration
    ? visualizerState.phase === 'completed'
      ? `Iteration ${activeIteration.iteration} of ${visualizerState.revealedIterations.length}`
      : `Iteration ${activeIteration.iteration}`
    : visualizerState.phase === 'hint_1'
      ? 'Iteration 1 · Finding Mid'
      : 'Iteration 0 · Setup';

  const directionInfo = (() => {
    if (!activeIteration) return null;
    if (activeIteration.midValue < visualizerState.target) {
      return {
        direction: 'right' as const,
        label: 'Moves Right (low = mid + 1)',
        comparisonMath: `array[${activeIteration.mid}] (${activeIteration.midValue}) < target (${visualizerState.target})`,
      };
    }
    if (activeIteration.midValue > visualizerState.target) {
      return {
        direction: 'left' as const,
        label: 'Moves Left (high = mid - 1)',
        comparisonMath: `array[${activeIteration.mid}] (${activeIteration.midValue}) > target (${visualizerState.target})`,
      };
    }
    return {
      direction: 'found' as const,
      label: 'Target Match Found',
      comparisonMath: `array[${activeIteration.mid}] (${activeIteration.midValue}) == target (${visualizerState.target})`,
    };
  })();

  const comparisonLabel = activeIteration
    ? `${directionInfo?.comparisonMath ?? ''} · ${activeIteration.update}`
    : visualizerState.comparisonText;

  return (
    <section
      aria-label="Interactive Binary Search Visualizer"
      className="flex flex-col space-y-4"
    >
      {/* Header + Current Iteration Number */}
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1] tracking-tight flex items-center gap-2">
            <Layers className="h-4 w-4 text-[#67D8CB]" />
            Binary Search Lab
          </h2>
          <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-0.5 tabular-nums">
            Target:{' '}
            <span className="font-mono font-semibold text-[#497810] dark:text-[#B6F36A]">
              {visualizerState.target}
            </span>
          </p>
        </div>
        <span
          className={`text-[11px] font-mono font-semibold px-2.5 py-1 rounded border tabular-nums ${
            visualizerState.phase === 'completed'
              ? 'bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]'
              : 'bg-[#67D8CB]/12 border-[#67D8CB]/35 text-[#126b61] dark:text-[#67D8CB]'
          }`}
        >
          {currentIterationLabel}
        </span>
      </div>

      {/* Pointer metrics */}
      <div className="grid grid-cols-3 gap-2 tabular-nums">
        <div className="rounded-lg bg-slate-100/85 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-2.5 text-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#126b61] dark:text-[#67D8CB]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#67D8CB]" />
            LOW
          </div>
          <div className="text-base font-mono font-bold text-slate-900 dark:text-[#F4F5F1] mt-0.5">
            {displayLow ?? '—'}
          </div>
        </div>
        <div className="rounded-lg bg-slate-100/85 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-2.5 text-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#9a5512] dark:text-[#F2A65A]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F2A65A]" />
            MID
          </div>
          <div className="text-base font-mono font-bold text-slate-900 dark:text-[#F4F5F1] mt-0.5">
            {displayMid !== null ? displayMid : '?'}
          </div>
        </div>
        <div className="rounded-lg bg-slate-100/85 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-2.5 text-center">
          <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-wider text-[#126b61] dark:text-[#67D8CB]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#67D8CB]" />
            HIGH
          </div>
          <div className="text-base font-mono font-bold text-slate-900 dark:text-[#F4F5F1] mt-0.5">
            {displayHigh ?? '—'}
          </div>
        </div>
      </div>

      {/* Active Search Range Bar + 1D spatial range strip */}
      <div className="rounded-lg bg-slate-100/80 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-3 space-y-2">
        <div className="flex items-center justify-between text-xs tabular-nums">
          <span className="text-slate-500 dark:text-[#A4B1C0] font-medium">
            Search Boundaries
          </span>
          <span className="font-mono font-semibold text-slate-800 dark:text-[#F4F5F1]">
            {displayLow !== null && displayHigh !== null
              ? `[${displayLow} .. ${displayHigh}] (${displayHigh - displayLow + 1} elements)`
              : '—'}
          </span>
        </div>
        <div
          className="grid grid-cols-9 gap-1"
          aria-label="1D array search range indicator"
        >
          {visualizerState.array.map((_, idx) => {
            const inRange =
              displayLow !== null &&
              displayHigh !== null &&
              idx >= displayLow &&
              idx <= displayHigh;
            const isMid = displayMid === idx;
            const isFound = isFoundStep && idx === visualizerState.foundIndex;
            return (
              <div key={idx} className="flex flex-col items-center gap-0.5">
                <div
                  className={`w-full h-1.5 rounded-full transition-all duration-200 ${
                    isFound
                      ? 'bg-[#B6F36A]'
                      : isMid
                        ? 'bg-[#F2A65A]'
                        : inRange
                          ? 'bg-[#67D8CB]/75'
                          : 'bg-slate-300/60 dark:bg-white/[0.06]'
                  }`}
                />
                <span
                  className={`text-[8px] font-mono tabular-nums ${
                    inRange
                      ? 'text-slate-600 dark:text-[#F4F5F1] font-semibold'
                      : 'text-slate-400/70 dark:text-slate-600'
                  }`}
                >
                  {idx}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Array Visualization: individual boxes with index clearly underneath */}
      <div className="rounded-xl bg-slate-100/75 dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.08] p-3.5">
        <div className="grid grid-cols-3 gap-x-2.5 gap-y-3 tabular-nums">
          {visualizerState.array.map((value, idx) => {
            const inRange =
              displayLow !== null &&
              displayHigh !== null &&
              idx >= displayLow &&
              idx <= displayHigh;
            const isLow = displayLow === idx;
            const isHigh = displayHigh === idx;
            const isMid = displayMid === idx;
            const isFound = isFoundStep && idx === visualizerState.foundIndex;

            return (
              <div key={`${idx}-${value}`} className="flex flex-col items-center">
                <motion.div
                  layout
                  initial={false}
                  animate={
                    isFound
                      ? {
                          scale: reducedMotion ? 1 : [1, 1.07, 1.02],
                        }
                      : isMid
                        ? {
                            scale: reducedMotion ? 1 : [1, 1.04, 1.02],
                          }
                        : { scale: 1 }
                  }
                  transition={{
                    duration: reducedMotion ? 0.1 : isFound ? 0.42 : 0.28,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  aria-label={`Index ${idx}, value ${value}, ${
                    isFound
                      ? 'target found'
                      : isMid
                        ? 'middle element'
                        : inRange
                          ? 'in active search range'
                          : 'eliminated'
                  }`}
                  className={`relative w-full rounded-lg px-2 py-2.5 border text-center transition-colors duration-200 ${
                    isFound
                      ? 'bg-[#B6F36A]/18 border-[#B6F36A] text-[#3f6a0b] dark:text-[#B6F36A] shadow-lab-lime'
                      : isMid
                        ? 'bg-[#F2A65A]/18 border-[#F2A65A] text-[#9a5512] dark:text-[#F2A65A] shadow-lab-amber'
                        : inRange
                          ? 'bg-white dark:bg-[#142132] border-slate-300 dark:border-[#67D8CB]/35 text-slate-900 dark:text-[#F4F5F1]'
                          : 'bg-slate-200/40 dark:bg-white/[0.02] border-dashed border-slate-300/60 dark:border-white/[0.06] text-slate-400 dark:text-slate-600 opacity-35'
                  }`}
                >
                  {isFound && !reducedMotion && (
                    <motion.span
                      aria-hidden="true"
                      initial={{ opacity: 0.75, scale: 0.96 }}
                      animate={{ opacity: 0, scale: 1.18 }}
                      transition={{ duration: 0.75, ease: 'easeOut' }}
                      className="pointer-events-none absolute inset-0 rounded-lg border-2 border-[#B6F36A]/80"
                    />
                  )}

                  {/* Distinct LOW / MID / HIGH pointer indicators */}
                  <div className="flex items-center justify-center gap-1 min-h-[16px] mb-1">
                    {isLow && (
                      <span className="px-1.5 py-[1px] rounded text-[8px] font-mono font-bold bg-[#67D8CB]/20 text-[#126b61] dark:text-[#67D8CB] border border-[#67D8CB]/35">
                        LOW
                      </span>
                    )}
                    {isMid && (
                      <span className="px-1.5 py-[1px] rounded text-[8px] font-mono font-bold bg-[#F2A65A]/25 text-[#9a5512] dark:text-[#F2A65A] border border-[#F2A65A]/45">
                        MID
                      </span>
                    )}
                    {isHigh && (
                      <span className="px-1.5 py-[1px] rounded text-[8px] font-mono font-bold bg-[#67D8CB]/20 text-[#126b61] dark:text-[#67D8CB] border border-[#67D8CB]/35">
                        HIGH
                      </span>
                    )}
                  </div>

                  {/* Array element value */}
                  <div
                    className={`text-base font-mono font-bold tracking-tight ${
                      !inRange ? 'line-through decoration-slate-400/60' : ''
                    }`}
                  >
                    {value}
                  </div>

                  {/* Element state micro-label */}
                  <div className="text-[8px] mt-1 font-mono font-semibold uppercase tracking-wider opacity-75">
                    {isFound
                      ? 'Found'
                      : isMid
                        ? 'Middle'
                        : inRange
                          ? 'Active'
                          : 'Eliminated'}
                  </div>
                </motion.div>

                {/* Index number clearly underneath */}
                <span
                  className={`mt-1.5 text-[10px] font-mono font-semibold tabular-nums ${
                    isFound
                      ? 'text-[#497810] dark:text-[#B6F36A]'
                      : isMid
                        ? 'text-[#9a5512] dark:text-[#F2A65A]'
                        : inRange
                          ? 'text-slate-600 dark:text-[#A4B1C0]'
                          : 'text-slate-400 dark:text-slate-600'
                  }`}
                >
                  idx {idx}
                </span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-3.5 pt-2.5 border-t border-slate-200/80 dark:border-white/[0.06] flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[10px] font-mono text-slate-500 dark:text-[#A4B1C0]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#67D8CB]" /> LOW / HIGH
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#F2A65A]" /> MID
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[#B6F36A]" /> FOUND
          </span>
        </div>
      </div>

      {/* Current Comparison & Direction Box */}
      <div
        aria-live="polite"
        className="lab-surface p-3.5 space-y-2.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="section-eyebrow text-slate-500 dark:text-[#A4B1C0] flex items-center gap-1.5">
            {isFoundStep ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-[#B6F36A]" />
            ) : (
              <Eye className="h-3.5 w-3.5 text-[#67D8CB]" />
            )}
            Comparison & Direction
          </div>
          {directionInfo && (
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold border ${
                directionInfo.direction === 'found'
                  ? 'bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]'
                  : directionInfo.direction === 'right'
                    ? 'bg-[#67D8CB]/15 border-[#67D8CB]/40 text-[#126b61] dark:text-[#67D8CB]'
                    : 'bg-[#F2A65A]/15 border-[#F2A65A]/40 text-[#9a5512] dark:text-[#F2A65A]'
              }`}
            >
              {directionInfo.direction === 'left' && (
                <ArrowLeft className="h-3 w-3" />
              )}
              {directionInfo.label}
              {directionInfo.direction === 'right' && (
                <ArrowRight className="h-3 w-3" />
              )}
            </span>
          )}
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={comparisonLabel}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -3 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.18 }}
            className="text-xs font-mono text-slate-800 dark:text-[#F4F5F1] leading-relaxed tabular-nums"
          >
            {comparisonLabel}
          </motion.p>
        </AnimatePresence>

        {/* Clear completion state */}
        <AnimatePresence>
          {visualizerState.phase === 'completed' && isFoundStep && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2 }}
              className="rounded-lg bg-[#B6F36A]/15 border border-[#B6F36A]/40 px-3 py-2 text-[11px] font-mono font-semibold text-[#497810] dark:text-[#B6F36A] flex items-center gap-2 tabular-nums"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                Target {visualizerState.target} found at index{' '}
                {visualizerState.foundIndex} in{' '}
                {visualizerState.revealedIterations.length} iterations.
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Iteration Progress */}
      <div className="lab-surface p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="font-display text-xs font-semibold text-slate-900 dark:text-[#F4F5F1]">
            Iteration Trace
          </span>
          {visualizerState.phase === 'completed' && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepIndex((p) => Math.max(0, p - 1));
                }}
                disabled={stepIndex <= 0}
                aria-label="Previous iteration"
                className="btn-secondary p-1 rounded"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setStepIndex(0);
                  setIsAutoPlaying(true);
                }}
                aria-label="Replay trace animation"
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] font-mono font-semibold bg-[#B6F36A]/15 text-[#497810] dark:text-[#B6F36A] border border-[#B6F36A]/35 hover:bg-[#B6F36A]/25 active:scale-[0.98] transition-all"
              >
                {isAutoPlaying ? (
                  <RotateCcw className="h-3 w-3 animate-spin" />
                ) : (
                  <Play className="h-3 w-3" />
                )}
                Replay
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAutoPlaying(false);
                  setStepIndex((p) =>
                    Math.min(visualizerState.revealedIterations.length - 1, p + 1)
                  );
                }}
                disabled={stepIndex >= visualizerState.revealedIterations.length - 1}
                aria-label="Next iteration"
                className="btn-secondary p-1 rounded"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>

        {visualizerState.revealedIterations.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-[#A4B1C0] leading-relaxed">
            Iteration steps unlock progressively as you reason through the search—keeping future steps hidden until appropriate.
          </p>
        ) : (
          <div className="space-y-1.5">
            {visualizerState.revealedIterations.map((it, idx) => {
              const selected = idx === stepIndex;
              return (
                <button
                  key={it.iteration}
                  type="button"
                  onClick={() => {
                    setIsAutoPlaying(false);
                    setStepIndex(idx);
                  }}
                  className={`w-full text-left rounded-lg px-3 py-2 text-xs border transition-all active:scale-[0.985] ${
                    selected
                      ? 'bg-[#67D8CB]/12 border-[#67D8CB]/45 text-slate-900 dark:text-[#F4F5F1]'
                      : 'bg-slate-50/90 dark:bg-[#090E17]/60 border-slate-200 dark:border-white/[0.06] text-slate-600 dark:text-[#A4B1C0] hover:border-[#67D8CB]/30'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono tabular-nums">
                    <span className="font-semibold">Iteration {it.iteration}</span>
                    <span>
                      mid={it.mid} (val {it.midValue})
                    </span>
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5 tabular-nums">
                    low={it.low}, high={it.high} · {it.update}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
