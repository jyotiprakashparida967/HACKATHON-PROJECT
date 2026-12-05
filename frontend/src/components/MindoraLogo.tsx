import React from 'react';

interface MindoraLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
}

export const MindoraLogo: React.FC<MindoraLogoProps> = ({
  size = 'md',
  showTagline = false,
}) => {
  const dimensions =
    size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';

  return (
    <div className="inline-flex items-center gap-2.5 select-none group">
      <svg
        viewBox="0 0 36 36"
        className={`${dimensions} shrink-0 transition-transform duration-200 group-hover:scale-[1.03]`}
        fill="none"
        aria-hidden="true"
      >
        <rect
          x="1.5"
          y="1.5"
          width="33"
          height="33"
          rx="7"
          className="fill-[#101927] dark:fill-[#101927] stroke-[#67D8CB]/40"
          strokeWidth="1.2"
        />
        <path
          d="M9 24.5V12L18 19L27 12V24.5"
          stroke="#B6F36A"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="18" cy="10.5" r="2" fill="#67D8CB" />
        <circle cx="18" cy="24.5" r="1.8" fill="#F2A65A" />
      </svg>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-[-0.03em] text-slate-900 dark:text-[#F4F5F1] ${
            size === 'sm' ? 'text-[15px]' : size === 'lg' ? 'text-xl' : 'text-[17px]'
          }`}
        >
          MINDORA
        </span>
        {showTagline && (
          <span className="font-mono text-[9.5px] font-medium tracking-[0.11em] uppercase text-slate-500 dark:text-[#A4B1C0] mt-1">
            Your Mind. Your Logic. Your Discovery.
          </span>
        )}
      </div>
    </div>
  );
};
