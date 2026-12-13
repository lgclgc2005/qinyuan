import { motion } from 'motion/react';
import { ChevronRight, Droplets, Home, Layers } from 'lucide-react';
import type { EntryIntent } from '../types/water';
import { AIAvatar } from './AIAvatar';

interface WelcomePanelProps {
  hasSavedDraft: boolean;
  hasSavedSolution: boolean;
  draftSummaryText?: string;
  onStartIntent: (intent: EntryIntent) => void;
  onResumeDraft: () => void;
}

const ENTRY_CARDS: Array<{
  intent: EntryIntent;
  title: string;
  subtitle: string;
  icon: 'plan' | 'purifier' | 'whole';
}> = [
  {
    intent: 'plan',
    title: '规划家庭净水方案',
    subtitle: '根据家庭人数、户型和用水需求，生成个性化净水建议。',
    icon: 'plan',
  },
  {
    intent: 'purifier',
    title: '寻找适合我的净水器',
    subtitle: '根据实际使用场景，智能匹配适合的净水设备。',
    icon: 'purifier',
  },
  {
    intent: 'whole-house',
    title: '设计全屋智慧用水',
    subtitle: '从厨房到浴室，规划整个家庭的用水系统。',
    icon: 'whole',
  },
];

export function WelcomePanel({
  hasSavedDraft,
  hasSavedSolution,
  draftSummaryText,
  onStartIntent,
  onResumeDraft,
}: WelcomePanelProps) {
  return (
    <div className="flex flex-col pb-5">
      {/* 1:1 还原参考图 5 的全幅 3D 液态水精灵 + 发光水波纹主视觉 */}
      <div className="relative w-full overflow-hidden">
        <div className="relative h-[196px] w-full overflow-hidden">
          <motion.img
            src="/assets/extracted/ai_spirit_hero.jpg"
            alt="沁园 AI 水精灵"
            referrerPolicy="no-referrer"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full object-cover object-center scale-[1.03]"
          />
          {/* 上下边缘无缝渐变融于深海科技蓝 */}
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-8"
            style={{ background: 'linear-gradient(180deg, #061D3D 0%, transparent 100%)' }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
            style={{ background: 'linear-gradient(0deg, #061B38 6%, transparent 100%)' }}
          />
        </div>

        {/* 标题区域精准叠接水波底座 */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="-mt-3 px-4 text-center relative z-10"
        >
          <h2 className="text-[22px] font-bold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(22,139,255,0.45)]">
            你好，我是沁园 AI 水健康管家
          </h2>

          <div className="mt-1.5 flex items-center justify-center gap-2.5 text-[15px] font-medium text-[#7EE2FF]">
            <span className="h-px w-6 bg-gradient-to-r from-transparent to-[#68D8FF]/70" />
            <span>懂你的水，更懂你的家</span>
            <span className="h-px w-6 bg-gradient-to-l from-transparent to-[#68D8FF]/70" />
          </div>

          <p className="mt-1.5 text-[13px] text-[#B9D6EE]">
            让我为你的家庭，规划更智慧的用水生活。
          </p>
        </motion.div>
      </div>

      {/* 主体玻璃卡片区域 */}
      <div className="mt-4 flex flex-col gap-3 px-4">
        {/* AI 欢迎消息玻璃气泡 */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, delay: 0.08 }}
          className="liquid-glass rounded-2xl px-3.5 py-3.5"
        >
          <div className="flex items-center gap-3">
            <AIAvatar mood="welcome" size="xs" variant="chat" />
            <p className="min-w-0 flex-1 text-[13.5px] leading-relaxed text-white/95">
              每个家庭的用水需求都不一样。告诉我一些简单信息，我就能为你规划专属智慧用水方案。
            </p>
          </div>
        </motion.div>

        {/* 上次会话恢复提示 */}
        {hasSavedDraft && (
          <button
            type="button"
            onClick={onResumeDraft}
            className="flex w-full items-center justify-between gap-3 rounded-2xl border border-[#7EE2FF]/45 bg-[#168BFF]/22 px-4 py-3 text-left transition-all active:scale-[0.985]"
          >
            <div className="min-w-0">
              <p className="text-[13px] font-semibold text-[#A7EAFF]">
                {hasSavedSolution ? '查看上次已生成的家庭用水方案' : '继续上次未完成的用水规划'}
              </p>
              {draftSummaryText && (
                <p className="mt-0.5 truncate text-[11.5px] text-[#CFE8FF]">{draftSummaryText}</p>
              )}
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-[#7EE2FF]" />
          </button>
        )}

        {/* 三个全幅液态玻璃快捷入口卡（还原图 5 发光蓝线图标风格） */}
        {ENTRY_CARDS.map((card, index) => (
          <motion.button
            key={card.intent}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.12 + index * 0.05 }}
            onClick={() => onStartIntent(card.intent)}
            className="group liquid-glass flex w-full min-h-[70px] items-center gap-3.5 rounded-2xl px-4 py-3 text-left transition-all hover:border-[#7EE2FF]/60 hover:bg-[#168BFF]/18 active:scale-[0.985]"
          >
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#7EE2FF]/40 bg-[#0C356A]/70 text-[#7CE7FF] shadow-[0_0_16px_rgba(22,139,255,0.45),inset_0_1px_0_rgba(255,255,255,0.3)]">
              {card.icon === 'plan' && <Home className="h-5 w-5" />}
              {card.icon === 'purifier' && <Droplets className="h-5 w-5" />}
              {card.icon === 'whole' && <Layers className="h-5 w-5" />}
            </div>

            <div className="min-w-0 flex-1">
              <div className="text-[15.5px] font-bold text-white group-hover:text-[#A7EAFF] transition-colors">
                {card.title}
              </div>
              <p className="mt-0.5 text-[12px] leading-snug text-[#B9D6EE]">{card.subtitle}</p>
            </div>

            <ChevronRight className="h-5 w-5 shrink-0 text-[#8FD8FF] transition-transform group-hover:translate-x-0.5" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
