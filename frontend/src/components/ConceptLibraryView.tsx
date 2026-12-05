import React from 'react';
import { ArrowRight, BookOpen, CheckCircle2, Code2 } from 'lucide-react';
import type { ConceptCardData } from '../types/tutor';

interface ConceptLibraryViewProps {
  concept: ConceptCardData;
  onPracticeConcept: () => void;
}

export const ConceptLibraryView: React.FC<ConceptLibraryViewProps> = ({
  concept,
  onPracticeConcept,
}) => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <p className="section-eyebrow text-[#67D8CB]">
          Concept Archive
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.02em] mt-1.5">
          {concept.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#A4B1C0] mt-1.5 leading-relaxed">
          Verified curriculum reference used as the single source of truth by the MINDORA Cognitive Learning Lab.
        </p>
      </div>

      <div className="lab-panel p-6 sm:p-7 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-lg bg-[#B6F36A]/15 border border-[#B6F36A]/35 flex items-center justify-center text-[#497810] dark:text-[#B6F36A]">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-[#F4F5F1]">
                {concept.title} — Concept Card
              </h2>
              <span className="text-xs font-mono text-slate-500 dark:text-[#A4B1C0]">
                Time: O(log n) · Space: O(1) iterative
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onPracticeConcept}
            className="group btn-primary px-4 py-2 rounded-lg text-xs"
          >
            Open in Learning Lab
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>

        <div>
          <h3 className="section-eyebrow text-slate-500 dark:text-[#A4B1C0] mb-2">
            Learning Objective
          </h3>
          <p className="text-sm text-slate-800 dark:text-[#F4F5F1] leading-relaxed">
            {concept.learningObjective}
          </p>
        </div>

        <div>
          <h3 className="section-eyebrow text-slate-500 dark:text-[#A4B1C0] mb-2">
            Concept Summary
          </h3>
          <p className="text-sm text-slate-700 dark:text-[#A4B1C0] leading-relaxed">
            {concept.conceptNotes.summary}
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-5">
          <div className="lab-surface p-5">
            <h4 className="section-eyebrow text-[#67D8CB] mb-3 flex items-center gap-1.5">
              <Code2 className="h-3.5 w-3.5" />
              Algorithm Steps
            </h4>
            <ol className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-[#F4F5F1] list-decimal list-inside">
              {concept.conceptNotes.algorithm.map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>
          </div>

          <div className="lab-surface p-5">
            <h4 className="section-eyebrow text-[#497810] dark:text-[#B6F36A] mb-3 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Important Points
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-700 dark:text-[#F4F5F1]">
              {concept.conceptNotes.importantPoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B6F36A] mt-2 shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
