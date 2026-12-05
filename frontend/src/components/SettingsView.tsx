import React from 'react';
import { BookOpen, Keyboard, Moon, Server, Sliders, Sun } from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';

interface SettingsViewProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  reducedMotion: boolean;
  onToggleReducedMotion: () => void;
  aiStatus: {
    checked: boolean;
    aiConfigured: boolean;
    model: string;
  };
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  onToggleTheme,
  reducedMotion,
  onToggleReducedMotion,
  aiStatus,
}) => {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <p className="section-eyebrow text-[#67D8CB]">
          Lab Preferences & Telemetry
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.02em] mt-1.5">
          Workspace Settings
        </h1>
      </div>

      <div className="lab-panel divide-y divide-slate-200/80 dark:divide-white/[0.08]">
        {/* Theme */}
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1]">
              Appearance Theme
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1">
              Switch between Cognitive Lab dark mode (default) and editorial light mode.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleTheme}
            className="btn-secondary px-3.5 py-2 rounded-lg text-xs"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="h-4 w-4 text-[#F2A65A]" /> Switch to Light
              </>
            ) : (
              <>
                <Moon className="h-4 w-4" /> Switch to Dark
              </>
            )}
          </button>
        </div>

        {/* Visualizer animation */}
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1] flex items-center gap-2">
              <Sliders className="h-4 w-4 text-[#67D8CB]" />
              Reduced Visualizer Motion
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1">
              Speed up array pointer transitions and iteration replay timing.
            </p>
          </div>
          <button
            type="button"
            onClick={onToggleReducedMotion}
            className={`px-3.5 py-2 rounded-lg text-xs font-semibold border transition-all active:scale-[0.98] ${
              reducedMotion
                ? 'btn-primary'
                : 'btn-secondary'
            }`}
          >
            {reducedMotion ? 'Enabled' : 'Disabled'}
          </button>
        </div>

        {/* Infinite Learning Loop Protocol */}
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-lg">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1] flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-[#B6F36A]" />
              Infinite Learning Loop
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1 leading-relaxed">
              Unlimited reasoning attempts and opt-in progressive hints with no automatic solution reveal. Runs complete only when you verify a correct trace or click Show Solution.
            </p>
          </div>
          <span className="px-3 py-1 rounded font-mono text-xs font-semibold border bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]">
            Always Active
          </span>
        </div>

        {/* Keyboard shortcuts */}
        <div className="p-5 sm:p-6 space-y-3">
          <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1] flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-[#B6F36A]" />
            Keyboard Accessibility
          </h2>
          <div className="grid sm:grid-cols-2 gap-2.5 text-xs text-slate-600 dark:text-[#A4B1C0] pt-1">
            <div className="lab-surface px-3.5 py-2.5 flex items-center justify-between">
              <span>Submit reasoning</span>
              <kbd className="font-mono font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-[#142132] border border-slate-200 dark:border-white/10 text-[11px]">
                Enter
              </kbd>
            </div>
            <div className="lab-surface px-3.5 py-2.5 flex items-center justify-between">
              <span>Insert newline</span>
              <kbd className="font-mono font-semibold px-1.5 py-0.5 rounded bg-white dark:bg-[#142132] border border-slate-200 dark:border-white/10 text-[11px]">
                Shift + Enter
              </kbd>
            </div>
          </div>
        </div>

        {/* Backend AI health */}
        <div className="p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1] flex items-center gap-2">
              <Server className="h-4 w-4 text-[#B6F36A]" />
              Backend Gemini Engine
            </h2>
            <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1">
              Configured server model:{' '}
              <span className="font-mono text-slate-700 dark:text-[#F4F5F1]">
                {aiStatus.model}
              </span>
            </p>
          </div>
          <span
            className={`px-3 py-1 rounded font-mono text-xs font-semibold border ${
              aiStatus.aiConfigured
                ? 'bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]'
                : 'bg-[#F2A65A]/15 border-[#F2A65A]/40 text-[#9a5512] dark:text-[#F2A65A]'
            }`}
          >
            {!aiStatus.checked
              ? 'Checking...'
              : aiStatus.aiConfigured
                ? 'Gemini Connected'
                : 'API Key Needed (.env)'}
          </span>
        </div>
      </div>
    </div>
  );
};
