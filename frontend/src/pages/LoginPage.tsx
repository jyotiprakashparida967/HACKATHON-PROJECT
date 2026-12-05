import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Lock,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User,
} from 'lucide-react';
import { MindoraLogo } from '../components/MindoraLogo';
import type { ThemeMode } from '../hooks/useTheme';

interface LoginPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onBackToLanding: () => void;
  onLoginSuccess: (learnerLabel: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  theme,
  onToggleTheme,
  onBackToLanding,
  onLoginSuccess,
}) => {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const trimmedEmail = email.trim();
    const trimmedName = displayName.trim();

    if (!trimmedEmail) {
      setErrorMsg('Please enter an email or use Guest Access below.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address format.');
      return;
    }

    if (passcode.trim().length < 4) {
      setErrorMsg('Please enter a workspace passcode (at least 4 characters).');
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      const label = trimmedName || trimmedEmail.split('@')[0] || 'Learner';
      setIsSubmitting(false);
      onLoginSuccess(label);
    }, 220);
  };

  const handleGuestLogin = () => {
    setErrorMsg(null);
    const label = displayName.trim() || 'Guest Learner';
    onLoginSuccess(label);
  };

  return (
    <div className="min-h-screen flex flex-col bg-radial-lab text-slate-900 dark:text-[#F4F5F1]">
      {/* Top Bar */}
      <header className="h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/[0.08] bg-[#F6F7F4]/85 dark:bg-[#090E17]/85 backdrop-blur-xl flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToLanding}
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-slate-600 dark:text-[#A4B1C0] hover:text-slate-900 dark:hover:text-[#F4F5F1] transition-colors rounded-lg px-2 py-1"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </button>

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
      </header>

      {/* Centered Auth Card */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md space-y-6"
        >
          <div className="text-center space-y-3">
            <div className="inline-flex justify-center">
              <MindoraLogo size="lg" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-[-0.02em] text-slate-900 dark:text-[#F4F5F1]">
                Enter the Learning Lab
              </h1>
              <p className="text-sm text-slate-600 dark:text-[#A4B1C0] mt-1">
                Your Mind. Your Logic. Your Discovery.
              </p>
            </div>
          </div>

          <div className="lab-panel relative overflow-hidden p-6 sm:p-7 space-y-5">
            <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-[#B6F36A] via-[#67D8CB] to-[#F2A65A]" />

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <div>
                <label
                  htmlFor="login-name"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#F4F5F1] mb-1.5"
                >
                  Display Name <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-name"
                    type="text"
                    maxLength={40}
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Alex"
                    className="w-full rounded-lg bg-slate-50/90 dark:bg-[#090E17] border border-slate-200/90 dark:border-white/[0.1] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-[#F4F5F1] placeholder:text-slate-400 focus:outline-none focus:border-[#B6F36A] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-email"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#F4F5F1] mb-1.5"
                >
                  Learner Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-email"
                    type="email"
                    maxLength={120}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="learner@example.com"
                    className="w-full rounded-lg bg-slate-50/90 dark:bg-[#090E17] border border-slate-200/90 dark:border-white/[0.1] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-[#F4F5F1] placeholder:text-slate-400 focus:outline-none focus:border-[#B6F36A] transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="login-passcode"
                  className="block text-xs font-semibold text-slate-700 dark:text-[#F4F5F1] mb-1.5"
                >
                  Passcode
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="login-passcode"
                    type="password"
                    maxLength={64}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter at least 4 characters"
                    className="w-full rounded-lg bg-slate-50/90 dark:bg-[#090E17] border border-slate-200/90 dark:border-white/[0.1] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 dark:text-[#F4F5F1] placeholder:text-slate-400 focus:outline-none focus:border-[#B6F36A] transition-all"
                  />
                </div>
              </div>

              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg bg-[#F2A65A]/15 border border-[#F2A65A]/40 px-3.5 py-2.5 text-xs text-[#9a5512] dark:text-[#F2A65A]"
                >
                  {errorMsg}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="group btn-primary w-full px-4 py-2.5 rounded-lg text-sm"
              >
                <span>{isSubmitting ? 'Entering Lab...' : 'Sign In to Lab'}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </button>
            </form>

            <div className="relative flex items-center py-1">
              <div className="flex-grow border-t border-slate-200/80 dark:border-white/[0.08]" />
              <span className="shrink mx-3 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="flex-grow border-t border-slate-200/80 dark:border-white/[0.08]" />
            </div>

            <button
              type="button"
              onClick={handleGuestLogin}
              className="btn-secondary w-full px-4 py-2.5 rounded-lg text-xs sm:text-sm"
            >
              <Sparkles className="h-4 w-4 text-[#67D8CB]" />
              Continue as Guest Learner
            </button>

            <div className="rounded-lg bg-slate-100/80 dark:bg-[#101927] border border-slate-200/80 dark:border-white/[0.08] px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] text-slate-500 dark:text-[#A4B1C0] leading-relaxed">
              <ShieldCheck className="h-4 w-4 text-[#B6F36A] shrink-0 mt-0.5" />
              <span>
                Session-only access: no real personal data, credentials, or chat history are stored permanently.
              </span>
            </div>
          </div>
        </motion.div>
      </main>
    </div>
  );
};
