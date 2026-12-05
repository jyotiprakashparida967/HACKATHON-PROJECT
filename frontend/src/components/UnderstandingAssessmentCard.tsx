import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Compass,
  Lightbulb,
  Target,
} from 'lucide-react';
import type { TutorResponsePayload } from '../types/tutor';

interface UnderstandingAssessmentCardProps {
  response: TutorResponsePayload;
}

export const UnderstandingAssessmentCard: React.FC<
  UnderstandingAssessmentCardProps
> = ({ response }) => {
  if (
    response.conversation_status !== 'completed' ||
    !response.understanding_label
  ) {
    return null;
  }

  const label = response.understanding_label;

  const badgeStyle =
    label === 'DEMONSTRATED UNDERSTANDING'
      ? 'bg-[#B6F36A]/15 border-[#B6F36A]/45 text-[#497810] dark:text-[#B6F36A]'
      : label === 'DEVELOPING'
        ? 'bg-[#67D8CB]/15 border-[#67D8CB]/45 text-[#126b61] dark:text-[#67D8CB]'
        : 'bg-[#F2A65A]/15 border-[#F2A65A]/45 text-[#9a5512] dark:text-[#F2A65A]';

  const topAccent =
    label === 'DEMONSTRATED UNDERSTANDING'
      ? 'from-[#B6F36A] via-[#67D8CB] to-transparent'
      : label === 'DEVELOPING'
        ? 'from-[#67D8CB] via-[#B6F36A] to-transparent'
        : 'from-[#F2A65A] via-[#67D8CB] to-transparent';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28 }}
      className="lab-panel relative overflow-hidden p-5 sm:p-6 space-y-5 border-[#B6F36A]/35"
    >
      <div
        className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${topAccent}`}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-[#B6F36A]/15 border border-[#B6F36A]/35 flex items-center justify-center text-[#497810] dark:text-[#B6F36A]">
            <Award className="h-4 w-4" />
          </div>
          <div>
            <div className="section-eyebrow text-[#67D8CB]">
              Understanding Moment
            </div>
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-[#F4F5F1] tracking-tight">
              Run Assessment
            </h3>
          </div>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded font-mono text-[11px] font-bold tracking-wider border ${badgeStyle}`}
        >
          <CheckCircle2 className="h-3.5 w-3.5" />
          {label}
        </span>
      </div>

      {/* Evidence-based explanation */}
      {response.understanding_reason && (
        <div className="rounded-lg bg-slate-50/90 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-4">
          <div className="section-eyebrow text-slate-500 dark:text-[#A4B1C0] mb-1.5">
            Evidence-Based Explanation
          </div>
          <p className="text-sm text-slate-800 dark:text-[#F4F5F1] leading-relaxed">
            {response.understanding_reason}
          </p>
        </div>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="rounded-lg bg-[#B6F36A]/[0.08] border border-[#B6F36A]/25 p-4">
          <div className="section-eyebrow text-[#497810] dark:text-[#B6F36A] mb-1.5 flex items-center gap-1.5">
            <Lightbulb className="h-3.5 w-3.5" />
            What You Understood
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-[#F4F5F1] leading-relaxed">
            {response.what_understood ||
              'Engaged with the Binary Search setup and sorted search boundaries.'}
          </p>
        </div>

        <div className="rounded-lg bg-slate-100/80 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-4">
          <div className="section-eyebrow text-[#9a5512] dark:text-[#F2A65A] mb-1.5 flex items-center gap-1.5">
            <Target className="h-3.5 w-3.5" />
            Observed Gap
          </div>
          <p className="text-xs sm:text-sm text-slate-700 dark:text-[#F4F5F1] leading-relaxed">
            {response.gap_observed || 'None — all required reasoning points were covered.'}
          </p>
        </div>
      </div>

      {response.next_step && (
        <div className="rounded-lg bg-[#67D8CB]/[0.09] border border-[#67D8CB]/30 p-4 flex items-start gap-3">
          <Compass className="h-4 w-4 text-[#126b61] dark:text-[#67D8CB] shrink-0 mt-0.5" />
          <div>
            <div className="section-eyebrow text-[#126b61] dark:text-[#67D8CB]">
              Personalised Next Step
            </div>
            <p className="text-sm text-slate-800 dark:text-[#F4F5F1] mt-1 leading-relaxed">
              {response.next_step}
            </p>
          </div>
        </div>
      )}

      {response.solution && (
        <div className="rounded-lg bg-slate-900 dark:bg-[#090E17] border border-slate-800 dark:border-white/[0.09] p-4">
          <div className="font-mono text-xs font-semibold text-[#67D8CB] flex items-center gap-2 mb-2.5">
            <BookOpen className="h-4 w-4" />
            Verified Reference Solution
          </div>
          <pre className="text-xs font-mono text-[#F4F5F1] whitespace-pre-wrap leading-relaxed tabular-nums">
            {response.solution}
          </pre>
        </div>
      )}
    </motion.div>
  );
};
