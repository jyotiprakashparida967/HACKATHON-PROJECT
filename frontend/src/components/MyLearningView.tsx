import React from 'react';
import { motion } from 'framer-motion';
import { Award, Clock, Compass, Sparkles } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { SessionRunHistoryItem } from '../types/tutor';

interface MyLearningViewProps {
  history: SessionRunHistoryItem[];
  onGoToWorkspace: () => void;
}

export const MyLearningView: React.FC<MyLearningViewProps> = ({
  history,
  onGoToWorkspace,
}) => {
  const chartData = history.map((item, idx) => ({
    run: `Run ${idx + 1}`,
    turns: item.turnsUsed,
    hints: item.hintsUsed,
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <p className="section-eyebrow text-[#67D8CB]">
          Session Log (Current Browser Tab)
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.02em] mt-1.5">
          My Learning Progress
        </h1>
        <p className="text-sm text-slate-600 dark:text-[#A4B1C0] mt-1.5 leading-relaxed">
          Tracks completed runs in this browser tab only. No personal data or conversations are stored persistently.
        </p>
      </div>

      {history.length === 0 ? (
        <div className="lab-panel p-10 sm:p-12 text-center space-y-3.5">
          <div className="mx-auto h-11 w-11 rounded-xl bg-[#B6F36A]/15 border border-[#B6F36A]/35 flex items-center justify-center text-[#497810] dark:text-[#B6F36A]">
            <Sparkles className="h-5 w-5" />
          </div>
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-[#F4F5F1]">
            No completed runs yet in this session
          </h2>
          <p className="text-sm text-slate-500 dark:text-[#A4B1C0] max-w-md mx-auto leading-relaxed">
            Complete a Binary Search practice run in the Learning Lab to view your qualitative understanding label and personalised next step here.
          </p>
          <button
            type="button"
            onClick={onGoToWorkspace}
            className="btn-primary mt-2 px-4 py-2 rounded-lg text-xs"
          >
            Return to Learning Lab
          </button>
        </div>
      ) : (
        <>
          <div className="lab-panel p-5 sm:p-6">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1] mb-4">
              Turns & Hints Used Across Session Runs
            </h2>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(164,177,192,0.14)" />
                  <XAxis dataKey="run" tick={{ fontSize: 12, fill: '#A4B1C0' }} />
                  <YAxis
                    allowDecimals={false}
                    domain={[0, 3]}
                    tick={{ fontSize: 12, fill: '#A4B1C0' }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#101927',
                      borderColor: 'rgba(103,216,203,0.25)',
                      borderRadius: '8px',
                      fontSize: '12px',
                      color: '#F4F5F1',
                    }}
                  />
                  <Bar dataKey="turns" name="Turns Used" fill="#67D8CB" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="hints" name="Hints Used" fill="#F2A65A" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="space-y-3.5">
            {history.map((run, idx) => (
              <motion.div
                key={run.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.22, delay: idx * 0.04 }}
                className="lab-panel-hover p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-mono text-slate-500 dark:text-[#A4B1C0] tabular-nums">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                      Run #{idx + 1} · {run.completedAt} · {run.turnsUsed} turn(s),{' '}
                      {run.hintsUsed} hint(s)
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded font-mono text-[11px] font-bold border ${
                      run.label === 'DEMONSTRATED UNDERSTANDING'
                        ? 'bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]'
                        : run.label === 'DEVELOPING'
                          ? 'bg-[#67D8CB]/15 border-[#67D8CB]/40 text-[#126b61] dark:text-[#67D8CB]'
                          : 'bg-[#F2A65A]/15 border-[#F2A65A]/40 text-[#9a5512] dark:text-[#F2A65A]'
                    }`}
                  >
                    <Award className="h-3 w-3" />
                    {run.label}
                  </span>
                </div>
                <p className="text-sm text-slate-800 dark:text-[#F4F5F1] leading-relaxed">
                  <span className="font-semibold">Understood:</span> {run.whatUnderstood}
                </p>
                {run.gapObserved && (
                  <p className="text-xs text-slate-600 dark:text-[#A4B1C0] leading-relaxed">
                    <span className="font-semibold">Observed gap:</span> {run.gapObserved}
                  </p>
                )}
                <p className="text-xs text-[#126b61] dark:text-[#67D8CB] flex items-center gap-1.5">
                  <Compass className="h-3.5 w-3.5 shrink-0" />
                  <span>{run.nextStep}</span>
                </p>
              </motion.div>
            ))}
          </div>
        </>
      )}
    </div>
  );
};
