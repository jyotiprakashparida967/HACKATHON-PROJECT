import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  HelpCircle,
  History,
  Home,
  Lightbulb,
  Loader2,
  LogOut,
  Menu,
  MessageSquareCode,
  Moon,
  RefreshCw,
  RotateCcw,
  Send,
  Settings,
  ShieldAlert,
  Sparkles,
  Sun,
  TerminalSquare,
  X,
} from 'lucide-react';
import { BinarySearchVisualizer } from '../components/BinarySearchVisualizer';
import { ConceptLibraryView } from '../components/ConceptLibraryView';
import { MindoraLogo } from '../components/MindoraLogo';
import { MyLearningView } from '../components/MyLearningView';
import { SettingsView } from '../components/SettingsView';
import { UnderstandingAssessmentCard } from '../components/UnderstandingAssessmentCard';
import type { WorkspaceNavTab } from '../components/WorkspaceSidebar';
import type { ThemeMode } from '../hooks/useTheme';
import {
  ApiClientError,
  createNewRun,
  declineTutorHint,
  fetchConceptCard,
  fetchHealth,
  requestTutorHint,
  revealReferenceSolution,
  submitTutorTurn,
} from '../services/apiClient';
import type {
  AssessmentType,
  ChatMessage,
  ConceptCardData,
  SessionRunHistoryItem,
  TutorResponsePayload,
  TutorTurnResult,
  VisualizerState,
} from '../types/tutor';

interface WorkspacePageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToLanding: () => void;
  learnerLabel?: string;
  onSignOut?: () => void;
}

const FALLBACK_CONCEPT: ConceptCardData = {
  id: 'binary-search',
  title: 'Binary Search',
  learningObjective:
    'The learner must be able to explain Binary Search on a sorted array, trace changes to search boundaries and identify the target position.',
  conceptNotes: {
    summary:
      'Binary Search is an efficient searching algorithm used to find an element in a sorted collection. It repeatedly divides the search range into two halves.',
    algorithm: [
      'Initialise low to the first index and high to the last index.',
      'Calculate mid = floor((low + high) / 2).',
      'Compare array[mid] with target.',
      'If equal, the target is found.',
      'If array[mid] is smaller, update low = mid + 1.',
      'If array[mid] is greater, update high = mid - 1.',
      'Repeat while low <= high.',
      'If low > high, the target is not present.',
    ],
    importantPoints: [
      'Input must be sorted in ascending order.',
      'Indexing starts from zero.',
      'Each iteration eliminates approximately half the search range.',
      'Time complexity: O(log n).',
      'Iterative auxiliary space: O(1).',
      'This exercise assumes distinct array elements.',
    ],
  },
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    requirements: [
      'Initial low and high.',
      'Mid index and corresponding element in every iteration.',
      'How low or high changes.',
      'Final index.',
      'Number of middle elements inspected.',
    ],
  },
};

const INITIAL_VISUALIZER: VisualizerState = {
  phase: 'initial',
  array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
  target: 31,
  low: 0,
  high: 8,
  mid: null,
  comparisonText: 'Search range initialized: low = 0, high = 8. Awaiting your trace.',
  revealedIterations: [],
  activeIterationIndex: -1,
  foundIndex: null,
};

function formatTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export const WorkspacePage: React.FC<WorkspacePageProps> = ({
  theme,
  onToggleTheme,
  onBackToLanding,
  learnerLabel = 'Guest Learner',
  onSignOut,
}) => {
  const [activeTab, setActiveTab] = useState<WorkspaceNavTab>('workspace');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [notesExpanded, setNotesExpanded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  const [concept, setConcept] = useState<ConceptCardData>(FALLBACK_CONCEPT);
  const [sessionToken, setSessionToken] = useState<string>('');
  const [turnCount, setTurnCount] = useState(0);
  const [attemptCount, setAttemptCount] = useState(0);
  const [hintsUsed, setHintsUsed] = useState(0);
  const [hintCount, setHintCount] = useState(0);
  const [hintRequested, setHintRequested] = useState(false);
  const [hintPromptPending, setHintPromptPending] = useState(false);
  const [previousHints, setPreviousHints] = useState<string[]>([]);
  const [answerStatus, setAnswerStatus] = useState<AssessmentType | 'idle'>(
    'idle'
  );
  const [solutionRevealed, setSolutionRevealed] = useState(false);
  const [showSolutionConfirm, setShowSolutionConfirm] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestResponse, setLatestResponse] =
    useState<TutorResponsePayload | null>(null);
  const [visualizerState, setVisualizerState] =
    useState<VisualizerState>(INITIAL_VISUALIZER);
  const [sessionHistory, setSessionHistory] = useState<SessionRunHistoryItem[]>(
    []
  );

  const [inputValue, setInputValue] = useState('');
  const [isInitializing, setIsInitializing] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [lastFailedInput, setLastFailedInput] = useState<string | null>(null);
  const [aiStatus, setAiStatus] = useState({
    checked: false,
    aiConfigured: true,
    model: 'gemini-3.5-flash-lite',
  });

  const chatEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const applyRunState = useCallback((result: TutorTurnResult) => {
    setSessionToken(result.sessionToken);
    setTurnCount(result.turnCount);
    setAttemptCount(result.attemptCount);
    setHintsUsed(result.hintsUsed);
    setHintCount(result.hintCount);
    setHintRequested(result.hintRequested);
    setHintPromptPending(result.hintPromptPending);
    setPreviousHints(result.previousHints || []);
    setAnswerStatus(result.answerStatus);
    setSolutionRevealed(result.solutionRevealed);
    setVisualizerState(result.visualizerState);
  }, []);

  const recordCompletedRun = useCallback(
    (payload: TutorResponsePayload, turns: number, hints: number) => {
      if (
        payload.conversation_status === 'completed' &&
        payload.understanding_label
      ) {
        const entry: SessionRunHistoryItem = {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          completedAt: formatTime(),
          turnsUsed: turns,
          hintsUsed: hints,
          label: payload.understanding_label,
          whatUnderstood:
            payload.what_understood ||
            'Engaged with the Binary Search exercise.',
          gapObserved: payload.gap_observed ?? null,
          nextStep:
            payload.next_step ||
            'Review the iteration trace and try a fresh run.',
        };
        setSessionHistory((prev) => [entry, ...prev]);
      }
    },
    []
  );

  const startFreshRun = useCallback(async () => {
    setIsInitializing(true);
    setErrorBanner(null);
    setFallbackNotice(null);
    setLastFailedInput(null);
    setInputValue('');
    setShowSolutionConfirm(false);

    try {
      const run = await createNewRun();
      applyRunState(run);
      setLatestResponse(run.response);
      setMessages([
        {
          id: `init-${Date.now()}`,
          role: 'tutor',
          content: run.response.tutor_message,
          meta: run.response,
          timestamp: formatTime(),
        },
      ]);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to initialize learning session.';
      setErrorBanner(msg);
    } finally {
      setIsInitializing(false);
    }
  }, [applyRunState]);

  useEffect(() => {
    void (async () => {
      try {
        const [conceptRes, healthRes] = await Promise.all([
          fetchConceptCard().catch(() => null),
          fetchHealth().catch(() => null),
        ]);
        if (conceptRes?.concept) {
          setConcept(conceptRes.concept);
        }
        if (healthRes) {
          setAiStatus({
            checked: true,
            aiConfigured: healthRes.aiConfigured,
            model: healthRes.model,
          });
        } else {
          setAiStatus((prev) => ({ ...prev, checked: true }));
        }
      } finally {
        await startFreshRun();
      }
    })();
  }, [startFreshRun]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isSubmitting]);

  const isCompleted = latestResponse?.conversation_status === 'completed';
  const isInputLocked = isCompleted;

  const handleSendSubmission = async (overrideMessage?: string) => {
    if (isSubmitting || isInitializing || isInputLocked || !sessionToken) return;

    const textToSend =
      overrideMessage !== undefined ? overrideMessage : inputValue;
    const displayMessage =
      textToSend.trim().length > 0 ? textToSend.trim() : '[Empty submission]';

    setIsSubmitting(true);
    setErrorBanner(null);
    setFallbackNotice(null);
    setShowSolutionConfirm(false);

    if (overrideMessage === undefined) {
      setMessages((prev) => [
        ...prev,
        {
          id: `learner-${Date.now()}`,
          role: 'learner',
          content: displayMessage,
          turnNumber: attemptCount + 1,
          timestamp: formatTime(),
        },
      ]);
      setInputValue('');
    }

    try {
      const result = await submitTutorTurn(sessionToken, textToSend);
      applyRunState(result);

      if (result.isFallback) {
        setFallbackNotice(
          result.fallbackNotice ||
            'Temporary Fallback (Not AI-Generated): Gemini AI service is temporarily unavailable.'
        );
        setLastFailedInput(textToSend);
        setMessages((prev) => [
          ...prev,
          {
            id: `fallback-${Date.now()}`,
            role: 'system_fallback',
            content: result.response.tutor_message,
            timestamp: formatTime(),
          },
        ]);
      } else {
        setLastFailedInput(null);
        setLatestResponse(result.response);
        setMessages((prev) => [
          ...prev,
          {
            id: `tutor-${Date.now()}`,
            role: 'tutor',
            content: result.response.tutor_message,
            turnNumber: result.turnCount,
            meta: result.response,
            timestamp: formatTime(),
          },
        ]);
        recordCompletedRun(result.response, result.turnCount, result.hintsUsed);
      }
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Network error while reaching MINDORA API. Please retry.';
      setErrorBanner(message);
      setLastFailedInput(textToSend);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRequestHint = async () => {
    if (isSubmitting || isInitializing || isCompleted || !sessionToken) {
      return;
    }

    setIsSubmitting(true);
    setErrorBanner(null);
    setFallbackNotice(null);

    setMessages((prev) => [
      ...prev,
      {
        id: `learner-hint-${Date.now()}`,
        role: 'learner',
        content: 'Yes, I Need a Hint',
        timestamp: formatTime(),
      },
    ]);

    try {
      const result = await requestTutorHint(sessionToken);
      applyRunState(result);
      if (result.isFallback) {
        setFallbackNotice(
          result.fallbackNotice ||
            'Temporary Fallback (Not AI-Generated): Gemini AI service is temporarily unavailable.'
        );
      } else {
        setLatestResponse(result.response);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `tutor-hint-${Date.now()}`,
          role: result.isFallback ? 'system_fallback' : 'tutor',
          content: result.response.tutor_message,
          turnNumber: result.turnCount,
          meta: result.response,
          timestamp: formatTime(),
        },
      ]);
      setTimeout(() => inputRef.current?.focus(), 60);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to fetch hint right now. Please try again.';
      setErrorBanner(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeclineHint = async () => {
    if (isSubmitting || isInitializing || isCompleted || !sessionToken) return;

    setIsSubmitting(true);
    setErrorBanner(null);
    setFallbackNotice(null);

    setMessages((prev) => [
      ...prev,
      {
        id: `learner-nohint-${Date.now()}`,
        role: 'learner',
        content: "No, I'll Try Myself",
        timestamp: formatTime(),
      },
    ]);

    try {
      const result = await declineTutorHint(sessionToken);
      applyRunState(result);
      setLatestResponse(result.response);
      setMessages((prev) => [
        ...prev,
        {
          id: `tutor-nohint-${Date.now()}`,
          role: 'tutor',
          content: result.response.tutor_message,
          turnNumber: result.turnCount,
          meta: result.response,
          timestamp: formatTime(),
        },
      ]);
      setTimeout(() => inputRef.current?.focus(), 60);
    } catch (err) {
      const message =
        err instanceof ApiClientError
          ? err.message
          : 'Unable to continue without hint. Please try again.';
      setErrorBanner(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleShowSolution = async () => {
    if (isSubmitting || isInitializing || isCompleted || !sessionToken) return;

    setShowSolutionConfirm(false);
    setIsSubmitting(true);
    setErrorBanner(null);
    setFallbackNotice(null);

    setMessages((prev) => [
      ...prev,
      {
        id: `learner-sol-${Date.now()}`,
        role: 'learner',
        content: 'Show Worked Solution',
        turnNumber: turnCount + 1,
        timestamp: formatTime(),
      },
    ]);

    try {
      const result = await revealReferenceSolution(sessionToken);
      applyRunState(result);
      setLatestResponse(result.response);
      setMessages((prev) => [
        ...prev,
        {
          id: `tutor-sol-${Date.now()}`,
          role: 'tutor',
          content: result.response.tutor_message,
          turnNumber: result.turnCount,
          meta: result.response,
          timestamp: formatTime(),
        },
      ]);
      recordCompletedRun(result.response, result.turnCount, result.hintsUsed);
    } catch (err) {
      setErrorBanner(
        err instanceof Error ? err.message : 'Unable to reveal reference solution.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSendSubmission();
    }
  };

  const navItems: Array<{
    id: WorkspaceNavTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'workspace', label: 'Learning Lab', icon: MessageSquareCode },
    { id: 'library', label: 'Concept Library', icon: BookOpen },
    { id: 'my-learning', label: 'My Learning', icon: History },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const renderDiscoveryBadge = (meta?: TutorResponsePayload) => {
    if (!meta) return null;
    if (meta.action === 'hint' && meta.hint_number > 0) {
      return (
        <motion.span
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.2 }}
          className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#F2A65A]/15 text-[#9a5512] dark:text-[#F2A65A] border border-[#F2A65A]/40"
        >
          <Lightbulb className="h-3 w-3" />
          Discovery Hint {meta.hint_number}
        </motion.span>
      );
    }
    if (meta.action === 'clarify') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#67D8CB]/15 text-[#126b61] dark:text-[#67D8CB] border border-[#67D8CB]/35">
          <HelpCircle className="h-3 w-3" />
          Clarification
        </span>
      );
    }
    if (meta.action === 'redirect') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#F2A65A]/15 text-[#9a5512] dark:text-[#F2A65A] border border-[#F2A65A]/35">
          <ShieldAlert className="h-3 w-3" />
          {meta.assessment === 'prompt_injection' ? 'Guardrail' : 'Redirect'}
        </span>
      );
    }
    if (meta.action === 'assess_complete') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#B6F36A]/15 text-[#497810] dark:text-[#B6F36A] border border-[#B6F36A]/40">
          <Sparkles className="h-3 w-3" />
          Verified
        </span>
      );
    }
    if (meta.action === 'reveal_solution') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-mono text-[10px] font-semibold bg-[#67D8CB]/15 text-[#126b61] dark:text-[#67D8CB] border border-[#67D8CB]/35">
          <Eye className="h-3 w-3" />
          Reference Solution
        </span>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen flex flex-col text-slate-900 dark:text-[#F4F5F1]">
      {/* Top Cognitive Lab Navigation Header */}
      <header className="sticky top-0 z-40 h-16 px-4 sm:px-6 border-b border-slate-200/80 dark:border-white/[0.08] bg-[#F6F7F4]/90 dark:bg-[#090E17]/90 backdrop-blur-xl flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={() => setMobileNavOpen(true)}
            aria-label="Open lab navigation"
            className="lg:hidden btn-secondary p-2 rounded-lg"
          >
            <Menu className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onBackToLanding}
            className="text-left rounded-md"
            title="Return to MINDORA Home"
          >
            <MindoraLogo size="sm" />
          </button>

          <span className="hidden xl:inline-flex items-center px-2 py-0.5 rounded font-mono text-[10px] uppercase tracking-wider bg-[#101927] text-[#67D8CB] border border-[#67D8CB]/30">
            Cognitive Learning Lab
          </span>
        </div>

        {/* Desktop Nav Tabs */}
        <nav
          aria-label="Workspace sections"
          className="hidden lg:flex items-center gap-1 bg-slate-200/60 dark:bg-[#101927] p-1 rounded-lg border border-slate-200 dark:border-white/[0.08]"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`relative flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  active
                    ? 'text-[#090E17] dark:text-[#090E17] font-semibold'
                    : 'text-slate-600 dark:text-[#A4B1C0] hover:text-slate-900 dark:hover:text-[#F4F5F1]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="labNavPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-md bg-[#B6F36A]"
                  />
                )}
                <item.icon className="relative z-10 h-3.5 w-3.5" />
                <span className="relative z-10">{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-100 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-[#A4B1C0]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B6F36A]" />
            {learnerLabel}
          </span>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle color theme"
            className="btn-secondary p-2 rounded-lg"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-[#F2A65A]" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </button>

          {onSignOut && (
            <button
              type="button"
              onClick={onSignOut}
              title="Sign out"
              className="hidden sm:inline-flex btn-secondary px-2.5 py-1.5 rounded-lg text-xs"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          )}
        </div>
      </header>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileNavOpen(false)}
              className="fixed inset-0 bg-black/65 backdrop-blur-sm"
            />
            <motion.div
              initial={{ x: -260 }}
              animate={{ x: 0 }}
              exit={{ x: -260 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-64 bg-white dark:bg-[#101927] border-r border-slate-200 dark:border-white/[0.08] p-4 flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <MindoraLogo size="sm" />
                  <button
                    type="button"
                    onClick={() => setMobileNavOpen(false)}
                    aria-label="Close navigation"
                    className="btn-secondary p-1.5 rounded-lg"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="space-y-1">
                  {navItems.map((item) => {
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileNavOpen(false);
                        }}
                        className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          active
                            ? 'bg-[#B6F36A] text-[#090E17] font-semibold'
                            : 'text-slate-600 dark:text-[#A4B1C0] hover:bg-slate-100 dark:hover:bg-white/[0.05]'
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      onBackToLanding();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-600 dark:text-[#A4B1C0] hover:bg-slate-100 dark:hover:bg-white/[0.05]"
                  >
                    <Home className="h-4 w-4" />
                    <span>Back to Home</span>
                  </button>
                </div>
              </div>

              <div className="space-y-2 border-t border-slate-200 dark:border-white/[0.08] pt-3">
                <div className="text-xs font-mono text-slate-500 dark:text-[#A4B1C0]">
                  Learner: {learnerLabel}
                </div>
                {onSignOut && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileNavOpen(false);
                      onSignOut();
                    }}
                    className="btn-secondary w-full px-3 py-2 rounded-lg text-xs"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <AnimatePresence mode="wait">
          {activeTab === 'library' && (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <ConceptLibraryView
                concept={concept}
                onPracticeConcept={() => setActiveTab('workspace')}
              />
            </motion.div>
          )}

          {activeTab === 'my-learning' && (
            <motion.div
              key="my-learning"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <MyLearningView
                history={sessionHistory}
                onGoToWorkspace={() => setActiveTab('workspace')}
              />
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
            >
              <SettingsView
                theme={theme}
                onToggleTheme={onToggleTheme}
                reducedMotion={reducedMotion}
                onToggleReducedMotion={() => setReducedMotion((v) => !v)}
                aiStatus={aiStatus}
              />
            </motion.div>
          )}

          {activeTab === 'workspace' && (
            <motion.div
              key="workspace"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.18 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* SECTION A — THE CHALLENGE */}
              <section
                aria-label="Section A: The Challenge"
                className="lg:col-span-3 space-y-4"
              >
                <div className="lab-panel p-5 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="section-eyebrow text-[#67D8CB]">
                      SECTION A · THE CHALLENGE
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded font-mono text-[10px] font-semibold border ${
                        isCompleted
                          ? 'bg-[#B6F36A]/15 border-[#B6F36A]/40 text-[#497810] dark:text-[#B6F36A]'
                          : 'bg-[#67D8CB]/12 border-[#67D8CB]/35 text-[#126b61] dark:text-[#67D8CB]'
                      }`}
                    >
                      <Activity className="h-3 w-3" />
                      {isCompleted ? 'Completed' : 'Active'}
                    </span>
                  </div>

                  <div>
                    <h1 className="font-display text-lg font-bold text-slate-900 dark:text-[#F4F5F1] tracking-tight">
                      {concept.title}
                    </h1>
                    <p className="text-xs text-slate-600 dark:text-[#A4B1C0] mt-1.5 leading-relaxed">
                      {concept.learningObjective}
                    </p>
                  </div>

                  <div className="lab-surface p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-slate-500 dark:text-[#A4B1C0] flex items-center gap-1.5">
                        <TerminalSquare className="h-3.5 w-3.5 text-[#B6F36A]" />
                        SORTED ARRAY
                      </span>
                      <span className="px-2 py-0.5 rounded bg-[#B6F36A]/15 text-[#497810] dark:text-[#B6F36A] font-bold tabular-nums">
                        Target: {concept.practiceProblem.target}
                      </span>
                    </div>
                    <div className="font-mono text-xs text-slate-900 dark:text-[#F4F5F1] bg-white dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.08] rounded px-2.5 py-2 overflow-x-auto tabular-nums">
                      [{concept.practiceProblem.array.join(', ')}]
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 dark:text-[#A4B1C0] mb-2">
                      Explain all 5 points:
                    </div>
                    <ol className="space-y-1.5 text-xs text-slate-700 dark:text-[#F4F5F1] list-decimal list-inside leading-relaxed">
                      {concept.practiceProblem.requirements.map((req) => (
                        <li key={req}>{req}</li>
                      ))}
                    </ol>
                  </div>

                  {/* Collapsible Concept Notes */}
                  <div
                    id="concept-notes-section"
                    className="border-t border-slate-200/80 dark:border-white/[0.08] pt-3"
                  >
                    <button
                      type="button"
                      onClick={() => setNotesExpanded((v) => !v)}
                      aria-expanded={notesExpanded}
                      className="w-full flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-[#F4F5F1] hover:text-[#67D8CB] transition-colors py-1"
                    >
                      <span className="flex items-center gap-2">
                        <BookOpen className="h-3.5 w-3.5 text-[#67D8CB]" />
                        Concept Notes
                      </span>
                      {notesExpanded ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>

                    <AnimatePresence initial={false}>
                      {notesExpanded && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden"
                        >
                          <div className="pt-3 space-y-3 text-xs text-slate-600 dark:text-[#A4B1C0]">
                            <p className="leading-relaxed">
                              {concept.conceptNotes.summary}
                            </p>
                            <div>
                              <div className="font-mono text-[10px] uppercase tracking-wider text-[#67D8CB] mb-1">
                                Algorithm
                              </div>
                              <ol className="list-decimal list-inside space-y-1">
                                {concept.conceptNotes.algorithm.map((step) => (
                                  <li key={step}>{step}</li>
                                ))}
                              </ol>
                            </div>
                            <div>
                              <div className="font-mono text-[10px] uppercase tracking-wider text-[#B6F36A] mb-1">
                                Important Points
                              </div>
                              <ul className="space-y-1">
                                {concept.conceptNotes.importantPoints.map((pt) => (
                                  <li key={pt}>• {pt}</li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Run Actions */}
                  <div className="border-t border-slate-200/80 dark:border-white/[0.08] pt-3 space-y-2.5">
                    {showSolutionConfirm && !isCompleted && (
                      <div className="rounded-lg bg-[#F2A65A]/12 border border-[#F2A65A]/40 p-3 space-y-2">
                        <p className="text-[11px] font-medium text-slate-800 dark:text-[#F4F5F1] leading-relaxed">
                          Reveal worked solution now? This ends the active attempt and marks the answer as revealed.
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleShowSolution()}
                            disabled={isSubmitting}
                            className="px-2.5 py-1.5 rounded-md text-[11px] font-semibold bg-[#F2A65A] text-[#090E17] hover:brightness-105 transition"
                          >
                            Confirm Reveal
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowSolutionConfirm(false)}
                            disabled={isSubmitting}
                            className="btn-secondary px-2.5 py-1.5 rounded-md text-[11px]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setShowSolutionConfirm(true)}
                        disabled={
                          isSubmitting ||
                          isInitializing ||
                          isCompleted ||
                          showSolutionConfirm
                        }
                        className="btn-secondary px-3 py-2 rounded-lg text-xs"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Show Solution
                      </button>

                      <button
                        type="button"
                        onClick={() => void startFreshRun()}
                        disabled={isSubmitting || isInitializing}
                        className="btn-primary px-3 py-2 rounded-lg text-xs"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Start New Run
                      </button>
                    </div>
                  </div>
                </div>
              </section>

              {/* SECTION B — THE THINKING SPACE */}
              <section
                aria-label="Section B: The Thinking Space"
                className="lg:col-span-5 space-y-4"
              >
                <div className="lab-panel p-5 space-y-4">
                  {/* Header + Counters */}
                  <div className="space-y-3 pb-3 border-b border-slate-200/80 dark:border-white/[0.08]">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="section-eyebrow text-[#497810] dark:text-[#B6F36A]">
                          SECTION B · THE THINKING SPACE
                        </span>
                        <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-0.5">
                          {isCompleted
                            ? 'Run complete. Start a new run to practice again.'
                            : 'Infinite loop active · Submit reasoning anytime or click Show Solution'}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 text-xs font-mono tabular-nums">
                        <motion.span
                          key={`turn-${attemptCount}`}
                          initial={{ scale: 0.94, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className="px-2.5 py-1 rounded bg-slate-100 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] font-semibold"
                        >
                          Attempt #{attemptCount}
                        </motion.span>
                        <motion.span
                          key={`hint-${hintCount}`}
                          initial={{ scale: 0.94, opacity: 0.7 }}
                          animate={{ scale: 1, opacity: 1 }}
                          className={`px-2.5 py-1 rounded border font-semibold ${
                            hintCount > 0
                              ? 'bg-[#F2A65A]/15 border-[#F2A65A]/40 text-[#9a5512] dark:text-[#F2A65A]'
                              : 'bg-slate-100 dark:bg-[#101927] border-slate-200 dark:border-white/[0.08]'
                          }`}
                        >
                          Hints used: {hintCount}
                        </motion.span>
                      </div>
                    </div>

                    {/* Infinite Loop Status + Application State Pills */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-[#126b61] dark:text-[#67D8CB]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#67D8CB] animate-pulse" />
                        Unlimited Attempts · Opt-In Progressive Hints
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-[#A4B1C0]">
                        {answerStatus === 'correct'
                          ? 'Verified Correct'
                          : answerStatus === 'partially_correct'
                            ? 'Partially Correct'
                            : answerStatus === 'incorrect'
                              ? 'Needs Revision'
                              : answerStatus === 'off_topic'
                                ? 'Clarification'
                                : 'Ready'}
                        {hintRequested ? ' · Hint Active' : ''}
                        {solutionRevealed ? ' · Solution Shown' : ''}
                      </span>
                    </div>
                  </div>

                  {/* Error or Fallback Notice */}
                  {fallbackNotice && (
                    <div className="rounded-lg bg-[#F2A65A]/12 border border-[#F2A65A]/40 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#9a5512] dark:text-[#F2A65A]">
                      <div className="flex items-start gap-2.5">
                        <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{fallbackNotice}</span>
                      </div>
                      {lastFailedInput !== null && !isCompleted && (
                        <button
                          type="button"
                          onClick={() => void handleSendSubmission(lastFailedInput)}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#F2A65A]/20 hover:bg-[#F2A65A]/30 font-semibold"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Retry AI
                        </button>
                      )}
                    </div>
                  )}

                  {errorBanner && (
                    <div className="rounded-lg bg-rose-500/10 border border-rose-500/35 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-700 dark:text-rose-200">
                      <div className="flex items-start gap-2.5">
                        <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-rose-500" />
                        <span className="leading-relaxed">{errorBanner}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          lastFailedInput !== null
                            ? void handleSendSubmission(lastFailedInput)
                            : void startFreshRun()
                        }
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 font-semibold"
                      >
                        <RefreshCw className="h-3 w-3" />
                        Retry
                      </button>
                    </div>
                  )}

                  {/* Conversation & Reasoning Stream */}
                  <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                    {isInitializing ? (
                      <div className="lab-surface p-4 space-y-2.5 animate-pulse">
                        <div className="h-3 w-28 rounded bg-slate-200 dark:bg-white/10" />
                        <div className="h-4 w-full rounded bg-slate-200 dark:bg-white/10" />
                        <div className="h-4 w-3/4 rounded bg-slate-200 dark:bg-white/10" />
                      </div>
                    ) : (
                      <AnimatePresence initial={false}>
                        {messages.map((msg) => {
                          const isHintMessage =
                            msg.role === 'tutor' &&
                            msg.meta?.action === 'hint' &&
                            msg.meta.hint_number > 0;
                          return (
                            <motion.div
                              key={msg.id}
                              initial={{
                                opacity: 0,
                                y: 8,
                              }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className={`rounded-lg p-4 border ${
                                msg.role === 'learner'
                                  ? 'bg-slate-100/90 dark:bg-[#101927] border-slate-200 dark:border-white/[0.08] border-l-2 border-l-[#67D8CB]'
                                  : msg.role === 'system_fallback'
                                    ? 'bg-[#F2A65A]/10 border-[#F2A65A]/35'
                                    : isHintMessage
                                      ? 'bg-white dark:bg-[#090E17] border-[#F2A65A]/45 border-l-2 border-l-[#F2A65A]'
                                      : 'bg-white dark:bg-[#090E17] border-slate-200 dark:border-white/[0.08] border-l-2 border-l-[#B6F36A]'
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                                <div className="flex items-center gap-2">
                                  {msg.role === 'tutor' && (
                                    <Cpu className="h-3.5 w-3.5 text-[#B6F36A]" />
                                  )}
                                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#A4B1C0]">
                                    {msg.role === 'learner'
                                      ? `${learnerLabel}${msg.turnNumber ? ` · Turn ${msg.turnNumber}` : ''}`
                                      : msg.role === 'system_fallback'
                                        ? 'System Fallback (Not AI-Generated)'
                                        : 'MINDORA LAB'}
                                  </span>
                                  {renderDiscoveryBadge(msg.meta)}
                                </div>
                                <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                                  {msg.timestamp}
                                </span>
                              </div>

                              <p className="text-sm text-slate-800 dark:text-[#F4F5F1] whitespace-pre-wrap leading-[1.65]">
                                {msg.content}
                              </p>

                              {/* REASONING INSIGHT: "WHAT I NOTICED" */}
                              {msg.role === 'tutor' &&
                                msg.turnNumber &&
                                (msg.meta?.feedback || msg.meta?.misconception) && (
                                  <div className="mt-3 rounded-lg bg-slate-100/80 dark:bg-[#101927] border border-slate-200 dark:border-white/[0.08] p-3 space-y-1.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="section-eyebrow text-[#67D8CB]">
                                        WHAT I NOTICED
                                      </span>
                                      {msg.meta?.assessment && (
                                        <span className="font-mono text-[10px] uppercase px-1.5 py-0.5 rounded bg-white dark:bg-[#142132] border border-slate-200 dark:border-white/10 text-slate-600 dark:text-[#A4B1C0]">
                                          {msg.meta.assessment.replace('_', ' ')}
                                        </span>
                                      )}
                                    </div>
                                    {msg.meta?.feedback && (
                                      <p className="text-xs text-slate-700 dark:text-[#F4F5F1] leading-relaxed">
                                        {msg.meta.feedback}
                                      </p>
                                    )}
                                    {msg.meta?.misconception && (
                                      <p className="text-xs text-[#9a5512] dark:text-[#F2A65A] leading-relaxed">
                                        <span className="font-semibold">Reasoning gap: </span>
                                        {msg.meta.misconception}
                                      </p>
                                    )}
                                  </div>
                                )}
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    )}

                    {/* A. THINKING SIGNAL */}
                    <AnimatePresence>
                      {isSubmitting && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -4 }}
                          transition={{ duration: 0.16 }}
                          className="rounded-lg bg-white dark:bg-[#090E17] border border-[#67D8CB]/40 p-4 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Cpu className="h-3.5 w-3.5 text-[#67D8CB]" />
                              <span className="font-mono text-[10.5px] font-semibold uppercase tracking-wider text-[#67D8CB]">
                                THINKING SIGNAL
                              </span>
                              <div
                                aria-label="AI tutor is evaluating reasoning"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#67D8CB]/10 border border-[#67D8CB]/25"
                              >
                                {[0, 1, 2].map((dot) => (
                                  <motion.span
                                    key={dot}
                                    animate={{
                                      opacity: [0.35, 1, 0.35],
                                      y: [0, -2, 0],
                                    }}
                                    transition={{
                                      duration: 0.85,
                                      repeat: Infinity,
                                      delay: dot * 0.15,
                                      ease: 'easeInOut',
                                    }}
                                    className="h-1.5 w-1.5 rounded-full bg-[#B6F36A]"
                                  />
                                ))}
                              </div>
                            </div>
                            <span className="text-[11px] font-mono text-slate-400">
                              Evaluating reasoning...
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="h-2.5 w-5/6 rounded bg-slate-200/80 dark:bg-white/[0.08] animate-pulse" />
                            <div className="h-2.5 w-2/3 rounded bg-slate-200/80 dark:bg-white/[0.08] animate-pulse" />
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <div ref={chatEndRef} />
                  </div>

                  {/* Discovery Hint Cards (Separate from Notes & Solution) */}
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

                  {/* Opt-In Hint Request UI */}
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
                            onClick={() => void handleRequestHint()}
                            disabled={isSubmitting}
                            className="btn-primary px-3 py-1.5 rounded-lg text-xs disabled:opacity-45 disabled:cursor-not-allowed"
                          >
                            <Lightbulb className="h-3.5 w-3.5" />
                            Yes, I Need a Hint
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeclineHint()}
                            disabled={isSubmitting}
                            className="btn-secondary px-3 py-1.5 rounded-lg text-xs"
                          >
                            No, I&apos;ll Try Myself
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Learner Input Area */}
                  <div className="pt-2 border-t border-slate-200/80 dark:border-white/[0.08] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor="learner-response-input"
                        className="font-mono text-[11px] uppercase tracking-wider font-semibold text-slate-600 dark:text-[#A4B1C0]"
                      >
                        Your Reasoning
                      </label>
                      <span className="text-[11px] font-mono text-slate-400 tabular-nums">
                        {inputValue.length}/3000
                      </span>
                    </div>

                    <div className="rounded-lg bg-slate-50/90 dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.1] focus-within:border-[#B6F36A] transition-all overflow-hidden">
                      <textarea
                        ref={inputRef}
                        id="learner-response-input"
                        rows={3}
                        maxLength={3000}
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isInputLocked || isSubmitting || isInitializing}
                        placeholder={
                          isCompleted
                            ? 'Run complete. Click Start New Run to practice again.'
                            : 'Explain initial low & high, each mid index and value, boundary updates, final index, and middle elements inspected...'
                        }
                        className="w-full bg-transparent px-3.5 py-2.5 text-sm text-slate-900 dark:text-[#F4F5F1] placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus-visible:outline-none disabled:opacity-50 resize-y leading-relaxed"
                      />
                      <div className="px-3.5 py-2 border-t border-slate-200/80 dark:border-white/[0.06] bg-slate-100/60 dark:bg-[#101927] flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500 dark:text-[#A4B1C0]">
                          <kbd className="font-mono font-semibold">Enter</kbd> submit ·{' '}
                          <kbd className="font-mono font-semibold">Shift+Enter</kbd> newline
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleSendSubmission()}
                          disabled={isInputLocked || isSubmitting || isInitializing}
                          className="btn-primary px-4 py-1.5 rounded-lg text-xs"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Evaluating...</span>
                            </>
                          ) : (
                            <>
                              <span>Send Reasoning</span>
                              <Send className="h-3.5 w-3.5" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* D. UNDERSTANDING MOMENT */}
                {latestResponse &&
                  latestResponse.conversation_status === 'completed' && (
                    <>
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className="rounded-lg bg-[#B6F36A]/12 border border-[#B6F36A]/35 px-4 py-3 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <CheckCircle2 className="h-4 w-4 text-[#497810] dark:text-[#B6F36A] shrink-0" />
                          <div>
                            <div className="text-xs font-semibold text-slate-900 dark:text-[#F4F5F1]">
                              Learning Run Completed
                            </div>
                            <div className="text-[11px] font-mono text-slate-600 dark:text-[#A4B1C0] tabular-nums">
                              {turnCount} turn(s) · {hintsUsed} hint(s)
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void startFreshRun()}
                          className="btn-primary px-3 py-1.5 rounded-lg text-xs"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Start New Run
                        </button>
                      </motion.div>
                      <UnderstandingAssessmentCard response={latestResponse} />
                    </>
                  )}
              </section>

              {/* SECTION C — THE ALGORITHM LAB */}
              <section
                aria-label="Section C: The Algorithm Lab"
                className="lg:col-span-4"
              >
                <div className="lab-panel p-5 space-y-3">
                  <div className="section-eyebrow text-[#F2A65A] pb-2 border-b border-slate-200/80 dark:border-white/[0.08]">
                    SECTION C · THE ALGORITHM LAB
                  </div>
                  <BinarySearchVisualizer
                    visualizerState={visualizerState}
                    reducedMotion={reducedMotion}
                  />
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
};
