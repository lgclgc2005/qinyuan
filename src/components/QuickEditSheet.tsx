import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { CONVERSATION_STEPS } from '../data/questions';
import type { FamilyProfileData } from '../types/water';

interface QuickEditSheetProps {
  open: boolean;
  profile: FamilyProfileData;
  onClose: () => void;
  onApplyAndRegenerate: (updated: FamilyProfileData) => void;
}

export function QuickEditSheet({
  open,
  profile,
  onClose,
  onApplyAndRegenerate,
}: QuickEditSheetProps) {
  const [draft, setDraft] = useState<FamilyProfileData>(profile);

  useEffect(() => {
    if (open) {
      setDraft(profile);
    }
  }, [open, profile]);

  const toggleMulti = (
    field: 'waterNeeds' | 'existingDevices',
    option: string,
    exclusiveOptions: string[] = [],
  ) => {
    const current = draft[field];
    const exists = current.includes(option);
    if (exists) {
      setDraft({ ...draft, [field]: current.filter((i) => i !== option) });
      return;
    }
    if (exclusiveOptions.includes(option)) {
      setDraft({ ...draft, [field]: [option] });
      return;
    }
    const cleaned = current.filter((i) => !exclusiveOptions.includes(i));
    setDraft({ ...draft, [field]: [...cleaned, option] });
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#020A18]/78 backdrop-blur-sm"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex max-h-[88dvh] w-full max-w-[430px] flex-col rounded-t-3xl border-t border-[#78D2FF]/35 bg-[#071E3E] shadow-2xl"
          >
            <div className="flex justify-center pt-3 pb-1">
              <div className="h-1 w-10 rounded-full bg-white/20" />
            </div>

            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
              <div>
                <h3 className="text-[16px] font-bold text-white">修改家庭用水需求</h3>
                <p className="text-[12px] text-[#9AC9EC]">调整任意条件后即可重新生成专属方案</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="关闭修改窗口"
                className="flex h-10 w-10 items-center justify-center rounded-full text-[#B9D6EE] hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5">
              {CONVERSATION_STEPS.map((q) => {
                if (q.type === 'single' && q.options) {
                  const currentVal = draft[q.field] as string;
                  return (
                    <div key={q.step}>
                      <p className="mb-2 text-[13px] font-semibold text-white">
                        {q.step}. {q.question}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {q.options.map((opt) => {
                          const active = currentVal === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => setDraft({ ...draft, [q.field]: opt })}
                              className={`min-h-[38px] rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                                active
                                  ? 'liquid-glass-active text-white'
                                  : 'border border-white/12 bg-[#051833]/75 text-[#B9D6EE]'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                if (q.type === 'multi' && q.options) {
                  const field = q.field as 'waterNeeds' | 'existingDevices';
                  const selected = draft[field];
                  return (
                    <div key={q.step}>
                      <p className="mb-2 text-[13px] font-semibold text-white">
                        {q.step}. {q.question}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {q.options.map((opt) => {
                          const active = selected.includes(opt);
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => toggleMulti(field, opt, q.exclusiveOptions)}
                              className={`min-h-[38px] rounded-xl px-3 py-1.5 text-[12.5px] font-medium transition-all ${
                                active
                                  ? 'liquid-glass-active text-white'
                                  : 'border border-white/12 bg-[#051833]/75 text-[#B9D6EE]'
                              }`}
                            >
                              {active ? `✓ ${opt}` : opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                return (
                  <div key={q.step}>
                    <p className="mb-2 text-[13px] font-semibold text-white">
                      {q.step}. {q.question}
                    </p>
                    <textarea
                      rows={2}
                      value={draft.additionalNeeds}
                      onChange={(e) => setDraft({ ...draft, additionalNeeds: e.target.value })}
                      placeholder="补充关注点，如家里有老人和孩子、希望安装简单等"
                      className="w-full resize-none rounded-xl border border-[#78D2FF]/25 bg-[#051833]/85 px-3.5 py-2.5 text-[13.5px] text-white placeholder:text-[#7BA3C9] focus:border-[#68D8FF] focus:outline-none"
                    />
                  </div>
                );
              })}
            </div>

            <div className="border-t border-white/10 p-4 pb-safe">
              <button
                type="button"
                onClick={() => {
                  onApplyAndRegenerate(draft);
                  onClose();
                }}
                className="cta-glow flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14.5px] font-semibold text-white transition-transform"
              >
                <Sparkles className="h-4 w-4" />
                保存修改并重新生成方案
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
