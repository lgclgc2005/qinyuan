import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  FileCheck2,
  Globe,
  History,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Wallet,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import type { EntryIntent } from '../../types/water';

interface MyServicePageProps {
  historyCount: number;
  bookingCount: number;
  onOpenHistory: () => void;
  onOpenStores: () => void;
  onOpenAI: (intent?: EntryIntent) => void;
  onBookService: (prefillNote: string) => void;
}

export function MyServicePage({
  historyCount,
  bookingCount,
  onOpenHistory,
  onOpenStores,
  onOpenAI,
  onBookService,
}: MyServicePageProps) {
  const [refreshing, setRefreshing] = useState(false);
  const [lastSyncText, setLastSyncText] = useState('演示状态 · 滤芯运行正常');
  const [guideModal, setGuideModal] = useState<'guide' | 'warranty' | null>(null);

  const handleRefreshDemoDevice = () => {
    setRefreshing(true);
    window.setTimeout(() => {
      setRefreshing(false);
      const now = new Date();
      const pad = (n: number) => String(n).padStart(2, '0');
      setLastSyncText(`演示同步 ${pad(now.getHours())}:${pad(now.getMinutes())} · 运行正常`);
    }, 550);
  };

  const services = [
    {
      title: '预约安装',
      desc: '预约上门 · 准时省心',
      icon: Wrench,
      action: () => onBookService('预约新机上门安装与水路勘测'),
    },
    {
      title: '维修服务',
      desc: '故障排查 · 专业维护',
      icon: ShieldCheck,
      action: () => onBookService('净水设备排查与上门维修服务'),
    },
    {
      title: '滤芯更换',
      desc: '原厂滤芯 · 快捷换新',
      icon: RefreshCw,
      action: () => onBookService('咨询并预约滤芯更换保养'),
    },
    {
      title: '使用指南',
      desc: '说明书 · 常见问题',
      icon: BookOpen,
      action: () => setGuideModal('guide'),
    },
    {
      title: '产品保修',
      desc: '延保政策 · 服务说明',
      icon: FileCheck2,
      action: () => setGuideModal('warranty'),
    },
    {
      title: '服务网点',
      desc: '周边网点 · 就近预约',
      icon: MapPin,
      action: onOpenStores,
    },
  ];

  return (
    <div className="flex flex-col pb-7">
      {/* 顶部真实工程师厨房服务主视觉（复刻参考图 6 Hero） */}
      <section className="relative min-h-[210px] overflow-hidden bg-[#061B38] flex items-center">
        <img
          src="/assets/extracted/service_hero_tech.jpg"
          alt="沁园智慧服务工程师"
          referrerPolicy="no-referrer"
          className="absolute right-0 top-0 h-full w-[76%] object-cover object-top select-none"
        />
        {/* 左侧深蓝渐变遮罩，让工程师图像自然融入深海背景 */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #061A36 0%, #061A36 30%, rgba(6,26,54,0.82) 52%, rgba(6,26,54,0.12) 82%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
          style={{
            background: 'linear-gradient(0deg, #051833 0%, transparent 100%)',
          }}
        />

        <div className="relative z-10 w-full px-4 py-6">
          <span className="inline-flex rounded-full border border-[#8CE7FF]/35 bg-[#0A2C56]/80 px-3 py-1 text-[11px] font-medium text-[#CFE8FF] backdrop-blur-md">
            全天候守护 · 让好水始终在线
          </span>
          <h2 className="mt-2.5 text-[25px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
            让每一次服务，
            <br />
            都更智能
          </h2>
          <p className="mt-2 max-w-[215px] text-[12px] leading-relaxed text-[#CFE8FF]">
            从安装、使用到维护，沁园全程陪伴
          </p>
        </div>
      </section>

      <div className="space-y-5 px-4 pt-2">
        {/* 核心服务流程 2x3 液态玻璃宫格（复刻参考图 6） */}
        <section className="space-y-2.5" aria-label="核心服务流程">
          <h3 className="px-0.5 text-[15.5px] font-bold text-white">核心服务流程</h3>
          <div className="grid grid-cols-2 gap-2.5">
            {services.map((svc) => {
              const Icon = svc.icon;
              return (
                <button
                  key={svc.title}
                  type="button"
                  onClick={svc.action}
                  className="liquid-glass flex min-h-[66px] items-center gap-2.5 rounded-2xl px-3 py-3 text-left transition-all hover:border-[#8CE7FF]/55 active:scale-[0.98]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#7EE2FF]/30 bg-[#168BFF]/20 text-[#7EE2FF]">
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-bold text-white">{svc.title}</div>
                    <div className="mt-0.5 text-[10.5px] text-[#9AC9EC] truncate">{svc.desc}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#7FA6CB]" />
                </button>
              );
            })}
          </div>
        </section>

        {/* 智能设备管理（复刻参考图 6，明确标注演示数据并集成我的方案与预约入口） */}
        <section className="space-y-2.5" aria-label="智能设备管理">
          <h3 className="px-0.5 text-[15.5px] font-bold text-white">智能设备管理</h3>

          <div className="liquid-glass overflow-hidden rounded-2xl">
            {/* 头部条 */}
            <div className="flex items-center justify-between border-b border-white/10 bg-[#0D315E]/65 px-4 py-2.5">
              <div className="text-[13px] font-semibold text-white">
                我的设备状态 <span className="text-[11px] font-normal text-[#9AC9EC]">(演示数据)</span>
              </div>
              <button
                type="button"
                onClick={handleRefreshDemoDevice}
                aria-label="刷新演示设备状态"
                className="flex h-7 w-7 items-center justify-center rounded-full text-[#9EEBFF] hover:bg-white/10"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="text-[14px] font-bold text-white truncate">
                  沁园厨下智慧净水器（演示绑定）
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#4FE8B8]/40 bg-[#0A3A46]/80 px-2.5 py-0.5 text-[10.5px] font-medium text-[#7EFAD0]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#4FE8B8]" />
                  在线 · 正常
                </span>
              </div>

              <div className="space-y-2.5 text-[12px]">
                <div className="flex items-center gap-2.5">
                  <span className="w-[74px] shrink-0 text-[#B9D6EE]">RO 主滤芯</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#092347]">
                    <div className="h-full w-[82%] rounded-full bg-gradient-to-r from-[#168BFF] to-[#7EE2FF]" />
                  </div>
                  <span className="w-[76px] shrink-0 text-right font-mono-num text-[11px] text-[#E6F4FF]">
                    82% <span className="text-[#8BB4D9]">参考</span>
                  </span>
                </div>

                <div className="flex items-center gap-2.5">
                  <span className="w-[74px] shrink-0 text-[#B9D6EE]">复合 PPC 芯</span>
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#092347]">
                    <div className="h-full w-[58%] rounded-full bg-gradient-to-r from-[#168BFF] to-[#7EE2FF]" />
                  </div>
                  <span className="w-[76px] shrink-0 text-right font-mono-num text-[11px] text-[#E6F4FF]">
                    58% <span className="text-[#8BB4D9]">参考</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11.5px] text-[#9AC9EC]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#4FE8B8]" />
                  <span>{lastSyncText}（非真实联网实测值）</span>
                </span>
              </div>

              {/* 快捷进入我的方案与预约记录 */}
              <button
                type="button"
                onClick={onOpenHistory}
                className="flex w-full items-center justify-between rounded-xl border border-[#7EE2FF]/25 bg-[#061D3E]/80 px-3 py-2.5 text-left hover:border-[#8CE7FF]/55 active:scale-[0.99] transition-all"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <History className="h-4 w-4 shrink-0 text-[#68D8FF]" />
                  <span className="text-[12.5px] font-semibold text-white">我的 AI 方案与预约单</span>
                  <span className="font-mono-num text-[11px] text-[#8CE7FF]">
                    {historyCount} 方案 · {bookingCount} 预约
                  </span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#68D8FF]" />
              </button>
            </div>
          </div>
        </section>

        {/* AI 智能客服发光卡（复刻参考图 6） */}
        <section className="space-y-2" aria-label="AI 智能客服">
          <h3 className="px-0.5 text-[15.5px] font-bold text-white">AI 智能客服</h3>

          <div className="liquid-glass relative overflow-hidden rounded-2xl p-4">
            <img
              src="/assets/extracted/ai_spirit_service.jpg"
              alt="沁园 AI 智能客服水精灵"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute -right-2 top-1/2 h-[126px] w-[126px] -translate-y-1/2 object-cover rounded-full opacity-95 select-none"
              style={{
                maskImage: 'radial-gradient(circle, black 52%, transparent 74%)',
                WebkitMaskImage: 'radial-gradient(circle, black 52%, transparent 74%)',
              }}
            />

            <div className="relative z-10 max-w-[68%]">
              <h4 className="text-[16px] font-bold text-white">遇到问题，让 AI 帮你</h4>
              <p className="mt-1 text-[11.5px] leading-relaxed text-[#B9D6EE]">
                常见故障自查、选型规划、滤芯养护一问便知
              </p>
              <button
                type="button"
                onClick={() => onOpenAI('plan')}
                className="icy-pill-glow mt-3 inline-flex h-8.5 items-center gap-1 rounded-full px-4 text-[12.5px] font-bold transition-transform"
              >
                <span>立即咨询 AI 顾问</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* 服务保障 2x2 玻璃胶囊（复刻参考图 6） */}
        <section className="space-y-2.5" aria-label="服务保障">
          <h3 className="px-0.5 text-[15px] font-bold text-white">服务保障</h3>
          <div className="grid grid-cols-2 gap-2 text-[12px] text-[#E4F4FF]">
            <div className="liquid-glass flex items-center gap-2 rounded-xl px-3 py-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[#7EE2FF]" />
              <span>快速预约响应</span>
            </div>
            <div className="liquid-glass flex items-center gap-2 rounded-xl px-3 py-2.5">
              <Globe className="h-4 w-4 shrink-0 text-[#7EE2FF]" />
              <span>多城网点覆盖</span>
            </div>
            <div className="liquid-glass flex items-center gap-2 rounded-xl px-3 py-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#7EE2FF]" />
              <span>原厂正品保障</span>
            </div>
            <div className="liquid-glass flex items-center gap-2 rounded-xl px-3 py-2.5">
              <Wallet className="h-4 w-4 shrink-0 text-[#7EE2FF]" />
              <span>透明服务流程</span>
            </div>
          </div>
        </section>

        {/* 底部双圆角大按钮 + 示范热线（复刻参考图 6） */}
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onBookService('联系沁园人工客服咨询售后与滤芯')}
              className="dark-pill-glass flex h-11 items-center justify-center rounded-full text-[13.5px] font-semibold text-white hover:border-[#8CE7FF]/60 active:scale-95 transition-all"
            >
              联系人工客服
            </button>
            <button
              type="button"
              onClick={() => onBookService('预约沁园工程师上门安装/保养服务')}
              className="icy-pill-glow flex h-11 items-center justify-center gap-1 rounded-full text-[13.5px] font-bold transition-transform"
            >
              <span>预约服务上门</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <p className="text-center text-[11px] text-[#7FA6CB] font-mono-num">
            全国服务热线：400-881-2288（示范）
          </p>
        </div>
      </div>

      {/* 使用指南 / 保修政策说明弹窗 */}
      <AnimatePresence>
        {guideModal && (
          <div className="fixed inset-0 z-50 flex items-end justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setGuideModal(null)}
              className="absolute inset-0 bg-[#020A18]/78 backdrop-blur-sm"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-[430px] rounded-t-3xl border-t border-[#78D2FF]/35 bg-[#071E3E] p-5 pb-safe shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h4 className="text-[16px] font-bold text-white">
                  {guideModal === 'guide' ? '日常使用与滤芯养护指南' : '产品保修与服务政策说明'}
                </h4>
                <button
                  type="button"
                  onClick={() => setGuideModal(null)}
                  aria-label="关闭说明"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-[#B9D6EE] hover:bg-white/10"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-[#CFE8FF]">
                {guideModal === 'guide' ? (
                  <>
                    <p>1. 新机安装或更换滤芯后，请按说明书冲洗足够时间后再开始直接饮用。</p>
                    <p>2. 若全家连续多日未用水，归家后建议先放流一小段存水以保持口感清新。</p>
                    <p>3. 前置过滤器建议每隔 15–30 天定时开启排污阀冲洗，保护后端涉水家电。</p>
                    <p>4. 滤芯实际更换周期受当地原水水质与家庭用水量影响，请以设备提示与官方说明书为准。</p>
                  </>
                ) : (
                  <>
                    <p>1. 整机及核心部件保修政策以具体购机凭证与沁园官方最新质保条款为准。</p>
                    <p>2. 滤芯属于正常损耗耗材，建议通过官方授权渠道选购原厂适配滤芯。</p>
                    <p>3. 需要安装勘测、移机或售后排查时，可通过本页「预约服务上门」提前登记需求。</p>
                  </>
                )}
              </div>

              <button
                type="button"
                onClick={() => setGuideModal(null)}
                className="icy-pill-glow mt-5 h-11 w-full rounded-full text-[14px] font-bold"
              >
                我知道了
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
