import React from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  BookOpen,
  History,
  Home,
  LogOut,
  MessageSquareCode,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Sun,
} from 'lucide-react';
import type { ThemeMode } from '../hooks/useTheme';
import { MindoraLogo } from './MindoraLogo';

export type WorkspaceNavTab =
  | 'workspace'
  | 'library'
  | 'my-learning'
  | 'settings';

interface WorkspaceSidebarProps {
  activeTab: WorkspaceNavTab;
  onSelectTab: (tab: WorkspaceNavTab) => void;
  onBackToLanding: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  turnCount: number;
  maxTurns: number | null;
  hintsUsed: number;
  maxHints: number | null;
  isCompleted: boolean;
  learnerLabel?: string;
  onSignOut?: () => void;
}

export const WorkspaceSidebar: React.FC<WorkspaceSidebarProps> = ({
  activeTab,
  onSelectTab,
  onBackToLanding,
  theme,
  onToggleTheme,
  collapsed,
  onToggleCollapse,
  turnCount,
  maxTurns,
  hintsUsed,
  maxHints,
  isCompleted,
  learnerLabel = 'Guest Learner',
  onSignOut,
}) => {
  const navItems: Array<{
    id: WorkspaceNavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'workspace', label: 'Learning Workspace', icon: MessageSquareCode },
    { id: 'library', label: 'Concept Library', icon: BookOpen },
    { id: 'my-learning', label: 'My Learning', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`flex flex-col border-r border-slate-200/80 dark:border-white/[0.08] bg-white/95 dark:bg-[#11182B]/90 backdrop-blur-xl transition-all duration-200 shrink-0 ${
        collapsed ? 'w-[74px]' : 'w-64'
      }`}
    >
      {/* Top logo + collapse */}
      <div className="h-16 px-3.5 flex items-center justify-between border-b border-slate-200/80 dark:border-white/[0.07]">
        {!collapsed ? (
          <button
            type="button"
            onClick={onBackToLanding}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 rounded-lg"
            title="Return to MINDORA Home"
          >
            <MindoraLogo size="sm" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onBackToLanding}
            className="mx-auto h-8 w-8 rounded-lg bg-violet-500/10 border border-violet-500/25 flex items-center justify-center text-xs font-bold text-violet-600 dark:text-violet-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
            title="MINDORA Home"
          >
            M
          </button>
        )}
        <button
          type="button"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-white/[0.06] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 transition-colors"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation links */}
      <nav className="flex-1 p-3 space-y-1">
        {!collapsed && (
          <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400 dark:text-slate-500">
            Navigation
          </div>
        )}
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              title={collapsed ? item.label : undefined}
              className={`relative w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 ${
                active
                  ? 'text-violet-700 dark:text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebarActivePill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-xl bg-violet-600/12 dark:bg-violet-500/[0.14] border border-violet-500/30 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.08)]"
                />
              )}
              {active && !collapsed && (
                <span className="relative z-10 w-1 h-4 rounded-full bg-gradient-to-b from-violet-400 to-blue-500 -ml-1" />
              )}
              <item.icon
                className={`relative z-10 h-4 w-4 shrink-0 ${
                  active ? 'text-violet-600 dark:text-violet-300' : ''
                }`}
              />
              {!collapsed && (
                <span className="relative z-10 truncate">{item.label}</span>
              )}
            </button>
          );
        })}

        <div className="pt-2 mt-2 border-t border-slate-200/70 dark:border-white/[0.06]">
          <button
            type="button"
            onClick={onBackToLanding}
            title={collapsed ? 'Landing Page' : undefined}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50"
          >
            <Home className="h-4 w-4 shrink-0" />
            {!collapsed && <span className="truncate">Back to Home</span>}
          </button>
        </div>
      </nav>

      {/* Session status + theme toggle */}
      <div className="p-3 border-t border-slate-200/80 dark:border-white/[0.07] space-y-2.5">
        {!collapsed && (
          <div className="rounded-xl bg-slate-100/85 dark:bg-[#151E33] border border-slate-200/90 dark:border-white/[0.08] p-3.5 space-y-2.5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.04)]">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-violet-500" />
                Session Status
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isCompleted
                    ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-600 dark:text-emerald-300'
                    : 'bg-blue-500/12 border-blue-500/30 text-blue-600 dark:text-blue-300'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 rounded-full ${
                    isCompleted ? 'bg-emerald-400' : 'bg-blue-400 animate-pulse'
                  }`}
                />
                {isCompleted ? 'Completed' : 'Active'}
              </span>
            </div>

            <div className="space-y-1.5 pt-0.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                <span>Attempts</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {turnCount}
                  {maxTurns !== null ? `/${maxTurns}` : ' · Unlimited'}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-slate-300/70 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    turnCount > 0 ? 'w-full bg-[#67D8CB]' : 'w-0'
                  }`}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                <span>Hints</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">
                  {hintsUsed}
                  {maxHints !== null ? `/${maxHints}` : ' · Opt-In'}
                </span>
              </div>
              <div className="h-1 w-full rounded-full bg-slate-300/70 dark:bg-white/[0.08] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    hintsUsed > 0 ? 'w-full bg-[#F2A65A]' : 'w-0'
                  }`}
                />
              </div>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          title="Toggle color theme"
          className="btn-secondary w-full px-3 py-2 rounded-xl text-xs"
        >
          {theme === 'dark' ? (
            <Sun className="h-3.5 w-3.5" />
          ) : (
            <Moon className="h-3.5 w-3.5" />
          )}
          {!collapsed && (
            <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </button>

        {onSignOut && (
          <button
            type="button"
            onClick={onSignOut}
            title={`Signed in as ${learnerLabel} · Sign out`}
            className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100/80 dark:hover:bg-white/[0.04] hover:text-slate-900 dark:hover:text-white transition-colors"
          >
            {!collapsed && (
              <span className="truncate text-[11px] font-medium">
                {learnerLabel}
              </span>
            )}
            <LogOut className={`h-3.5 w-3.5 shrink-0 ${collapsed ? 'mx-auto' : ''}`} />
          </button>
        )}
      </div>
    </aside>
  );
};
