import { motion } from 'motion/react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';

interface MultiSelectOptionsProps {
  options: string[];
  selectedValues: string[];
  exclusiveOptions?: string[];
  helperText?: string;
  confirmLabel?: string;
  canGoBack?: boolean;
  onChange: (nextValues: string[]) => void;
  onConfirm: (values: string[]) => void;
  onBack?: () => void;
}

export function MultiSelectOptions({
  options,
  selectedValues,
  exclusiveOptions = [],
  helperText,
  confirmLabel = '确认并继续',
  canGoBack = true,
  onChange,
  onConfirm,
  onBack,
}: MultiSelectOptionsProps) {
  const toggleOption = (opt: string) => {
    const isExclusive = exclusiveOptions.includes(opt);
    const alreadySelected = selectedValues.includes(opt);

    if (alreadySelected) {
      onChange(selectedValues.filter((item) => item !== opt));
      return;
    }

    if (isExclusive) {
      onChange([opt]);
      return;
    }

    const cleaned = selectedValues.filter((item) => !exclusiveOptions.includes(item));
    onChange([...cleaned, opt]);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="px-2 pt-1"
    >
      <div className="grid grid-cols-2 gap-2.5">
        {options.map((opt) => {
          const isSelected = selectedValues.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggleOption(opt)}
              className={`flex min-h-[48px] items-center justify-between gap-2 rounded-full px-4 py-2.5 text-left text-[13.5px] font-semibold leading-snug transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#68D8FF] ${
                isSelected
                  ? 'icy-pill-glow'
                  : 'dark-pill-glass text-white/95 hover:border-[#8CE7FF]/55'
              }`}
            >
              <span className="flex-1 truncate">{opt}</span>
              <span
                className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isSelected
                    ? 'border-[#0A5AD0]/60 bg-[#0A5AD0]/15 text-[#0A5AD0]'
                    : 'border-[#7EE2FF]/40 text-transparent'
                }`}
              >
                <Check className="h-3 w-3" strokeWidth={2.8} />
              </span>
            </button>
          );
        })}
      </div>

      {helperText && (
        <p className="mt-2.5 text-center text-[12px] text-[#8AB4DA]">{helperText}</p>
      )}

      <div className="mt-3 flex items-center gap-2.5">
        {canGoBack && onBack && (
          <button
            type="button"
            onClick={onBack}
            className="dark-pill-glass flex h-11 shrink-0 items-center justify-center gap-1 rounded-full px-4 text-[13px] font-medium text-[#CFE8FF] hover:text-white transition-colors"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            上一步
          </button>
        )}

        <button
          type="button"
          disabled={selectedValues.length === 0}
          onClick={() => onConfirm(selectedValues)}
          className={`flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full text-[14px] font-bold transition-all ${
            selectedValues.length > 0
              ? 'icy-pill-glow'
              : 'cursor-not-allowed border border-white/12 bg-white/6 text-white/40'
          }`}
        >
          <span>
            {selectedValues.length > 0
              ? `${confirmLabel}（已选 ${selectedValues.length} 项）`
              : '请至少选择 1 项'}
          </span>
          {selectedValues.length > 0 && <ArrowRight className="h-4 w-4" />}
        </button>
      </div>
    </motion.div>
  );
}
