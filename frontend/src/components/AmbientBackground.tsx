import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const LAB_PARTICLES = [
  { id: 1, x: '9%', y: '20%', size: 2, duration: 16, delay: 0 },
  { id: 2, x: '22%', y: '74%', size: 2.5, duration: 20, delay: 1.4 },
  { id: 3, x: '37%', y: '26%', size: 2, duration: 17, delay: 0.9 },
  { id: 4, x: '54%', y: '66%', size: 2, duration: 22, delay: 2.2 },
  { id: 5, x: '71%', y: '20%', size: 2.5, duration: 15, delay: 0.5 },
  { id: 6, x: '84%', y: '48%', size: 2, duration: 19, delay: 1.8 },
  { id: 7, x: '91%', y: '79%', size: 2, duration: 21, delay: 0.7 },
  { id: 8, x: '16%', y: '48%', size: 2, duration: 23, delay: 2.7 },
];

export const AmbientBackground: React.FC = () => {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 overflow-hidden z-0"
    >
      {/* Subtle animated architectural grid */}
      <div
        className={`absolute inset-0 bg-lab-grid opacity-70 dark:opacity-100 ${
          shouldReduceMotion ? '' : 'animate-lab-grid'
        }`}
      />

      {/* Layered atmospheric radial lighting (mint + subtle lime) */}
      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [1, 1.04, 1], opacity: [0.75, 1, 0.75] }
        }
        transition={
          shouldReduceMotion
            ? undefined
            : { duration: 16, repeat: Infinity, ease: 'easeInOut' }
        }
        className="absolute -top-44 left-1/2 -translate-x-1/2 w-[960px] h-[520px] rounded-full opacity-45 dark:opacity-100 blur-[130px]"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(103, 216, 203, 0.13) 0%, rgba(182, 243, 106, 0.06) 45%, transparent 72%)',
        }}
      />

      <motion.div
        animate={
          shouldReduceMotion
            ? undefined
            : { scale: [1, 1.05, 1], opacity: [0.7, 0.95, 0.7] }
        }
        transition={
          shouldReduceMotion
            ? undefined
            : { duration: 20, repeat: Infinity, ease: 'easeInOut', delay: 3 }
        }
        className="hidden dark:block absolute -bottom-48 -right-36 w-[640px] h-[460px] rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(circle at center, rgba(242, 166, 90, 0.06) 0%, rgba(103, 216, 203, 0.06) 50%, transparent 75%)',
        }}
      />

      {/* Subtle floating light particles */}
      {LAB_PARTICLES.map((p) => (
        <motion.span
          key={p.id}
          style={{
            left: p.x,
            top: p.y,
            width: p.size,
            height: p.size,
          }}
          animate={
            shouldReduceMotion
              ? { opacity: 0.2 }
              : {
                  y: [0, -14, 0],
                  opacity: [0.14, 0.42, 0.14],
                }
          }
          transition={
            shouldReduceMotion
              ? undefined
              : {
                  duration: p.duration,
                  repeat: Infinity,
                  delay: p.delay,
                  ease: 'easeInOut',
                }
          }
          className="hidden dark:block absolute rounded-full bg-[#67D8CB]/75 shadow-[0_0_8px_rgba(103,216,203,0.45)]"
        />
      ))}

      {/* Fine grain texture overlay */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.025] dark:opacity-[0.035] mix-blend-overlay"
        xmlns="http://www.w3.org/2000/svg"
      >
        <filter id="mindoraLabGrain">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.8"
            numOctaves="3"
            stitchTiles="stitch"
          />
        </filter>
        <rect width="100%" height="100%" filter="url(#mindoraLabGrain)" />
      </svg>
    </div>
  );
};
