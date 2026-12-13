import { motion } from 'motion/react';
import { Check, Loader2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AIAvatar } from './AIAvatar';

const ANALYSIS_STEPS = [
  '正在整理家庭用水需求……',
  '正在分析家庭用水场景……',
  '正在匹配净水设备类型……',
  '正在规划家庭净水配置……',
];

interface AnalysisAnimationProps {
  familySummaryHint: string;
}

export function AnalysisAnimation({ familySummaryHint }: AnalysisAnimationProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timers = [
      window.setTimeout(() => setActiveIndex(1), 550),
      window.setTimeout(() => setActiveIndex(2), 1150),
      window.setTimeout(() => setActiveIndex(3), 1750),
    ];
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const progressPct = Math.min(95, (activeIndex + 1) * 23);

  return (
    <div className="flex min-h-[calc(100dvh-110px)] flex-col items-center justify-center px-5 py-8">
      <AIAvatar mood="thinking" size="md" showPedestal />

      <motion.h2
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        className="mt-4 text-[19px] font-bold text-white"
      >
        正在为您生成家庭智慧用水方案
      </motion.h2>

      <p className="mt-1.5 text-center text-[13px] text-[#9AC9EC]">
        {familySummaryHint}
      </p>

      {/* 动态进度条 */}
      <div className="mt-6 w-full max-w-[310px]">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <motion.div
            className="h-full rounded-full"
            style={{
              background: 'linear-gradient(90deg, #168BFF 0%, #68D8FF 100%)',
            }}
            initial={{ width: '12%' }}
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          />
        </div>
      </div>

      {/* 四步任务执行清单 */}
      <div className="mt-6 w-full liquid-glass rounded-2xl p-4 space-y-3.5">
        {ANALYSIS_STEPS.map((label, idx) => {
          const isDone = idx < activeIndex;
          const isActive = idx === activeIndex;
          return (
            <motion.div
              key={label}
              initial={{ opacity: 0.45, x: -4 }}
              animate={{ opacity: idx <= activeIndex ? 1 : 0.42, x: 0 }}
              transition={{ duration: 0.3 }}
              className="flex items-center gap-3"
            >
              <div
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  isDone
                    ? 'border-[#68D8FF] bg-[#168BFF]/35 text-[#8CE7FF]'
                    : isActive
                      ? 'border-[#68D8FF]/80 bg-[#168BFF]/20 text-[#68D8FF]'
                      : 'border-white/15 bg-white/5 text-white/30'
                }`}
              >
                {isDone ? (
                  <Check className="h-3.5 w-3.5" />
                ) : isActive ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <span className="font-mono-num text-[11px]">{idx + 1}</span>
                )}
              </div>
              <span
                className={`text-[14px] ${
                  isActive
                    ? 'font-semibold text-white'
                    : isDone
                      ? 'text-[#B9D6EE]'
                      : 'text-[#7BA3C9]'
                }`}
              >
                {label}
              </span>
            </motion.div>
          );
        })}
      </div>

      <p className="mt-5 max-w-[300px] text-center text-[11.5px] leading-relaxed text-[#7BA3C9]">
        基于家庭结构与场景规则进行配置分析，不替代专业上门水质实验室检测。
      </p>
    </div>
  );
}
