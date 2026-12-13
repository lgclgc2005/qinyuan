import { motion } from 'motion/react';
import {
  AlertCircle,
  Check,
  ClipboardCheck,
  RefreshCw,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import type { EntryIntent, FamilyProfileData, WaterSolutionResult } from '../types/water';
import { AIAvatar } from './AIAvatar';
import { FamilyProfile } from './FamilyProfile';
import { ProductRecommendation } from './ProductRecommendation';
import { SmartHomeVisualization } from './SmartHomeVisualization';

interface WaterSolutionProps {
  profile: FamilyProfileData;
  solution: WaterSolutionResult;
  onEditRequirements: () => void;
  onRegenerate: () => void;
  onResetAll: () => void;
  onBookConsultant: (prefillNote?: string) => void;
  onOpenAI?: (intent?: EntryIntent) => void;
}

export function WaterSolution({
  profile,
  solution,
  onEditRequirements,
  onRegenerate,
  onResetAll,
  onBookConsultant,
  onOpenAI,
}: WaterSolutionProps) {
  const isDemoMode = solution.source === 'rule-engine';

  return (
    <div className="flex flex-col gap-5 px-4 pt-3 pb-8">
      {/* 顶部方案完成视觉中心（复刻参考图 3） */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
        className="flex flex-col items-center text-center"
      >
        <div className="self-start inline-flex items-center gap-1.5 rounded-full border border-[#4FE8B8]/40 bg-[#0A304A]/80 px-3 py-1 text-[11.5px] font-medium text-[#A4F8DF]">
          <Check className="h-3.5 w-3.5 text-[#4FE8B8]" />
          <span>{isDemoMode ? 'AI 方案已生成 · 演示方案' : 'AI 方案已生成 · 专属规划'}</span>
        </div>

        <div className="mt-2">
          <AIAvatar mood="complete" size="md" showPedestal />
        </div>

        <h2
          className="mt-2 text-[25px] font-bold tracking-tight text-white drop-shadow-[0_2px_14px_rgba(104,216,255,0.28)]"
          style={{ textWrap: 'balance' }}
        >
          专属于你的家庭用水方案
        </h2>

        <p className="mt-1 text-[13.5px] text-[#9AC9EC]">你的家庭智慧用水方案已生成</p>

        {isDemoMode && solution.fallbackReason && (
          <div className="mt-3 flex w-full items-start gap-2 rounded-xl border border-[#68D8FF]/28 bg-[#0B2D55]/65 px-3.5 py-2 text-left text-[11.5px] leading-relaxed text-[#B9D6EE]">
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#68D8FF]" />
            <span>{solution.fallbackReason}</span>
          </div>
        )}
      </motion.div>

      {/* 家庭信息摘要 */}
      <FamilyProfile profile={profile} onEdit={onEditRequirements} />

      {/* AI 分析结果 & 推荐配置（复刻参考图 3 垂直发光时间线 01 / 02 / 03） */}
      <section className="space-y-3" aria-label="AI 分析结果与推荐配置">
        <h3 className="px-0.5 text-[15.5px] font-bold text-white">AI 分析结果 & 推荐配置</h3>

        <div className="liquid-glass rounded-2xl p-3.5 flex items-start gap-3">
          <img
            src="/assets/extracted/ai_spirit_orb.jpg"
            alt="AI 水精灵"
            referrerPolicy="no-referrer"
            className="h-10 w-10 shrink-0 rounded-full object-cover border border-[#8CE7FF]/45 shadow-[0_0_16px_rgba(104,216,255,0.45)]"
          />
          <div className="min-w-0 flex-1 space-y-1.5">
            <p className="text-[13px] leading-relaxed text-[#E6F4FF]">
              <span className="font-semibold text-[#7EE2FF]">AI 分析：</span>
              {solution.demandAnalysis}
            </p>
            {solution.scenarioInsights.length > 0 && (
              <p className="text-[12px] leading-relaxed text-[#9AC9EC]">
                {solution.scenarioInsights[0]}
              </p>
            )}
          </div>
        </div>

        {/* 垂直发光节点时间线 */}
        <div className="relative pl-6 pt-1 space-y-4">
          <span
            aria-hidden="true"
            className="absolute left-[9px] top-3 bottom-3 w-[1.5px] bg-gradient-to-b from-[#7EE2FF] via-[#168BFF]/70 to-[#7EE2FF]/20"
          />
          {solution.recommendedConfigs.map((row, idx) => (
            <div key={`${row.scene}-${row.deviceType}`} className="relative flex items-start gap-3">
              {/* 发光圆点 */}
              <span
                aria-hidden="true"
                className="absolute -left-6 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-[#C8F3FF] bg-[#36B5FF] shadow-[0_0_12px_rgba(104,216,255,0.95)]"
              />
              {/* 序号圈 01 / 02 / 03 */}
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#7EE2FF]/45 bg-[#0C315E]/85 font-mono-num text-[11px] font-bold text-[#8CE7FF]">
                0{idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[14.5px] font-bold text-white">{row.deviceType}</span>
                  <span className="text-[11px] font-medium text-[#68D8FF]">{row.priority}</span>
                </div>
                <p className="mt-0.5 text-[12px] leading-relaxed text-[#9AC9EC]">
                  {row.scene} · {row.note}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 产品推荐 */}
      <ProductRecommendation
        recommendations={solution.recommendedProducts}
        onBookProduct={(productName) => onBookConsultant(`想进一步了解：${productName}`)}
        onOpenAI={onOpenAI}
      />

      {/* 全屋 3D 可视化 */}
      <SmartHomeVisualization roomPlans={solution.roomPlans} hideHeader />

      {/* 滤芯维护与勘测确认清单 */}
      <section className="space-y-2.5" aria-label="维护与勘测确认建议">
        <h3 className="px-0.5 text-[15px] font-bold text-white">滤芯维护与上门确认清单</h3>

        <div className="liquid-glass rounded-2xl p-4 space-y-3.5">
          <div>
            <h4 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#9EEBFF]">
              <Wrench className="h-4 w-4 text-[#68D8FF]" />
              设备管理与滤芯维护建议
            </h4>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-[#CFE8FF]">
              {solution.maintenanceAdvice.map((tip) => (
                <li key={tip} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#68D8FF]">
                    ·
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-white/10 pt-3">
            <h4 className="flex items-center gap-1.5 text-[13px] font-semibold text-[#9EEBFF]">
              <ClipboardCheck className="h-4 w-4 text-[#68D8FF]" />
              落地前需进一步确认的信息
            </h4>
            <ul className="mt-2 space-y-1.5 text-[12.5px] leading-relaxed text-[#CFE8FF]">
              {solution.confirmationItems.map((item) => (
                <li key={item} className="flex gap-2">
                  <span aria-hidden="true" className="text-[#68D8FF]">
                    ·
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 重新规划与清空操作区 */}
      <div className="grid grid-cols-2 gap-2.5 pt-1">
        <button
          type="button"
          onClick={onRegenerate}
          className="dark-pill-glass flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-white hover:border-[#68D8FF]/60 active:scale-[0.98] transition-all"
        >
          <RefreshCw className="h-3.5 w-3.5 text-[#68D8FF]" />
          重新生成方案
        </button>

        <button
          type="button"
          onClick={onResetAll}
          className="dark-pill-glass flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-[#B9D6EE] hover:text-white active:scale-[0.98] transition-all"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          清空重新开始
        </button>
      </div>

      {/* 合规声明 */}
      <p className="rounded-xl border border-white/8 bg-[#04142B]/80 p-3 text-left text-[11px] leading-relaxed text-[#7BA3C9]">
        {solution.disclaimer}
      </p>
    </div>
  );
}
