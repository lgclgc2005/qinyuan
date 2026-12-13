import { motion } from 'motion/react';
import {
  ArrowRight,
  Box,
  ChevronRight,
  Cpu,
  Layers,
  MapPin,
  Wrench,
} from 'lucide-react';
import type { EntryIntent } from '../../types/water';
import { AIAvatar } from '../AIAvatar';

export type SubPageRoute = 'whole-house' | 'brand-tech' | 'stores';

interface HomePageProps {
  onOpenAI: (intent?: EntryIntent) => void;
  onOpenProducts: () => void;
  onOpenMyService: () => void;
  onOpenSubPage: (page: SubPageRoute) => void;
}

/**
 * 1:1 还原参考图 9（AI 智慧水生活首页）：
 * 全幅 3D 透明水滴星球主视觉 + 发光探索按钮 + AI 水健康管家玻璃卡 + 全生态频道入口。
 */
export function HomePage({
  onOpenAI,
  onOpenProducts,
  onOpenMyService,
  onOpenSubPage,
}: HomePageProps) {
  return (
    <div className="flex flex-col pb-7">
      {/* 顶部全幅 3D 水滴星球英雄区 */}
      <section className="relative w-full overflow-hidden">
        <div className="relative h-[340px] w-full overflow-hidden bg-[#061D3D]">
          <motion.img
            src="/assets/extracted/home_hero_globe.jpg"
            alt="沁园 AI 智慧水生活 · 水滴星球"
            referrerPolicy="no-referrer"
            animate={{ scale: [1.02, 1.05, 1.02] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="h-full w-full object-cover object-center"
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-0 h-10"
            style={{ background: 'linear-gradient(180deg, rgba(6,27,56,0.72) 0%, transparent 100%)' }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-32"
            style={{
              background:
                'linear-gradient(0deg, #051833 14%, rgba(5,24,51,0.72) 55%, transparent 100%)',
            }}
          />
        </div>

        {/* 英雄标题与主 CTA（精确复刻图 9 排版节奏） */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42 }}
          className="relative z-10 -mt-16 px-5"
        >
          <h2 className="text-[32px] font-bold leading-tight tracking-tight text-white drop-shadow-[0_4px_18px_rgba(22,139,255,0.45)]">
            AI 智慧水生活
          </h2>
          <p className="mt-1.5 text-[18px] font-semibold text-[#5FC3FF]">
            让每一滴水，都拥有智慧
          </p>
          <p className="mt-1.5 text-[13.5px] text-[#B9D6EE]">
            从一杯水，到整个家的健康用水生态。
          </p>

          {/* 发光冰蓝玻璃主按钮（复刻图 9 效果） */}
          <button
            type="button"
            onClick={() => onOpenSubPage('whole-house')}
            className="relative mt-5 flex h-[50px] w-full items-center justify-between rounded-2xl border border-[#8CE8FF]/75 px-5 text-[16px] font-semibold text-white shadow-[0_0_26px_-4px_rgba(22,139,255,0.75),inset_0_1px_0_rgba(255,255,255,0.45)] active:scale-[0.985] transition-transform"
            style={{
              background:
                'linear-gradient(90deg, rgba(44,142,226,0.82) 0%, rgba(70,174,244,0.88) 50%, rgba(44,142,226,0.82) 100%)',
            }}
          >
            <span className="w-5" aria-hidden="true" />
            <span>探索智慧水生活</span>
            <ArrowRight className="h-5 w-5 text-[#D8F6FF]" />
          </button>
        </motion.div>
      </section>

      {/* 下方生态模块卡片区 */}
      <div className="mt-5 px-4 space-y-4">
        {/* AI 水健康管家主推卡（复刻图 9 底部玻璃卡） */}
        <button
          type="button"
          onClick={() => onOpenAI()}
          className="liquid-glass group flex w-full items-center gap-3.5 rounded-2xl p-4 text-left transition-all hover:border-[#7EE2FF]/60 active:scale-[0.985]"
        >
          <div className="min-w-0 flex-1">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-[#7EE2FF]/45 bg-[#168BFF]/22 px-2.5 py-0.5 text-[11px] font-medium text-[#9EEBFF]">
              <span>AI 水精灵</span>
            </div>
            <div className="mt-2 text-[17px] font-bold text-white group-hover:text-[#A4EAFF] transition-colors">
              AI 水健康管家
            </div>
            <p className="mt-1 text-[12.5px] leading-relaxed text-[#B9D6EE]">
              懂你的用水需求，为全家规划智慧用水方案
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-1">
            <AIAvatar mood="welcome" size="sm" variant="orb" />
            <ChevronRight className="h-5 w-5 text-[#7EE2FF]" />
          </div>
        </button>

        {/* 全屋智慧用水视觉预览卡 */}
        <button
          type="button"
          onClick={() => onOpenSubPage('whole-house')}
          className="liquid-glass group block w-full overflow-hidden rounded-2xl text-left transition-all hover:border-[#7EE2FF]/60 active:scale-[0.985]"
        >
          <div className="relative h-32 w-full overflow-hidden bg-[#04152D]">
            <img
              src="/assets/extracted/home_cutaway_3d.jpg"
              alt="全屋智慧用水 3D 系统"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover scale-[1.2] transition-transform duration-300 group-hover:scale-[1.24]"
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(0deg, rgba(6,27,56,0.92) 8%, rgba(6,27,56,0.22) 55%, transparent 100%)',
              }}
            />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between px-4 pb-3">
              <div>
                <div className="text-[11px] font-medium text-[#7EE2FF]">四重分层净水生态</div>
                <div className="text-[16px] font-bold text-white">全屋智慧用水</div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full border border-[#7EE2FF]/45 bg-[#168BFF]/30 px-3 py-1 text-[11.5px] font-medium text-white backdrop-blur-md">
                进入探索 <ChevronRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </button>

        {/* 官网四大生态频道快捷矩阵 */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenProducts}
            className="liquid-glass flex min-h-[82px] items-center gap-3 rounded-2xl p-3.5 text-left transition-all hover:border-[#7EE2FF]/55 active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7EE2FF]/35 bg-[#168BFF]/22 text-[#7EE2FF]">
              <Box className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">产品中心</div>
              <p className="mt-0.5 text-[11px] text-[#9AC9EC] truncate">厨下 / 台式 / 前置</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenSubPage('brand-tech')}
            className="liquid-glass flex min-h-[82px] items-center gap-3 rounded-2xl p-3.5 text-left transition-all hover:border-[#7EE2FF]/55 active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7EE2FF]/35 bg-[#168BFF]/22 text-[#7EE2FF]">
              <Cpu className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">品牌与科技</div>
              <p className="mt-0.5 text-[11px] text-[#9AC9EC] truncate">研发实验室与精滤</p>
            </div>
          </button>

          <button
            type="button"
            onClick={onOpenMyService}
            className="liquid-glass flex min-h-[82px] items-center gap-3 rounded-2xl p-3.5 text-left transition-all hover:border-[#7EE2FF]/55 active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7EE2FF]/35 bg-[#168BFF]/22 text-[#7EE2FF]">
              <Wrench className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">智慧服务</div>
              <p className="mt-0.5 text-[11px] text-[#9AC9EC] truncate">安装 / 换芯 / 设备</p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenSubPage('stores')}
            className="liquid-glass flex min-h-[82px] items-center gap-3 rounded-2xl p-3.5 text-left transition-all hover:border-[#7EE2FF]/55 active:scale-[0.98]"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#7EE2FF]/35 bg-[#168BFF]/22 text-[#7EE2FF]">
              <MapPin className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[14px] font-bold text-white">门店与网点</div>
              <p className="mt-0.5 text-[11px] text-[#9AC9EC] truncate">附近体验中心查询</p>
            </div>
          </button>
        </div>

        {/* 快速直达 AI 三大场景 */}
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => onOpenAI('plan')}
            className="flex-1 rounded-full border border-[#7EE2FF]/30 bg-[#0A2B56]/75 py-2.5 text-center text-[12px] font-medium text-[#D6EEFF] active:scale-95 transition-all"
          >
            规划家庭方案
          </button>
          <button
            type="button"
            onClick={() => onOpenAI('purifier')}
            className="flex-1 rounded-full border border-[#7EE2FF]/30 bg-[#0A2B56]/75 py-2.5 text-center text-[12px] font-medium text-[#D6EEFF] active:scale-95 transition-all"
          >
            挑选净水器
          </button>
          <button
            type="button"
            onClick={() => onOpenAI('whole-house')}
            className="flex-1 rounded-full border border-[#7EE2FF]/30 bg-[#0A2B56]/75 py-2.5 text-center text-[12px] font-medium text-[#D6EEFF] active:scale-95 transition-all"
          >
            <span className="inline-flex items-center gap-1">
              <Layers className="h-3 w-3 text-[#7EE2FF]" />
              全屋定制
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
