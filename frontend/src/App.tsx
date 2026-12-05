import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import { AmbientBackground } from './components/AmbientBackground';
import { useTheme } from './hooks/useTheme';
import { LandingPage } from './pages/LandingPage';

const LoginPage = lazy(() =>
  import('./pages/LoginPage').then((m) => ({ default: m.LoginPage }))
);
const WorkspacePage = lazy(() =>
  import('./pages/WorkspacePage').then((m) => ({ default: m.WorkspacePage }))
);

type AppView = 'landing' | 'login' | 'workspace';

function resolveInitialView(): AppView {
  if (typeof window === 'undefined') return 'landing';
  if (window.location.hash === '#workspace') return 'workspace';
  if (window.location.hash === '#login') return 'login';
  return 'landing';
}

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [view, setView] = useState<AppView>(resolveInitialView);
  const [learnerLabel, setLearnerLabel] = useState<string>(() => {
    if (typeof window === 'undefined') return 'Guest Learner';
    return window.sessionStorage.getItem('mindora_session_learner') || 'Guest Learner';
  });

  useEffect(() => {
    const onHashChange = () => {
      setView(resolveInitialView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = (target: AppView) => {
    setView(target);
    if (typeof window !== 'undefined') {
      window.location.hash =
        target === 'workspace'
          ? '#workspace'
          : target === 'login'
            ? '#login'
            : '';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoginSuccess = (label: string) => {
    setLearnerLabel(label);
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem('mindora_session_learner', label);
    }
    navigateTo('workspace');
  };

  const handleSignOut = () => {
    setLearnerLabel('Guest Learner');
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem('mindora_session_learner');
    }
    navigateTo('login');
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen">
        <AmbientBackground />
        <div className="relative z-10">
          <Suspense
            fallback={
              <div className="min-h-screen flex items-center justify-center font-mono text-xs text-slate-500 dark:text-[#A4B1C0]">
                Loading MINDORA Lab...
              </div>
            }
          >
            <AnimatePresence mode="wait">
      {view === 'workspace' ? (
        <motion.div
          key="workspace"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <WorkspacePage
            theme={theme}
            onToggleTheme={toggleTheme}
            onBackToLanding={() => navigateTo('landing')}
            learnerLabel={learnerLabel}
            onSignOut={handleSignOut}
          />
        </motion.div>
      ) : view === 'login' ? (
        <motion.div
          key="login"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <LoginPage
            theme={theme}
            onToggleTheme={toggleTheme}
            onBackToLanding={() => navigateTo('landing')}
            onLoginSuccess={handleLoginSuccess}
          />
        </motion.div>
      ) : (
        <motion.div
          key="landing"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
        >
          <LandingPage
            theme={theme}
            onToggleTheme={toggleTheme}
            onStartLearning={() => navigateTo('workspace')}
            onOpenLogin={() => navigateTo('login')}
          />
        </motion.div>
      )}
          </AnimatePresence>
          </Suspense>
        </div>
      </div>
    </MotionConfig>
  );
};

export default App;
