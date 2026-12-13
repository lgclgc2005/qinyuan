import { ArrowRight } from 'lucide-react';
import type { EntryIntent, RoomWaterPlan } from '../../types/water';
import { SmartHomeVisualization } from '../SmartHomeVisualization';

interface WholeHousePageProps {
  customRoomPlans?: RoomWaterPlan[];
  onStartWholeHouseAI: (intent?: EntryIntent) => void;
  onBookDesign: (note: string) => void;
}

const DEFAULT_WHOLE_HOUSE_ROOMS: RoomWaterPlan[] = [
  {
    roomId: 'kitchen',
    roomName: '厨房',
    sceneTitle: '烹饪与末端直饮',
    recommendedDevice: '入户前置过滤 + 厨下末端精滤净水设备',
    waterPurpose: '日常直饮、淘米洗菜、煲汤做饭与茶饮冲泡',
    isPrimaryNeed: true,
    tips: '建议优先在水槽下方预留三孔电源与合理净空，实现洗菜做饭与直饮分路便利。',
  },
  {
    roomId: 'living',
    roomName: '客厅',
    sceneTitle: '日常多温直饮',
    recommendedDevice: '台式即热净饮一体机 / 管线机（视水路条件）',
    waterPurpose: '全家随手饮水、长辈泡茶与母婴温水冲调',
    isPrimaryNeed: true,
    tips: '已装修家庭可直接选用免改水路的台式净饮机；新房装修可提前预埋 PE 管线。',
  },
  {
    roomId: 'bathroom',
    roomName: '浴室',
    sceneTitle: '舒适洗漱与沐浴',
    recommendedDevice: '中央净水 + 结合当地硬度评估中央软水',
    waterPurpose: '日常沐浴洗脸、减少花洒结垢与提升洗护体验',
    isPrimaryNeed: true,
    tips: '是否需要配置软水机建议先实测当地原水硬度，并预留软水专用支路。',
  },
  {
    roomId: 'restroom',
    roomName: '卫生间',
    sceneTitle: '卫浴器具长效防护',
    recommendedDevice: '入户前置过滤 + 全屋主路净化',
    waterPurpose: '智能马桶喷头保护、龙头阀芯防泥沙颗粒堵塞',
    isPrimaryNeed: false,
    tips: '全屋入户前置拦截可有效降低管道铁锈杂质对智能卫浴精细阀芯的磨损。',
  },
  {
    roomId: 'laundry',
    roomName: '洗衣区',
    sceneTitle: '衣物洗护与家电保护',
    recommendedDevice: '入户前置过滤 + 生活净水/软水支路（按需）',
    waterPurpose: '日常衣物漂洗与洗衣机进水电磁阀防护',
    isPrimaryNeed: false,
    tips: '若家中有高端衣物洗护需求且原水硬度偏高，可考虑将洗衣区接入软水支路。',
  },
];

const SCENE_CARDS = [
  {
    title: '厨房 · 烹饪与直饮',
    desc: '精细净水守护，煮饭煲汤更安心',
    image: '/assets/extracted/scene_kitchen.jpg',
  },
  {
    title: '浴室 · 舒爽沐浴',
    desc: '柔和洗浴减少结垢，呵护日常洗护',
    image: '/assets/extracted/scene_bathroom.jpg',
  },
  {
    title: '客厅 · 日常饮用',
    desc: '多温即饮体验，全家随时畅饮好水',
    image: '/assets/extracted/scene_living.jpg',
  },
  {
    title: '洗衣区 · 衣物养护',
    desc: '入户前置与净水守护，延长家电寿命',
    image: '/assets/extracted/scene_laundry.jpg',
  },
];

const HOUSE_PACKAGES = [
  {
    type: '普通住宅 · 智享基础方案',
    config: '入户前置过滤 + 厨下净水器',
    note: '适合 60–120㎡ 常见户型，优先解决入户防护与饮水烹饪需求。',
  },
  {
    type: '大平层 · 全功能进阶方案',
    config: '前置 + 中央净水 + 软水评估 + 直饮',
    note: '适合 120–200㎡ 多卫户型，兼顾直饮、沐浴与洗衣体验。',
  },
  {
    type: '别墅大宅 · 尊享全屋定制系统',
    config: '全套多点分质供水系统',
    note: '适合 200㎡ 以上多层住宅，结合水电图纸由顾问一对一勘测设计。',
  },
];

export function WholeHousePage({
  customRoomPlans,
  onStartWholeHouseAI,
  onBookDesign,
}: WholeHousePageProps) {
  const rooms =
    customRoomPlans && customRoomPlans.length === 5 ? customRoomPlans : DEFAULT_WHOLE_HOUSE_ROOMS;

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex-1 space-y-5 px-4 pt-4 pb-6">
        {/* 顶部标题区（复刻参考图 7） */}
        <section className="space-y-2">
          <span className="inline-flex rounded-full border border-[#7EE2FF]/35 bg-[#0C315E]/75 px-3 py-1 text-[11.5px] font-medium text-[#A4EAFF]">
            全屋智慧用水生态
          </span>
          <h2 className="text-[26px] font-extrabold tracking-tight text-white">全屋智慧用水</h2>
          <p className="text-[13px] leading-relaxed text-[#B9D6EE]">
            从入户到末端，让每个生活场景都有合适的水。一套系统，守护整个家的用水生活。
          </p>
        </section>

        {/* 3D 全屋剖面图（带 1-4 净水阶段呼出标签 + 可点击空间热点，复刻参考图 7） */}
        <SmartHomeVisualization roomPlans={rooms} showStageCallouts hideHeader />

        {/* 家庭用水场景：四张实景摄影卡片（复刻参考图 7） */}
        <section className="space-y-2.5" aria-label="家庭用水场景">
          <div>
            <h3 className="text-[16px] font-bold text-white">家庭用水场景</h3>
            <p className="mt-0.5 text-[12px] text-[#9AC9EC]">全场景智慧好水解决方案</p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {SCENE_CARDS.map((card) => (
              <div
                key={card.title}
                onClick={() => onStartWholeHouseAI('whole-house')}
                className="liquid-glass cursor-pointer overflow-hidden rounded-2xl transition-all hover:border-[#8CE7FF]/55 active:scale-[0.98]"
              >
                <div className="aspect-[16/11] w-full overflow-hidden bg-[#061C3B]">
                  <img
                    src={card.image}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-2.5">
                  <h4 className="text-[13px] font-bold text-white truncate">{card.title}</h4>
                  <p className="mt-0.5 text-[11px] leading-snug text-[#9AC9EC] line-clamp-2">
                    {card.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* AI 全屋设计师发光横幅卡（复刻参考图 7） */}
        <section className="space-y-2" aria-label="AI 全屋设计师">
          <h3 className="text-[16px] font-bold text-white">AI 全屋设计师</h3>

          <div className="liquid-glass relative overflow-hidden rounded-2xl p-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/75 to-transparent"
            />
            <div className="flex items-center gap-3.5">
              <img
                src="/assets/extracted/ai_spirit_orb.jpg"
                alt="AI 全屋设计师水精灵"
                referrerPolicy="no-referrer"
                className="h-18 w-18 shrink-0 rounded-full object-cover border border-[#8CE7FF]/45 shadow-[0_0_24px_rgba(104,216,255,0.5)]"
              />
              <div className="min-w-0 flex-1">
                <h4 className="text-[15.5px] font-bold text-white">
                  让 AI 为你的家设计智慧水系统
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                  根据户型、家庭成员和用水需求，生成专属配置建议。
                </p>
                <button
                  type="button"
                  onClick={() => onStartWholeHouseAI('whole-house')}
                  className="icy-pill-glow mt-3 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition-transform"
                >
                  <span>开始 AI 全屋设计</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* 按户型定制方案（复刻参考图 7） */}
        <section className="space-y-2.5" aria-label="按户型定制方案">
          <h3 className="text-[16px] font-bold text-white">按户型定制方案</h3>

          <div className="space-y-2.5">
            {HOUSE_PACKAGES.map((pkg) => (
              <div
                key={pkg.type}
                onClick={() => onBookDesign(`预约免费全屋设计：${pkg.type}`)}
                className="liquid-glass cursor-pointer rounded-2xl p-3.5 transition-all hover:border-[#8CE7FF]/55 active:scale-[0.99]"
              >
                <div className="flex items-center justify-between gap-2">
                  <h4 className="text-[14px] font-bold text-white">{pkg.type}</h4>
                  <span className="text-[11.5px] font-semibold text-[#7EE2FF] shrink-0">
                    预约设计 →
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] font-medium text-[#9EEBFF]">{pkg.config}</p>
                <p className="mt-1 text-[11.5px] leading-relaxed text-[#9AC9EC]">{pkg.note}</p>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* 底部双圆角大按钮（复刻参考图 7：预约专业顾问免费设计 -> | 咨询 AI 顾问） */}
      <div className="sticky bottom-0 z-30 flex items-center gap-2.5 border-t border-[#78D2FF]/22 bg-[#051833]/92 px-4 pt-3 pb-safe backdrop-blur-xl">
        <button
          type="button"
          onClick={() => onBookDesign('预约专业顾问免费全屋净水设计')}
          className="icy-pill-glow flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full px-4 text-[13.5px] font-bold transition-transform"
        >
          <span>预约专业顾问免费设计</span>
          <ArrowRight className="h-4 w-4" />
        </button>

        <button
          type="button"
          onClick={() => onStartWholeHouseAI('whole-house')}
          className="dark-pill-glass flex h-11 shrink-0 items-center justify-center rounded-full px-4 text-[13px] font-semibold text-white hover:border-[#8CE7FF]/60 active:scale-95 transition-all"
        >
          咨询 AI 顾问
        </button>
      </div>
    </div>
  );
}
