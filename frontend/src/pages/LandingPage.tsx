import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  Compass,
  Layers,
  Menu,
  Moon,
  ShieldCheck,
  Sun,
  Target,
  X,
  Zap,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ThemeMode } from '../hooks/useTheme';
import { HeroTutorPreview } from '../components/HeroTutorPreview';
import { InteractivePreviewSection } from '../components/InteractivePreviewSection';
import { MindoraLogo } from '../components/MindoraLogo';
import { ThinkingNetwork } from '../components/ThinkingNetwork';

interface LandingPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onStartLearning: () => void;
  onOpenLogin: () => void;
}

const COMPLEXITY_DATA = [
  { n: '8', linear: 8, binary: 3 },
  { n: '32', linear: 32, binary: 5 },
  { n: '128', linear: 128, binary: 7 },
  { n: '512', linear: 512, binary: 9 },
  { n: '2048', linear: 2048, binary: 11 },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  theme,
  onToggleTheme,
  onStartLearning,
  onOpenLogin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div id="home" className="min-h-screen flex flex-col">
      {/* Editorial Top Bar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 dark:border-white/[0.08] bg-[#F6F7F4]/85 dark:bg-[#090E17]/85 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#home" className="rounded-md">
            <MindoraLogo size="md" />
          </a>

          <nav className="hidden md:flex items-center gap-1.5 text-[13px] font-medium text-slate-600 dark:text-[#A4B1C0]">
            <a
              href="#home"
              className="px-3 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-[#F4F5F1] hover:bg-slate-200/50 dark:hover:bg-white/[0.05] transition-colors"
            >
              Home
            </a>
            <a
              href="#how-it-works"
              className="px-3 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-[#F4F5F1] hover:bg-slate-200/50 dark:hover:bg-white/[0.05] transition-colors"
            >
              How It Works
            </a>
            <a
              href="#learning-experience"
              className="px-3 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-[#F4F5F1] hover:bg-slate-200/50 dark:hover:bg-white/[0.05] transition-colors"
            >
              Explore Lab
            </a>
            <a
              href="#about"
              className="px-3 py-1.5 rounded-lg hover:text-slate-900 dark:hover:text-[#F4F5F1] hover:bg-slate-200/50 dark:hover:bg-white/[0.05] transition-colors"
            >
              Why Logic
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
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
            <button
              type="button"
              onClick={onOpenLogin}
              className="hidden sm:inline-flex btn-secondary px-3.5 py-2 rounded-lg text-[13px]"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={onStartLearning}
              className="group hidden sm:inline-flex btn-primary px-4 py-2 rounded-lg text-[13px]"
            >
              ENTER LAB
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              className="md:hidden btn-secondary p-2 rounded-lg"
            >
              {mobileMenuOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.18 }}
              className="md:hidden overflow-hidden border-t border-slate-200 dark:border-white/[0.08] bg-white/95 dark:bg-[#101927]/95 backdrop-blur-xl"
            >
              <div className="px-4 py-4 space-y-2">
                <a
                  href="#home"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-[#F4F5F1]"
                >
                  Home
                </a>
                <a
                  href="#how-it-works"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-[#F4F5F1]"
                >
                  How It Works
                </a>
                <a
                  href="#learning-experience"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-[#F4F5F1]"
                >
                  Explore Lab
                </a>
                <a
                  href="#about"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-[#F4F5F1]"
                >
                  Why Logic
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenLogin();
                  }}
                  className="w-full btn-secondary px-4 py-2.5 rounded-lg text-sm mt-2"
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onStartLearning();
                  }}
                  className="w-full btn-primary px-4 py-2.5 rounded-lg text-sm"
                >
                  ENTER THE LEARNING LAB
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* Hero Section */}
        <section className="relative pt-12 pb-16 lg:pt-20 lg:pb-24 border-b border-slate-200/80 dark:border-white/[0.08] bg-radial-lab">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-start">
              {/* Editorial Left Column */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 space-y-6 lg:pt-4"
              >
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded border border-[#67D8CB]/35 bg-[#67D8CB]/10 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#126b61] dark:text-[#67D8CB]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#B6F36A]" />
                  THE FUTURE OF ACTIVE LEARNING
                </div>

                <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-[-0.03em] text-slate-900 dark:text-[#F4F5F1] leading-[1.06]">
                  Intelligence isn't memorising answers.{' '}
                  <span className="text-[#497810] dark:text-[#B6F36A]">
                    It's understanding why.
                  </span>
                </h1>

                <p className="text-base sm:text-[17px] text-slate-600 dark:text-[#A4B1C0] leading-[1.65] max-w-xl">
                  Meet an AI learning companion that understands your reasoning, discovers your misconceptions and guides you towards independent thinking.
                </p>

                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <button
                    type="button"
                    onClick={onStartLearning}
                    className="group btn-primary px-6 py-3 rounded-lg text-xs sm:text-sm tracking-wide"
                  >
                    ENTER THE LEARNING LAB
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </button>
                  <a
                    href="#learning-experience"
                    className="btn-secondary px-5 py-3 rounded-lg text-xs sm:text-sm tracking-wide"
                  >
                    EXPLORE THE EXPERIENCE
                  </a>
                </div>

                {/* Editorial Lab Telemetry Metrics */}
                <div className="pt-6 grid grid-cols-3 gap-5 border-t border-slate-200/80 dark:border-white/[0.08] max-w-lg">
                  <div>
                    <div className="font-mono text-xs font-bold text-[#497810] dark:text-[#B6F36A]">
                      INFINITE LOOP
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1">
                      Unlimited reasoning attempts
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-xs font-bold text-[#126b61] dark:text-[#67D8CB]">
                      OPT-IN HINTS
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1">
                      Progressive & adaptive clues
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-xs font-bold text-[#9a5512] dark:text-[#F2A65A]">
                      O(log n)
                    </div>
                    <div className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-1">
                      Live algorithm lab
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Hero Visual Column: Interactive Thinking Network + Live Lab Preview */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
                className="lg:col-span-6 space-y-4"
              >
                <ThinkingNetwork />
                <HeroTutorPreview />
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 01: Why Traditional Learning Falls Short */}
        <section className="py-20 border-b border-slate-200/80 dark:border-white/[0.08]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="section-eyebrow text-[#F2A65A] mb-2.5">
                01 / THE PROBLEM
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.025em]">
                Instant answers create the illusion of mastery.
              </h2>
              <p className="text-slate-600 dark:text-[#A4B1C0] mt-3 leading-relaxed">
                Generic AI chatbots return final solutions immediately—bypassing the reasoning effort that turns syntax into durable algorithmic intuition.
              </p>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  icon: Zap,
                  code: 'ERR_PASSIVE',
                  title: 'Copy-Paste Dependency',
                  desc: 'When an assistant outputs the final index on Turn 1, learners skip tracing boundary conditions and miss edge cases.',
                },
                {
                  icon: Layers,
                  code: 'ERR_BOUNDARY',
                  title: 'Hidden Misconceptions',
                  desc: 'Off-by-one errors like updating low = mid instead of mid + 1 go undiagnosed when only the final number is checked.',
                },
                {
                  icon: Target,
                  code: 'ERR_EVIDENCE',
                  title: 'Unverified Understanding',
                  desc: 'Guessing "index 5" looks identical to deeply understanding binary halving—until the next unfamiliar array appears.',
                },
              ].map((card, idx) => (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.28, delay: idx * 0.05 }}
                  className="lab-panel-hover p-6"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="h-9 w-9 rounded-lg bg-[#F2A65A]/10 border border-[#F2A65A]/30 flex items-center justify-center text-[#F2A65A]">
                      <card.icon className="h-4 w-4" />
                    </div>
                    <span className="font-mono text-[10px] text-slate-400 dark:text-[#A4B1C0]">
                      {card.code}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-[#F4F5F1]">
                    {card.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#A4B1C0] mt-2 leading-relaxed">
                    {card.desc}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 02: Meet The Cognitive Learning Lab */}
        <section className="py-20 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/60 dark:bg-[#101927]/75">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="section-eyebrow text-[#67D8CB]">
                  02 / COGNITIVE ARCHITECTURE
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.025em]">
                  Designed to diagnose thinking, not dispense shortcuts.
                </h2>
                <p className="text-slate-600 dark:text-[#A4B1C0] leading-relaxed">
                  Powered by Google Gemini with deterministic backend state enforcement, MINDORA evaluates your explanation against the verified Binary Search Concept Card.
                </p>
              </div>
              <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4">
                {[
                  {
                    icon: Brain,
                    title: 'What I Noticed Insights',
                    desc: 'Identifies exact missing checkpoints—whether initial bounds, mid formula, or low/high updates.',
                  },
                  {
                    icon: Compass,
                    title: 'Opt-In Hint Control',
                    desc: 'No forced spoilers or attempt limits—choose "Yes, I Need a Hint" or "No, I\'ll Try Myself" after any feedback.',
                  },
                  {
                    icon: ShieldCheck,
                    title: 'Prompt-Injection Defense',
                    desc: 'Untrusted learner input is isolated and validated so guardrails and hidden traces stay protected.',
                  },
                  {
                    icon: CheckCircle2,
                    title: 'Evidence-Based Labels',
                    desc: 'Earns Demonstrated Understanding, Developing, or Getting Started—with zero fake mastery percentages.',
                  },
                ].map((item, idx) => (
                  <motion.div
                    key={item.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-50px' }}
                    transition={{ duration: 0.28, delay: idx * 0.05 }}
                    className="lab-panel-hover p-5"
                  >
                    <div className="h-8 w-8 rounded-lg bg-[#67D8CB]/10 border border-[#67D8CB]/30 flex items-center justify-center text-[#126b61] dark:text-[#67D8CB] mb-3">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1]">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-[#A4B1C0] mt-1.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 03: Three-Step Cognitive Loop */}
        <section
          id="how-it-works"
          className="py-20 border-b border-slate-200/80 dark:border-white/[0.08]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-12">
              <p className="section-eyebrow text-[#497810] dark:text-[#B6F36A] mb-2.5">
                03 / EXPERIMENTAL PROTOCOL
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.025em]">
                How every practice run works
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {[
                {
                  step: 'PHASE 01',
                  title: 'Formulate Your Hypothesis',
                  body: 'Examine the sorted array and explain initial bounds, each middle element inspected, and how low or high shifts.',
                },
                {
                  step: 'PHASE 02',
                  title: 'Guided Discovery Hints',
                  body: 'Continue at your own pace with unlimited attempts and progressive hints tailored to your latest mistake.',
                },
                {
                  step: 'PHASE 03',
                  title: 'Understanding Moment',
                  body: 'Unlock the complete trace, inspect what you understood, and get one tailored next-step recommendation.',
                },
              ].map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-50px' }}
                  transition={{ duration: 0.28, delay: idx * 0.06 }}
                  className="lab-panel-hover p-6"
                >
                  <span className="inline-flex px-2 py-0.5 rounded font-mono text-[10.5px] font-semibold bg-[#B6F36A]/15 text-[#497810] dark:text-[#B6F36A] border border-[#B6F36A]/30">
                    {item.step}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-[#F4F5F1] mt-3.5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-[#A4B1C0] mt-2 leading-relaxed">
                    {item.body}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 04: Interactive Lab Preview */}
        <section
          id="learning-experience"
          className="py-20 border-b border-slate-200/80 dark:border-white/[0.08] bg-slate-100/60 dark:bg-[#101927]/75"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl mb-10">
              <p className="section-eyebrow text-[#67D8CB] mb-2.5">
                04 / INTERACTIVE LAB PREVIEW
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.025em]">
                Inspect Socratic diagnosis in action
              </h2>
            </div>
            <InteractivePreviewSection onStartLearning={onStartLearning} />
          </div>
        </section>

        {/* Section 05: Why Understanding Matters */}
        <section
          id="about"
          className="py-20 border-b border-slate-200/80 dark:border-white/[0.08]"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-5 space-y-4">
                <p className="section-eyebrow text-[#497810] dark:text-[#B6F36A]">
                  05 / WHY LOGARITHMIC THINKING MATTERS
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.025em]">
                  Halving the search space scales from O(n) to O(log n).
                </h2>
                <p className="text-sm sm:text-base text-slate-600 dark:text-[#A4B1C0] leading-relaxed">
                  Knowing why Binary Search eliminates half the remaining elements on every comparison turns 2,048 worst-case checks into just 11.
                </p>
                <ul className="space-y-2.5 pt-2 text-sm text-slate-700 dark:text-[#F4F5F1]">
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#B6F36A] shrink-0" />
                    <span>Requires ascending sorted input with 0-based indexing</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#67D8CB] shrink-0" />
                    <span>Runs in O(log n) time and O(1) iterative auxiliary space</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CheckCircle2 className="h-4 w-4 text-[#F2A65A] shrink-0" />
                    <span>Terminates cleanly when target matches or low &gt; high</span>
                  </li>
                </ul>
              </div>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.35 }}
                className="lg:col-span-7 lab-panel p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-[#F4F5F1]">
                      Worst-Case Comparisons by Array Size
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-[#A4B1C0] mt-0.5">
                      Linear Scan O(n) vs Binary Search O(log n)
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold px-2.5 py-1 rounded bg-[#B6F36A]/15 text-[#497810] dark:text-[#B6F36A] border border-[#B6F36A]/30">
                    O(log n) Efficiency
                  </span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={COMPLEXITY_DATA}
                      margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="linearFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#A4B1C0" stopOpacity={0.22} />
                          <stop offset="95%" stopColor="#A4B1C0" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="binaryFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#B6F36A" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#67D8CB" stopOpacity={0.05} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(164,177,192,0.14)" />
                      <XAxis
                        dataKey="n"
                        tick={{ fontSize: 12, fill: '#A4B1C0' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fontSize: 12, fill: '#A4B1C0' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#101927',
                          borderColor: 'rgba(103, 216, 203, 0.25)',
                          borderRadius: '8px',
                          fontSize: '12px',
                          color: '#F4F5F1',
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="linear"
                        name="Linear O(n)"
                        stroke="#A4B1C0"
                        strokeWidth={2}
                        fill="url(#linearFill)"
                      />
                      <Area
                        type="monotone"
                        dataKey="binary"
                        name="Binary Search O(log n)"
                        stroke="#B6F36A"
                        strokeWidth={2.5}
                        fill="url(#binaryFill)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Section 06: Final CTA */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-50px' }}
              transition={{ duration: 0.35 }}
              className="lab-panel p-8 sm:p-12 border-[#B6F36A]/25"
            >
              <p className="section-eyebrow text-[#497810] dark:text-[#B6F36A] mb-3">
                READY FOR DISCOVERY
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 dark:text-[#F4F5F1] tracking-[-0.025em]">
                Step inside the Cognitive Learning Lab.
              </h2>
              <p className="text-slate-600 dark:text-[#A4B1C0] mt-3.5 max-w-xl mx-auto leading-relaxed">
                Trace Binary Search across a live sorted array, uncover hidden logic gaps, and earn verified understanding.
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  onClick={onStartLearning}
                  className="group btn-primary px-7 py-3.5 rounded-lg text-sm"
                >
                  ENTER THE LEARNING LAB
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </motion.div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 dark:border-white/[0.08] py-8 bg-white/60 dark:bg-[#090E17]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <MindoraLogo size="sm" showTagline />
          <p className="text-xs font-mono text-slate-500 dark:text-[#A4B1C0] text-center sm:text-right">
            MINDORA · THE COGNITIVE LEARNING LAB · Powered by Google Gemini
          </p>
        </div>
      </footer>
    </div>
  );
};
