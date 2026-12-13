import { motion } from 'motion/react';
import { PencilLine } from 'lucide-react';
import type { ChatMessageItem, ConversationStep } from '../types/water';
import { AIAvatar } from './AIAvatar';

interface ChatMessageProps {
  message: ChatMessageItem;
  isLatestAI?: boolean;
  onEditStep?: (step: ConversationStep) => void;
}

export function ChatMessage({
  message,
  isLatestAI = false,
  onEditStep,
}: ChatMessageProps) {
  const isAI = message.role === 'ai';

  if (isAI) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="flex items-start gap-2.5 pr-3"
      >
        <div className="shrink-0 pt-0.5">
          <AIAvatar mood={isLatestAI ? 'answering' : 'welcome'} size="xs" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="liquid-glass rounded-2xl rounded-tl-md px-4 py-3 text-[14.5px] leading-relaxed text-white whitespace-pre-line">
            {message.content}
          </div>
          <p className="mt-1 pl-1 text-[11px] text-[#7BA3C9]">
            {message.isFreeChat
              ? 'AI 顾问回复 · 仅供参考，不替代实地水质检测'
              : '刚刚 · AI 顾问'}
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className="flex flex-col items-end pl-10"
    >
      <div
        className="rounded-2xl rounded-tr-md px-4 py-2.5 text-[14.5px] font-medium leading-relaxed text-white shadow-lg"
        style={{
          background: 'linear-gradient(135deg, #27A6FF 0%, #168BFF 65%, #0F6CE0 100%)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.34), 0 8px 20px -8px rgba(22,139,255,0.65)',
        }}
      >
        {message.content}
      </div>

      {message.editableStep && onEditStep && (
        <button
          type="button"
          onClick={() => onEditStep(message.editableStep!)}
          className="mt-1 inline-flex items-center gap-1 px-1.5 py-1 text-[11.5px] text-[#8CC8F5] hover:text-[#68D8FF] transition-colors"
        >
          <PencilLine className="h-3 w-3" />
          修改此项
        </button>
      )}
    </motion.div>
  );
}
