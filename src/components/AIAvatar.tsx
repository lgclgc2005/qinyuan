import { motion } from 'motion/react';
import type { AvatarMood } from '../types/water';

interface AIAvatarProps {
  mood?: AvatarMood;
  size?: 'xs' | 'sm' | 'md' | 'hero';
  variant?: 'orb' | 'chat' | 'light' | 'service';
  showPedestal?: boolean;
  className?: string;
}

const SIZE_MAP = {
  xs: 36,
  sm: 64,
  md: 124,
  hero: 152,
};

/**
 * 沁园 AI 水精灵（使用高精 3D 透明水晶球形水精灵渲染图 + 动态状态光效）
 * 根据 welcome / thinking / answering / complete 状态叠加悬浮、旋转思考光环与波动光晕。
 */
export function AIAvatar({
  mood = 'welcome',
  size = 'md',
  variant = 'orb',
  className = '',
}: AIAvatarProps) {
  const px = SIZE_MAP[size];
  const isMini = size === 'xs';
  const isThinking = mood === 'thinking';
  const isAnswering = mood === 'answering';
  const isComplete = mood === 'complete';

  const imgSrc =
    variant === 'light'
      ? '/assets/extracted/ai_spirit_light.jpg'
      : variant === 'service'
        ? '/assets/extracted/ai_spirit_service.jpg'
        : variant === 'chat'
          ? '/assets/extracted/ai_spirit_chat.jpg'
          : '/assets/extracted/ai_spirit_orb.jpg';

  const isLightBg = variant === 'light';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: px, height: px }}
      aria-label="沁园 AI 水精灵"
    >
      {/* 完成态 / 思考态外围呼吸光晕 */}
      {!isMini && !isLightBg && (
        <motion.div
          className="pointer-events-none absolute -inset-2 rounded-full"
          animate={
            isComplete
              ? { scale: [1, 1.14, 1], opacity: [0.55, 0.9, 0.55] }
              : isThinking
                ? { scale: [0.94, 1.1, 0.94], opacity: [0.45, 0.85, 0.45] }
                : { scale: [1, 1.05, 1], opacity: [0.35, 0.58, 0.35] }
          }
          transition={{ duration: isThinking ? 1.6 : 3.2, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            background:
              'radial-gradient(circle, rgba(104,216,255,0.45) 0%, rgba(22,139,255,0.16) 52%, rgba(6,27,56,0) 74%)',
            filter: 'blur(8px)',
          }}
        />
      )}

      {/* 思考态高速旋转科技光环 */}
      {isThinking && !isMini && (
        <div
          className="pointer-events-none absolute inset-0 rounded-full border-2 border-dashed border-[#68D8FF]/70 animate-orbit-fast"
        />
      )}

      {/* 完成态明亮蓝色扩散光环 */}
      {isComplete && !isMini && (
        <div className="pointer-events-none absolute inset-1 rounded-full border border-[#7EE2FF]/65 animate-ripple" />
      )}

      {/* 主 3D 水精灵漂浮渲染 */}
      <motion.div
        className={`relative z-10 overflow-hidden ${isMini ? 'rounded-full border border-[#7EE2FF]/50 shadow-[0_0_12px_rgba(22,139,255,0.55)]' : 'rounded-full'}`}
        animate={
          isMini
            ? undefined
            : isThinking
              ? { y: [0, -5, 0], scale: [1, 1.04, 1] }
              : isAnswering
                ? { y: [0, -4, 0], scale: [1, 1.05, 0.99, 1] }
                : { y: [0, -6, 0] }
        }
        transition={{
          duration: isThinking ? 1.5 : isAnswering ? 1.3 : 3.8,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        style={{
          width: px,
          height: px,
          ...(isMini || isLightBg
            ? {}
            : {
                WebkitMaskImage:
                  'radial-gradient(circle at 50% 50%, black 56%, transparent 94%)',
                maskImage:
                  'radial-gradient(circle at 50% 50%, black 56%, transparent 94%)',
              }),
        }}
      >
        <img
          src={imgSrc}
          alt="沁园 AI 水精灵"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover scale-110"
        />
      </motion.div>
    </div>
  );
}
