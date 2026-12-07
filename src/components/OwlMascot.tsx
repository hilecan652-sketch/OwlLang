import { useState } from 'react';
import { motion } from 'motion/react';

export const OWL_IMAGE_PATH = '/assets/aistudio/1796674233532_6bb93a9b.jpg';

interface OwlMascotProps {
  message?: string;
  title?: string;
  size?: 'sm' | 'md' | 'lg';
  mood?: 'guide' | 'celebrate' | 'encourage';
}

export function OwlMascot({
  message,
  title = 'Bilge Baykuş',
  size = 'md',
  mood = 'guide',
}: OwlMascotProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dimensionClass =
    size === 'sm'
      ? 'w-14 h-14'
      : size === 'lg'
        ? 'w-32 h-32 sm:w-36 sm:h-36'
        : 'w-20 h-20 sm:w-24 sm:h-24';

  const bounceY = mood === 'celebrate' ? -4 : 0;

  return (
    <div className="flex items-start gap-4">
      <motion.div
        initial={{ scale: 0.96, opacity: 0 }}
        animate={{ scale: 1, opacity: 1, y: bounceY }}
        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className={`${dimensionClass} shrink-0 rounded-2xl bg-white border border-[#E6E0F4] overflow-hidden flex items-center justify-center shadow-xs`}
      >
        {!imgFailed ? (
          <img
            src={OWL_IMAGE_PATH}
            alt="BilgeBaykuş mor baykuş maskotu"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain scale-[1.45] select-none"
          />
        ) : (
          <svg
            viewBox="0 0 100 100"
            className="w-4/5 h-4/5"
            aria-label="Mor baykuş maskot simgesi"
          >
            <ellipse cx="50" cy="54" rx="28" ry="32" fill="#9E77C4" />
            <circle cx="39" cy="42" r="10" fill="#B897D8" />
            <circle cx="61" cy="42" r="10" fill="#B897D8" />
            <circle cx="39" cy="42" r="4" fill="#181326" />
            <circle cx="61" cy="42" r="4" fill="#181326" />
            <polygon points="50,48 45,56 55,56" fill="#F29F38" />
            <path d="M18 82 Q50 74 82 82" stroke="#7A4F2A" strokeWidth="5" fill="none" />
          </svg>
        )}
      </motion.div>

      {message && (
        <div className="flex-1 rounded-2xl bg-[#F4F0FA] border border-[#E4DCF5] px-4 py-3 text-[#1E1730]">
          <p className="text-xs font-semibold text-[#5E35B1] mb-1">{title}</p>
          <p className="text-sm sm:text-[15px] leading-relaxed text-[#2B2340]">
            {message}
          </p>
        </div>
      )}
    </div>
  );
}
