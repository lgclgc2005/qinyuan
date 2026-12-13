import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronLeft, Headphones, Info, Wrench } from 'lucide-react';
import type { EntryIntent, ProductItem } from '../types/water';

interface ProductDetailSheetProps {
  product: ProductItem | null;
  matchReason?: string;
  matchTag?: string;
  onClose: () => void;
  onBookProduct: (note: string) => void;
  onOpenAI?: (intent?: EntryIntent) => void;
}

/**
 * 1:1 复刻深海科技旗舰产品详情页（对应参考图 8）
 * 严格保留诚实数据标注：所有参数与过滤示意均为演示资料，不伪造实测认证或去除率。
 */
export function ProductDetailSheet({
  product,
  matchReason,
  matchTag,
  onClose,
  onBookProduct,
  onOpenAI,
}: ProductDetailSheetProps) {
  return (
    <AnimatePresence>
      {product && (
        <div className="fixed inset-0 z-50 flex justify-center bg-[#030F21]/92 backdrop-blur-sm">
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="ocean-canvas relative flex h-dvh w-full max-w-[430px] flex-col text-white shadow-2xl"
          >
            {/* 顶部暗色玻璃栏 */}
            <header className="sticky top-0 z-30 flex h-13 shrink-0 items-center justify-between border-b border-[#78D2FF]/20 bg-[#061C3B]/90 px-3 backdrop-blur-xl">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="返回产品列表"
                  className="flex h-10 w-10 items-center justify-center rounded-full text-white hover:bg-white/10 active:scale-95 transition-all"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <div className="flex flex-col leading-none">
                  <span className="text-[13.5px] font-bold tracking-wider text-white">沁园</span>
                  <span className="font-display text-[8px] font-semibold tracking-[0.14em] text-[#9AC9EC]">
                    QINYUAN
                  </span>
                </div>
              </div>

              <h3 className="text-[15px] font-semibold tracking-wide text-white">产品详情</h3>

              <button
                type="button"
                onClick={() => {
                  const name = product.name;
                  onClose();
                  onBookProduct(`咨询产品信息：${name}`);
                }}
                className="rounded-full border border-[#7EE2FF]/35 bg-[#0D3262]/70 px-3 py-1.5 text-[11.5px] font-medium text-[#A4EAFF]"
              >
                预约咨询
              </button>
            </header>

            {/* 可滚动主体 */}
            <div className="flex-1 overflow-y-auto pb-6">
              {/* 顶部旗舰实物大图 + 水花光效（复刻参考图 8 Hero） */}
              <section className="relative overflow-hidden bg-[#04152E] min-h-[250px] flex items-center">
                <img
                  src="/assets/extracted/product_flagship_dark.jpg"
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="absolute right-0 top-0 h-full w-[76%] object-cover object-center select-none"
                />
                {/* 左侧柔和深海遮罩确保文字高对比清晰 */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(90deg, #051833 0%, #051833 32%, rgba(5,24,51,0.78) 54%, rgba(5,24,51,0.12) 82%, transparent 100%)',
                  }}
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
                  style={{
                    background: 'linear-gradient(0deg, #061A36 0%, transparent 100%)',
                  }}
                />

                <div className="relative z-10 w-full px-4 py-7">
                  <h2 className="text-[24px] font-bold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
                    让每一杯水，都安心
                  </h2>
                  <p className="mt-1.5 max-w-[230px] text-[14px] font-semibold leading-snug text-[#D6F0FF]">
                    {product.name}
                  </p>
                  <p className="mt-2 max-w-[215px] text-[11.5px] leading-relaxed text-[#9AC9EC]">
                    {product.tagline}
                  </p>
                  <p className="mt-2 inline-flex rounded-full border border-[#7EE2FF]/35 bg-[#0A2B55]/80 px-2.5 py-0.5 text-[11px] font-mono-num text-[#8CE7FF]">
                    {product.demoCode} · {product.priceRange}
                  </p>
                </div>
              </section>

              <div className="space-y-3 px-4 pt-2">
                {/* 若由 AI 方案进入，展示家庭匹配理由 */}
                {matchReason && (
                  <div className="rounded-2xl border border-[#7EE2FF]/40 bg-[#0B3060]/75 p-3.5">
                    <p className="text-[12px] font-semibold text-[#8CE7FF]">
                      AI 方案匹配说明{matchTag ? ` · ${matchTag}` : ''}
                    </p>
                    <p className="mt-1 text-[13px] leading-relaxed text-white/95">{matchReason}</p>
                  </div>
                )}

                {/* 3 大核心技术玻璃卡（配参考图 8 提取的 3 张真实 3D 技术图） */}
                <div className="liquid-glass flex items-center justify-between gap-3 overflow-hidden rounded-2xl p-3.5">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[14.5px] font-bold text-white">多级深度精滤结构示意</h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                      前置预处理与精细膜过滤协同设计（具体过滤参数以官方型号说明书为准）
                    </p>
                  </div>
                  <img
                    src="/assets/extracted/tech_layers_exploded.jpg"
                    alt="多级精滤结构示意"
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 shrink-0 rounded-xl object-cover border border-[#78D2FF]/20"
                  />
                </div>

                <div className="liquid-glass flex items-center justify-between gap-3 overflow-hidden rounded-2xl p-3.5">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[14.5px] font-bold text-white">AI 智能状态与换芯提醒</h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                      支持滤芯状态追踪与维护周期提示，减少遗忘换芯困扰
                    </p>
                  </div>
                  <img
                    src="/assets/extracted/tech_ai_chip.jpg"
                    alt="AI 智能状态感知芯片示意"
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 shrink-0 rounded-xl object-cover border border-[#78D2FF]/20"
                  />
                </div>

                <div className="liquid-glass flex items-center justify-between gap-3 overflow-hidden rounded-2xl p-3.5">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-[14.5px] font-bold text-white">澎湃即滤畅饮体验</h4>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                      适配 {product.suitableFamily}，覆盖 {product.suitableScenes.join(' / ')}
                    </p>
                  </div>
                  <img
                    src="/assets/extracted/tech_flow_glass.jpg"
                    alt="大通量出水示意"
                    referrerPolicy="no-referrer"
                    className="h-16 w-24 shrink-0 rounded-xl object-cover border border-[#78D2FF]/20"
                  />
                </div>

                {/* 下半部分两栏布局：左列过滤时间线，右列参考参数 + AI 水精灵问答卡（复刻参考图 8） */}
                <div className="grid grid-cols-[1.02fr_0.98fr] gap-2.5 pt-1">
                  {/* 左栏：分层净化时间线 */}
                  <div className="liquid-glass rounded-2xl p-3.5 flex flex-col">
                    <h4 className="text-[13.5px] font-bold text-white">多级净化示意</h4>
                    <div className="relative mt-3 flex-1 space-y-3 pl-5">
                      <span
                        aria-hidden="true"
                        className="absolute left-[9px] top-2 bottom-2 w-px bg-gradient-to-b from-[#7EE2FF] via-[#168BFF]/60 to-[#7EE2FF]/20"
                      />
                      {product.filtrationStages.map((stage, idx) => (
                        <div key={stage} className="relative">
                          <span className="absolute -left-5 top-0.5 flex h-4.5 w-4.5 items-center justify-center rounded-full border border-[#8CE7FF] bg-[#092850] font-mono-num text-[9px] font-bold text-[#8CE7FF]">
                            0{idx + 1}
                          </span>
                          <p className="text-[11.5px] leading-snug text-[#D8EEFF]">{stage}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* 右栏：参数表 + AI 水精灵评估卡 */}
                  <div className="flex flex-col gap-2.5">
                    <div className="liquid-glass rounded-2xl p-3">
                      <div className="text-[11px] font-semibold text-[#7EE2FF] mb-1.5">
                        参考参数（演示）
                      </div>
                      <dl className="divide-y divide-white/10">
                        {product.keySpecs.map((spec) => (
                          <div
                            key={spec.label}
                            className="flex items-start justify-between gap-1.5 py-1.5 text-[11px]"
                          >
                            <dt className="text-[#8AB4DA] shrink-0">{spec.label}</dt>
                            <dd className="text-right font-medium text-white leading-tight">
                              {spec.value}
                            </dd>
                          </div>
                        ))}
                      </dl>
                    </div>

                    <div className="liquid-glass rounded-2xl p-3 flex flex-col items-center text-center">
                      <div className="flex items-center gap-2 w-full">
                        <img
                          src="/assets/extracted/ai_spirit_orb.jpg"
                          alt="AI 水精灵"
                          referrerPolicy="no-referrer"
                          className="h-10 w-10 shrink-0 rounded-full object-cover border border-[#8CE7FF]/45"
                        />
                        <div className="text-left min-w-0">
                          <div className="text-[11.5px] font-bold text-white">AI 水精灵</div>
                          <p className="text-[10px] leading-tight text-[#B9D6EE]">
                            这款配置适合你家吗？
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenAI?.('purifier');
                        }}
                        className="icy-pill-glow mt-2.5 inline-flex h-7 w-full items-center justify-center gap-1 rounded-full text-[11px] font-bold"
                      >
                        <span>咨询 AI 顾问</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* 维护与安装说明 + 诚实免责声明 */}
                <div className="liquid-glass rounded-2xl p-3.5 space-y-2 text-[12px] leading-relaxed text-[#CFE8FF]">
                  <p>
                    <span className="inline-flex items-center gap-1 font-semibold text-white">
                      <Wrench className="h-3.5 w-3.5 text-[#68D8FF]" />
                      滤芯维护：
                    </span>{' '}
                    {product.filterMaintenance}
                  </p>
                  <p>
                    <span className="inline-flex items-center gap-1 font-semibold text-white">
                      <Info className="h-3.5 w-3.5 text-[#68D8FF]" />
                      安装确认：
                    </span>{' '}
                    {product.installNotes}
                  </p>
                  <p className="pt-1 border-t border-white/10 text-[11px] text-[#7FA6CB]">
                    声明：以上为演示产品资料，不含未经核实的水质去除率或实验室检测结论，实际规格请以沁园官方发布为准。
                  </p>
                </div>
              </div>
            </div>

            {/* 底部三段式操作栏（复刻参考图 8：咨询 | 预约体验 | 了解购买渠道/AI匹配） */}
            <div className="shrink-0 flex items-center gap-2 border-t border-[#78D2FF]/22 bg-[#051833]/95 px-3.5 pt-2.5 pb-safe backdrop-blur-xl">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAI?.('purifier');
                }}
                className="flex h-11 w-13 shrink-0 flex-col items-center justify-center gap-0.5 rounded-xl text-[#B9D6EE] hover:bg-white/8 hover:text-white transition-colors"
              >
                <Headphones className="h-4.5 w-4.5 text-[#7EE2FF]" />
                <span className="text-[10.5px]">咨询</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const name = product.name;
                  onClose();
                  onBookProduct(`预约体验/勘测：${name}`);
                }}
                className="dark-pill-glass flex h-11 flex-1 items-center justify-center rounded-xl text-[13.5px] font-semibold text-white hover:border-[#8CE7FF]/60"
              >
                预约体验
              </button>

              <button
                type="button"
                onClick={() => {
                  const name = product.name;
                  onClose();
                  onBookProduct(`了解官方渠道与报价：${name}`);
                }}
                className="cta-glow flex h-11 flex-1 items-center justify-center rounded-xl text-[13.5px] font-semibold text-white"
              >
                了解购买渠道
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
