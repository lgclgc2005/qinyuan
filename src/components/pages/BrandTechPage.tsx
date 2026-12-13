import { Droplets, FlaskConical, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import type { EntryIntent } from '../../types/water';

interface BrandTechPageProps {
  onOpenProducts: () => void;
  onOpenWholeHouse: () => void;
  onOpenAI: (intent?: EntryIntent) => void;
  onBookContact: () => void;
}

const TECH_LAYERS = [
  {
    id: 'pre',
    short: '严苛品控体系',
    title: '严苛品控与多层预处理',
    icon: FlaskConical,
    summary: '针对市政管网二次输送中的泥沙、铁锈与大颗粒悬浮物进行前置拦护，降低后端滤芯损耗。',
  },
  {
    id: 'ro',
    short: '整机全项检测',
    title: '多维精滤与精细膜分离结构',
    icon: Droplets,
    summary: '通过多级滤材协同与精细膜过滤结构守护家庭末端饮水体验（具体型号参数以官方发布为准）。',
  },
  {
    id: 'smart',
    short: '智能状态感知',
    title: 'AI 智能提醒与品质保障',
    icon: ShieldCheck,
    summary: '结合滤芯寿命追踪与 AI 场景规划顾问，帮助家庭更科学透明地选购与维护净水系统。',
  },
];

export function BrandTechPage({
  onOpenProducts,
  onOpenWholeHouse,
  onOpenAI,
  onBookContact,
}: BrandTechPageProps) {
  const [selectedLayer, setSelectedLayer] = useState(TECH_LAYERS[1].id);
  const currentLayer = TECH_LAYERS.find((l) => l.id === selectedLayer) ?? TECH_LAYERS[0];

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 pb-6">
        {/* 顶部未来水科技实验室水滴 Hero（复刻参考图 1） */}
        <section className="relative min-h-[240px] overflow-hidden bg-[#051833] flex items-center">
          <img
            src="/assets/extracted/brand_hero_drop.jpg"
            alt="沁园未来水科技实验中心"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover object-right select-none"
          />
          {/* 左侧柔和深蓝渐隐确保中文大标题清晰锐利 */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, #051833 0%, rgba(5,24,51,0.88) 38%, rgba(5,24,51,0.3) 68%, transparent 100%)',
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-14"
            style={{
              background: 'linear-gradient(0deg, #051833 0%, transparent 100%)',
            }}
          />

          <div className="relative z-10 w-full px-4 py-7">
            <span className="inline-flex rounded-full border border-[#8CE7FF]/35 bg-[#0A2C56]/80 px-3 py-1 text-[11px] font-medium text-[#CFE8FF] backdrop-blur-md">
              专注水科技 · 创造智慧生活
            </span>
            <h2 className="mt-3 text-[26px] font-extrabold leading-tight tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
              让科技，
              <br />
              重新定义水生活
            </h2>
            <p className="mt-2 max-w-[200px] text-[12.5px] leading-relaxed text-[#CFE8FF]">
              二十余载深耕净水科技，守护中国家庭饮水健康
            </p>
          </div>
        </section>

        <div className="space-y-4 px-4 pt-2">
          {/* 品牌故事 · 净水初心（复刻参考图 1：真实研发实验室照片 + 3 个玻璃标签） */}
          <section className="liquid-glass relative overflow-hidden rounded-2xl p-4 space-y-3">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/65 to-transparent"
            />
            <div>
              <h3 className="text-[16px] font-bold text-white">品牌故事 · 净水初心</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                从饮水安全到全屋智慧用水生态，以持续创新探索每一滴水的纯净可能
              </p>
            </div>

            <div className="overflow-hidden rounded-xl border border-[#78D2FF]/22 bg-[#061C3B]">
              <img
                src="/assets/extracted/brand_lab_photo.jpg"
                alt="沁园净水科研实验室"
                referrerPolicy="no-referrer"
                className="block w-full h-auto object-cover"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              {['膜技术研发', '智能水质感知', '整机结构创新'].map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg border border-[#7EE2FF]/32 bg-[#0C2F5A]/75 px-3 py-1 text-[11.5px] font-medium text-[#D6EEFF]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </section>

          {/* 核心技术 & 严苛品控（复刻参考图 1：多维精滤分层爆炸图 + 3 个品控交互按钮） */}
          <section className="liquid-glass relative overflow-hidden rounded-2xl p-4 space-y-3.5">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/65 to-transparent"
            />

            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="inline-flex rounded-lg border border-[#7EE2FF]/30 bg-[#0B2D55]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#CFE8FF]">
                  核心技术 & 严苛品控
                </span>
                <h3 className="text-[15.5px] font-bold leading-snug text-white">
                  核心技术原理：
                  <br />
                  多维精滤与智能状态监测
                </h3>
                <p className="text-[11.5px] leading-relaxed text-[#B9D6EE]">
                  精细膜过滤技术与 AI 场景化水健康感知协同守护
                </p>
              </div>

              <img
                src="/assets/extracted/tech_layers_exploded.jpg"
                alt="多维精滤分层结构示意"
                referrerPolicy="no-referrer"
                className="h-24 w-32 shrink-0 rounded-xl object-cover border border-[#78D2FF]/22"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              {TECH_LAYERS.map((layer) => {
                const Icon = layer.icon;
                const active = layer.id === selectedLayer;
                return (
                  <button
                    key={layer.id}
                    type="button"
                    onClick={() => setSelectedLayer(layer.id)}
                    className={`flex min-h-[38px] items-center justify-center gap-1 rounded-xl px-2 py-1.5 text-[11px] font-semibold transition-all active:scale-95 ${
                      active
                        ? 'liquid-glass-active text-white'
                        : 'dark-pill-glass text-[#CFE8FF] hover:border-[#8CE7FF]/55'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0 text-[#7EE2FF]" />
                    <span className="truncate">{layer.short}</span>
                  </button>
                );
              })}
            </div>

            <div className="rounded-xl border border-[#7EE2FF]/24 bg-[#051833]/78 p-3 text-[12px] leading-relaxed text-[#CFE8FF]">
              <div className="font-semibold text-[#8CE7FF]">{currentLayer.title}</div>
              <p className="mt-1">{currentLayer.summary}</p>
            </div>
          </section>

          {/* 品牌愿景 & 阳光现代家居实景图（复刻参考图 1） */}
          <section
            onClick={() => onOpenAI('plan')}
            className="liquid-glass relative cursor-pointer overflow-hidden rounded-2xl min-h-[110px] flex items-center transition-all hover:border-[#8CE7FF]/55"
          >
            <img
              src="/assets/extracted/brand_vision_room.jpg"
              alt="智慧水生活现代家居"
              referrerPolicy="no-referrer"
              className="absolute right-0 top-0 h-full w-[56%] object-cover select-none"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #092347 0%, #092347 42%, rgba(9,35,71,0.75) 62%, transparent 100%)',
              }}
            />
            <div className="relative z-10 w-[68%] p-4">
              <h3 className="text-[15.5px] font-bold text-white">品牌愿景 & AI 水生活</h3>
              <p className="mt-1 text-[12px] leading-relaxed text-[#CFE8FF]">
                让每一个家庭，都能享受更智慧的水生活。
              </p>
              <span className="mt-2 inline-block text-[11.5px] font-semibold text-[#7EE2FF]">
                立即定制家庭方案 →
              </span>
            </div>
          </section>
        </div>
      </div>

      {/* 底部三圆角胶囊操作栏（复刻参考图 1：了解产品 | 全屋智慧用水(发光主按钮) | 联系沁园） */}
      <div className="sticky bottom-0 z-30 grid grid-cols-3 gap-2 border-t border-[#78D2FF]/22 bg-[#051833]/94 px-3.5 pt-3 pb-safe backdrop-blur-xl">
        <button
          type="button"
          onClick={onOpenProducts}
          className="dark-pill-glass flex h-11 items-center justify-center rounded-full text-[13px] font-semibold text-white hover:border-[#8CE7FF]/60 active:scale-95 transition-all"
        >
          了解产品
        </button>
        <button
          type="button"
          onClick={onOpenWholeHouse}
          className="icy-pill-glow flex h-11 items-center justify-center rounded-full text-[13px] font-bold transition-transform"
        >
          全屋智慧用水
        </button>
        <button
          type="button"
          onClick={onBookContact}
          className="dark-pill-glass flex h-11 items-center justify-center rounded-full text-[13px] font-semibold text-white hover:border-[#8CE7FF]/60 active:scale-95 transition-all"
        >
          联系沁园
        </button>
      </div>
    </div>
  );
}
