import { ArrowLeft, Loader2, Mic, Send, ShieldCheck, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface ChatInputProps {
  mode: 'free-chat' | 'final-notes';
  notesValue?: string;
  quickSuggestions?: string[];
  isSending?: boolean;
  onNotesChange?: (val: string) => void;
  onGeneratePlan?: () => void;
  onBackStep?: () => void;
  onSendFreeMessage?: (text: string) => void;
}

export function ChatInput({
  mode,
  notesValue = '',
  quickSuggestions = [],
  isSending = false,
  onNotesChange,
  onGeneratePlan,
  onBackStep,
  onSendFreeMessage,
}: ChatInputProps) {
  const [draft, setDraft] = useState('');

  const handleToggleSuggestion = (chip: string) => {
    if (!onNotesChange) return;
    if (notesValue.includes(chip)) {
      const cleaned = notesValue
        .replace(chip, '')
        .replace(/[；;、,，\s]+/g, '；')
        .replace(/^；|；$/g, '');
      onNotesChange(cleaned);
    } else {
      const next = notesValue.trim() ? `${notesValue.trim()}；${chip}` : chip;
      onNotesChange(next);
    }
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || isSending || !onSendFreeMessage) return;
    onSendFreeMessage(text);
    setDraft('');
  };

  if (mode === 'final-notes') {
    return (
      <div className="liquid-glass-strong border-t border-[#78D2FF]/22 px-4 pt-3.5 pb-safe">
        {quickSuggestions.length > 0 && (
          <div className="mb-3">
            <p className="mb-2 text-[11.5px] text-[#9AC9EC]">点击快速添加常见关注点（可多选）</p>
            <div className="flex flex-wrap gap-2">
              {quickSuggestions.map((chip) => {
                const active = notesValue.includes(chip);
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => handleToggleSuggestion(chip)}
                    className={`min-h-[34px] rounded-full px-3.5 py-1 text-[12.5px] font-medium transition-all active:scale-95 ${
                      active
                        ? 'icy-pill-glow'
                        : 'dark-pill-glass text-[#CFE8FF] hover:border-[#68D8FF]/55'
                    }`}
                  >
                    {active ? `✓ ${chip}` : `+ ${chip}`}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <textarea
          value={notesValue}
          onChange={(e) => onNotesChange?.(e.target.value)}
          rows={2}
          maxLength={240}
          placeholder="还有什么特别关注的地方？可以告诉我（选填，例如：水质偏硬有水垢、希望安装简单等）"
          className="w-full resize-none rounded-2xl border border-[#78D2FF]/30 bg-[#051833]/85 px-4 py-2.5 text-[14px] leading-relaxed text-white placeholder:text-[#7BA3C9] focus:border-[#68D8FF] focus:outline-none"
        />

        <div className="mt-3 flex items-center gap-2.5">
          {onBackStep && (
            <button
              type="button"
              onClick={onBackStep}
              className="dark-pill-glass flex h-12 shrink-0 items-center justify-center gap-1 rounded-full px-4 text-[13.5px] font-medium text-[#CFE8FF] hover:text-white transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              上一步
            </button>
          )}
          <button
            type="button"
            onClick={onGeneratePlan}
            className="icy-pill-glow flex h-12 flex-1 items-center justify-center gap-2 rounded-full text-[15px] font-bold transition-transform"
          >
            <Sparkles className="h-4 w-4" />
            生成我的家庭用水方案
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSendSubmit}
      className="bg-gradient-to-t from-[#04142A] via-[#061B38]/95 to-transparent px-4 pt-2 pb-safe"
    >
      <div className="dark-pill-glass flex items-center gap-2 rounded-full p-1.5 pl-2 focus-within:border-[#8CE7FF]/75 transition-colors">
        <span
          aria-hidden="true"
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#7EE2FF]/35 bg-[#123B6C]/70 text-[#8CE7FF]"
        >
          <Mic className="h-4 w-4" />
        </span>
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          disabled={isSending}
          placeholder="输入您的用水需求，或直接对我说…"
          className="h-9 min-w-0 flex-1 bg-transparent text-[13.5px] text-white placeholder:text-[#8CB3D6] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!draft.trim() || isSending}
          aria-label="发送消息"
          className={`flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-full transition-all ${
            draft.trim() && !isSending
              ? 'cta-glow text-white shadow-[0_0_16px_rgba(22,139,255,0.85)]'
              : 'bg-[#168BFF]/55 text-white/80'
          }`}
        >
          {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </button>
      </div>

      <div className="mt-2 flex items-center justify-center gap-1.5 text-[11px] text-[#7FA6CB]">
        <span className="h-px w-6 bg-white/15" />
        <ShieldCheck className="h-3.5 w-3.5 text-[#5CC6FF]" />
        <span>AI 智能顾问 · 专为家庭提供用水规划建议</span>
        <span className="h-px w-6 bg-white/15" />
      </div>
    </form>
  );
}
