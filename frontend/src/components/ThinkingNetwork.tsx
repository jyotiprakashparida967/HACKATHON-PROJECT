import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import gsap from 'gsap';

interface NetworkNode {
  id: 'question' | 'reasoning' | 'discovery' | 'understanding';
  label: string;
  x: number;
  y: number;
  accent: string;
  description: string;
}

const NODES: NetworkNode[] = [
  {
    id: 'question',
    label: 'Question',
    x: 84,
    y: 54,
    accent: '#67D8CB',
    description:
      'Socratic inquiry probes your mental model instead of handing over the final answer.',
  },
  {
    id: 'reasoning',
    label: 'Reasoning',
    x: 336,
    y: 54,
    accent: '#F2A65A',
    description:
      'Every step—bounds, mid formula, and comparison—is evaluated for exact logic gaps.',
  },
  {
    id: 'discovery',
    label: 'Discovery',
    x: 84,
    y: 226,
    accent: '#B6F36A',
    description:
      'Progressive hints help you uncover why half the search space disappears each turn.',
  },
  {
    id: 'understanding',
    label: 'Understanding',
    x: 336,
    y: 226,
    accent: '#67D8CB',
    description:
      'Verified comprehension earned through evidence, with one tailored next step.',
  },
];

const CENTER = { x: 210, y: 140 };

export const ThinkingNetwork: React.FC = () => {
  const [activeNodeId, setActiveNodeId] = useState<NetworkNode['id'] | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (shouldReduceMotion || !svgRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.network-edge',
        { strokeDashoffset: 36 },
        {
          strokeDashoffset: 0,
          duration: 2.8,
          repeat: -1,
          ease: 'none',
        }
      );

      gsap.to('.network-orbit-ring', {
        rotation: 360,
        transformOrigin: '210px 140px',
        duration: 42,
        repeat: -1,
        ease: 'none',
      });
    }, svgRef);

    return () => ctx.revert();
  }, [shouldReduceMotion]);

  const activeNode = NODES.find((n) => n.id === activeNodeId) ?? null;

  return (
    <div className="lab-panel p-4 sm:p-5 relative overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="section-eyebrow text-[#67D8CB]">
          Interactive Thinking Network
        </span>
        <span className="text-[11px] font-mono text-slate-500 dark:text-[#A4B1C0]">
          Hover nodes to inspect
        </span>
      </div>

      <div className="relative">
        <svg
          ref={svgRef}
          viewBox="0 0 420 280"
          className="w-full h-auto select-none"
          role="img"
          aria-label="Interactive thinking network connecting Your Mind to Question, Reasoning, Discovery, and Understanding"
        >
          {/* Subtle laboratory coordinate circle */}
          <circle
            cx={CENTER.x}
            cy={CENTER.y}
            r="96"
            fill="none"
            stroke="currentColor"
            className="network-orbit-ring text-slate-300/60 dark:text-white/[0.08]"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx={CENTER.x}
            cy={CENTER.y}
            r="48"
            fill="none"
            stroke="currentColor"
            className="text-slate-300/40 dark:text-white/[0.06]"
            strokeWidth="1"
          />

          {/* Connections from center to each cognitive node */}
          {NODES.map((node) => {
            const isHighlighted = activeNodeId === node.id;
            return (
              <g key={`edge-${node.id}`}>
                <line
                  x1={CENTER.x}
                  y1={CENTER.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={isHighlighted ? node.accent : 'rgba(164, 177, 192, 0.25)'}
                  strokeWidth={isHighlighted ? 2 : 1.2}
                />
                <line
                  className="network-edge"
                  x1={CENTER.x}
                  y1={CENTER.y}
                  x2={node.x}
                  y2={node.y}
                  stroke={node.accent}
                  strokeOpacity={isHighlighted ? 0.95 : 0.45}
                  strokeWidth={isHighlighted ? 2 : 1.2}
                  strokeDasharray="6 12"
                />
              </g>
            );
          })}

          {/* Central Node: YOUR MIND */}
          <g>
            <circle
              cx={CENTER.x}
              cy={CENTER.y}
              r="34"
              className="fill-[#101927] stroke-[#B6F36A]"
              strokeWidth="1.6"
            />
            <circle
              cx={CENTER.x}
              cy={CENTER.y}
              r="40"
              fill="none"
              stroke="#B6F36A"
              strokeOpacity="0.22"
              strokeWidth="1"
            />
            <text
              x={CENTER.x}
              y={CENTER.y - 3}
              textAnchor="middle"
              className="fill-[#F4F5F1] font-mono text-[10px] font-bold tracking-wider"
            >
              YOUR
            </text>
            <text
              x={CENTER.x}
              y={CENTER.y + 11}
              textAnchor="middle"
              className="fill-[#B6F36A] font-mono text-[10px] font-bold tracking-wider"
            >
              MIND
            </text>
          </g>

          {/* Outer Cognitive Nodes */}
          {NODES.map((node) => {
            const active = activeNodeId === node.id;
            return (
              <g
                key={node.id}
                tabIndex={0}
                role="button"
                aria-label={`${node.label}: ${node.description}`}
                onMouseEnter={() => setActiveNodeId(node.id)}
                onMouseLeave={() => setActiveNodeId(null)}
                onFocus={() => setActiveNodeId(node.id)}
                onBlur={() => setActiveNodeId(null)}
                className="cursor-pointer focus:outline-none"
              >
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r={active ? 29 : 25}
                  animate={
                    shouldReduceMotion
                      ? undefined
                      : { r: active ? 29 : [24.5, 26, 24.5] }
                  }
                  transition={{
                    duration: active ? 0.18 : 4,
                    repeat: active ? 0 : Infinity,
                    ease: 'easeInOut',
                  }}
                  fill="#101927"
                  stroke={node.accent}
                  strokeWidth={active ? 2 : 1.3}
                />
                <text
                  x={node.x}
                  y={node.y + 3.5}
                  textAnchor="middle"
                  className="fill-[#F4F5F1] font-display text-[10.5px] font-semibold"
                >
                  {node.label}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Explanatory Hover / Focus Callout */}
        <div className="min-h-[54px] mt-1 rounded-lg bg-slate-100/90 dark:bg-[#090E17] border border-slate-200 dark:border-white/[0.08] px-3.5 py-2.5 flex items-center">
          <AnimatePresence mode="wait">
            {activeNode ? (
              <motion.div
                key={activeNode.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.15 }}
                className="text-xs leading-relaxed"
              >
                <span
                  className="font-mono font-semibold uppercase tracking-wider mr-2"
                  style={{ color: activeNode.accent }}
                >
                  [{activeNode.label}]
                </span>
                <span className="text-slate-700 dark:text-[#F4F5F1]">
                  {activeNode.description}
                </span>
              </motion.div>
            ) : (
              <motion.p
                key="idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-xs text-slate-500 dark:text-[#A4B1C0]"
              >
                Hover or focus any node (<span className="font-mono text-[#67D8CB]">Question</span>,{' '}
                <span className="font-mono text-[#F2A65A]">Reasoning</span>,{' '}
                <span className="font-mono text-[#B6F36A]">Discovery</span>,{' '}
                <span className="font-mono text-[#67D8CB]">Understanding</span>) to see how the lab builds intuition.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
