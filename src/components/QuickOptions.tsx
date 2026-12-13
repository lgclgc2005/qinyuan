import { motion } from 'motion/react';
import { ArrowLeft, Check, SkipForward } from 'lucide-react';

interface QuickOptionsProps {
  options: string[];
  selectedValue: string;
  helperText?: string;
  canGoBack?: boolean;
  skippable?: boolean;
  onSelect: (value: string) => void;
  onBack?: () => void;
  onSkip?: () => void;
}

export function QuickOptions({
  options,
  selectedValue,
  helperText,
  canGoBack = false,
  skippable = false,
  onSelect,
  onBack,
  onSkip,
}: QuickOptionsProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="px-2 pt-1"
    >
      <div className="flex flex-col gap-2.5">
        {options.map((option) => {
          const isSelected = selectedValue === option;
          return (
            <button
              key={option}
              type="button"
              onClick={() => onSelect(option)}
              className={`relative flex min-h-[48px] w-full items-center justify-center rounded-full px-10 py-3 text-center text-[15px] font-semibold transition-all duration-150 active:scale-[0.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68D8FF] ${
                isSelected
                  ? 'icy-pill-glow'
                  : 'dark-pill-glass text-white/95 hover:border-[#8CE7FF]/60 hover:bg-[#1A4B84]/65'
              }`}
            >
              <span>{option}</span>
              {isSelected && (
                <span className="absolute right-4 flex h-5 w-5 items-center justify-center text-[#0A5AD0]">
                  <Check className="h-4.5 w-4.5" strokeWidth={2.8} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {helperText && (
        <p className="mt-2.5 text-center text-[12px] text-[#8AB4DA]">{helperText}</p>
      )}

      {(canGoBack || skippable) && (
        <div className="mt-2.5 flex items-center justify-between gap-2 px-1">
          {canGoBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium text-[#9AC9EC] hover:bg-white/8 hover:text-white transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              上一步
            </button>
          ) : (
            <span />
          )}

          {skippable && onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-white/16 bg-white/5 px-3.5 text-[12.5px] font-medium text-[#CFE8FF] hover:border-[#68D8FF]/50 hover:text-white transition-colors"
            >
              <span>跳过预算问题</span>
              <SkipForward className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
