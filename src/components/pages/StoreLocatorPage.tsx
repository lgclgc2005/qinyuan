import {
  ArrowRight,
  ChevronDown,
  Crosshair,
  Layers,
  Minus,
  Navigation,
  Phone,
  Plus,
  Search,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import type { EntryIntent } from '../../types/water';

interface StoreLocatorPageProps {
  onOpenAI: (intent?: EntryIntent) => void;
  onBookStore: (storeNote: string) => void;
}

interface DemoStore {
  id: string;
  city: string;
  name: string;
  shortLabel: string;
  category: '智慧体验店' | '服务网点' | '全屋定制中心';
  tags: string[];
  address: string;
  hours: string;
  distance: string;
  pinX: number;
  pinY: number;
}

const DEMO_STORES: DemoStore[] = [
  {
    id: 'sh-pd',
    city: '上海市',
    name: '沁园智慧净水体验中心（浦东旗舰店）',
    shortLabel: '沁园智慧净水体验中心\n（浦东旗舰店）',
    category: '智慧体验店',
    tags: ['产品体验', '全屋定制', '官方服务'],
    address: '上海市浦东新区世纪大道100号（演示地址）',
    hours: '10:00–22:00',
    distance: '1.2 km',
    pinX: 256,
    pinY: 72,
  },
  {
    id: 'sh-xh',
    city: '上海市',
    name: '沁园授权服务中心（徐汇服务站）',
    shortLabel: '沁园授权服务中心\n（徐汇店）',
    category: '服务网点',
    tags: ['滤芯更换', '维修保养'],
    address: '上海市徐汇区漕溪北路88号（演示地址）',
    hours: '09:00–18:30',
    distance: '2.8 km',
    pinX: 112,
    pinY: 138,
  },
  {
    id: 'sh-ja',
    city: '上海市',
    name: '沁园全屋净水定制中心（静安体验馆）',
    shortLabel: '沁园全屋定制中心\n（静安馆）',
    category: '全屋定制中心',
    tags: ['水电勘测', '全屋定制'],
    address: '上海市静安区南京西路示范广场（演示地址）',
    hours: '10:00–21:00',
    distance: '4.1 km',
    pinX: 170,
    pinY: 88,
  },
  {
    id: 'bj-cy',
    city: '北京市',
    name: '沁园智慧净水体验中心（朝阳旗舰店）',
    shortLabel: '沁园体验中心\n（朝阳店）',
    category: '智慧体验店',
    tags: ['产品体验', '全屋定制'],
    address: '北京市朝阳区建国门外大街示范中心（演示地址）',
    hours: '10:00–21:30',
    distance: '1.9 km',
    pinX: 238,
    pinY: 84,
  },
  {
    id: 'hz-xh',
    city: '杭州市',
    name: '沁园全屋智慧用水体验馆（西湖旗舰店）',
    shortLabel: '沁园体验馆\n（西湖店）',
    category: '全屋定制中心',
    tags: ['全屋定制', '官方服务'],
    address: '杭州市西湖区文三路示范展厅（演示地址）',
    hours: '09:30–21:00',
    distance: '2.3 km',
    pinX: 180,
    pinY: 102,
  },
];

const CITIES = ['上海市', '北京市', '杭州市'];
const STORE_FILTERS = ['全部门店', '智慧体验店', '服务网点', '全屋定制中心'] as const;

export function StoreLocatorPage({ onOpenAI, onBookStore }: StoreLocatorPageProps) {
  const [city, setCity] = useState('上海市');
  const [filter, setFilter] = useState<(typeof STORE_FILTERS)[number]>('全部门店');
  const [query, setQuery] = useState('');
  const [selectedStoreId, setSelectedStoreId] = useState<string>('sh-pd');
  const [mapZoom, setMapZoom] = useState(1);
  const [locateTip, setLocateTip] = useState<string | null>(null);

  const filteredStores = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DEMO_STORES.filter((store) => {
      if (store.city !== city) return false;
      if (filter !== '全部门店' && store.category !== filter) return false;
      if (!q) return true;
      return (
        store.name.toLowerCase().includes(q) ||
        store.address.toLowerCase().includes(q) ||
        store.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [city, filter, query]);

  const activeStore =
    filteredStores.find((s) => s.id === selectedStoreId) ?? filteredStores[0] ?? null;

  const triggerDemoLocate = () => {
    setMapZoom(1);
    setLocateTip(`已定位至 ${city} 参考区域（演示坐标）`);
    window.setTimeout(() => setLocateTip(null), 2400);
  };

  return (
    <div className="flex flex-1 flex-col text-white">
      {/* 顶部深海玻璃搜索与筛选栏 */}
      <div className="border-b border-[#78D2FF]/18 bg-[#061C3B]/80 px-3.5 pt-3 pb-2.5 space-y-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          {/* 城市胶囊选择器 */}
          <div className="relative shrink-0">
            <select
              aria-label="选择城市"
              value={city}
              onChange={(e) => {
                const nextCity = e.target.value;
                setCity(nextCity);
                const first = DEMO_STORES.find((s) => s.city === nextCity);
                if (first) setSelectedStoreId(first.id);
              }}
              className="dark-pill-glass h-9.5 appearance-none rounded-full pl-3.5 pr-7 text-[13px] font-semibold text-white focus:border-[#7EE2FF] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c} className="bg-[#072144] text-white">
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8CE7FF]" />
          </div>

          {/* 胶囊搜索框 */}
          <div className="dark-pill-glass flex h-9.5 min-w-0 flex-1 items-center gap-1.5 rounded-full px-3 focus-within:border-[#8CE7FF]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#7EE2FF]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索门店名称、商圈或地址"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-white placeholder:text-[#86ACD0] focus:outline-none"
            />
          </div>

          {/* 定位按钮 */}
          <button
            type="button"
            onClick={triggerDemoLocate}
            className="flex h-9.5 shrink-0 items-center gap-1 rounded-full border border-[#7EE2FF]/45 bg-[#123D72]/75 px-3 text-[12.5px] font-semibold text-[#9EEBFF] hover:bg-[#168BFF]/35 active:scale-95 transition-all"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>定位</span>
          </button>
        </div>

        {/* 门店类型横向筛选 */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {STORE_FILTERS.map((item) => {
            const active = filter === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-[12px] font-semibold transition-all ${
                  active
                    ? 'icy-pill-glow'
                    : 'dark-pill-glass text-[#B9D6EE] hover:text-white'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* 深海未来科技风交互式矢量地图 */}
      <div className="relative w-full overflow-hidden border-b border-[#78D2FF]/22 bg-[#04152E]">
        <svg
          viewBox="0 0 380 215"
          className="block h-auto w-full select-none transition-transform duration-300"
          style={{ transform: `scale(${mapZoom})`, transformOrigin: 'center center' }}
          role="img"
          aria-label="沁园门店与服务网点分布示意图"
        >
          <defs>
            <radialGradient id="qy-map-bg" cx="50%" cy="45%" r="70%">
              <stop offset="0%" stopColor="#0C2D59" />
              <stop offset="100%" stopColor="#04142B" />
            </radialGradient>
            <linearGradient id="qy-map-river" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#168BFF" stopOpacity="0.52" />
              <stop offset="50%" stopColor="#54C8FF" stopOpacity="0.38" />
              <stop offset="100%" stopColor="#168BFF" stopOpacity="0.48" />
            </linearGradient>
          </defs>

          {/* 深海科技底图 */}
          <rect x="0" y="0" width="380" height="215" fill="url(#qy-map-bg)" />

          {/* 科技感区块底纹 */}
          <polygon points="16,130 56,120 68,154 24,162" fill="#0F396B" opacity="0.55" />
          <polygon points="295,12 348,18 342,60 288,52" fill="#0F396B" opacity="0.5" />
          <polygon points="248,162 296,154 304,195 256,200" fill="#0F396B" opacity="0.55" />

          {/* 发光青蓝水系 */}
          <path
            d="M155 225 C 165 182, 232 140, 212 96 C 194 56, 258 28, 300 -10"
            fill="none"
            stroke="url(#qy-map-river)"
            strokeWidth="22"
            strokeLinecap="round"
          />
          <path
            d="M155 225 C 165 182, 232 140, 212 96 C 194 56, 258 28, 300 -10"
            fill="none"
            stroke="#8CE7FF"
            strokeOpacity="0.28"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M-10 56 C 48 62, 108 32, 168 58"
            fill="none"
            stroke="rgba(54, 178, 255, 0.28)"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* 城市发光路网 */}
          <g stroke="rgba(130, 212, 255, 0.22)" strokeWidth="4.2" strokeLinecap="round">
            <line x1="0" y1="45" x2="380" y2="95" />
            <line x1="0" y1="128" x2="380" y2="108" />
            <line x1="0" y1="185" x2="380" y2="168" />
            <line x1="68" y1="0" x2="96" y2="215" />
            <line x1="158" y1="0" x2="144" y2="215" />
            <line x1="278" y1="0" x2="318" y2="215" />
          </g>
          <g stroke="rgba(120, 200, 255, 0.12)" strokeWidth="1">
            <line x1="0" y1="22" x2="380" y2="62" />
            <line x1="0" y1="88" x2="380" y2="74" />
            <line x1="0" y1="156" x2="380" y2="142" />
            <line x1="24" y1="0" x2="48" y2="215" />
            <line x1="215" y1="0" x2="236" y2="215" />
          </g>

          {/* 当前位置蓝光脉冲点 */}
          <circle cx="212" cy="158" r="15" fill="rgba(104, 216, 255, 0.22)" />
          <circle cx="212" cy="158" r="6.5" fill="#68D8FF" stroke="#FFFFFF" strokeWidth="2.2" />
          <text
            x="212"
            y="182"
            textAnchor="middle"
            fill="#CFE8FF"
            fontSize="10"
            fontWeight="600"
          >
            当前位置
          </text>

          {/* 可点击水滴门店标记 */}
          {filteredStores.map((store) => {
            const isSelected = activeStore?.id === store.id;
            const lines = store.shortLabel.split('\n');
            return (
              <g
                key={store.id}
                onClick={() => setSelectedStoreId(store.id)}
                className="cursor-pointer"
              >
                <circle
                  cx={store.pinX}
                  cy={store.pinY + 12}
                  r={isSelected ? '17' : '11'}
                  fill={isSelected ? 'rgba(104, 216, 255, 0.32)' : 'rgba(22, 139, 255, 0.22)'}
                />
                <path
                  d={`M ${store.pinX} ${store.pinY + 12} C ${store.pinX - 11} ${store.pinY} ${store.pinX - 12} ${store.pinY - 12} ${store.pinX} ${store.pinY - 16} C ${store.pinX + 12} ${store.pinY - 12} ${store.pinX + 11} ${store.pinY} ${store.pinX} ${store.pinY + 12} Z`}
                  fill={isSelected ? '#7EE2FF' : '#1E8CFF'}
                  stroke="#FFFFFF"
                  strokeWidth="1.8"
                />
                <path
                  d={`M ${store.pinX} ${store.pinY - 9} C ${store.pinX - 3.6} ${store.pinY - 4} ${store.pinX - 3.6} ${store.pinY - 0.5} ${store.pinX} ${store.pinY - 0.5} C ${store.pinX + 3.6} ${store.pinY - 0.5} ${store.pinX + 3.6} ${store.pinY - 4} ${store.pinX} ${store.pinY - 9} Z`}
                  fill={isSelected ? '#051B38' : '#FFFFFF'}
                />
                {lines.map((line, i) => (
                  <text
                    key={line}
                    x={store.pinX}
                    y={store.pinY + 26 + i * 13}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize="10.2"
                    fontWeight="600"
                    stroke="#04152E"
                    strokeWidth="3"
                    paintOrder="stroke"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>

        {/* 右侧悬浮深海玻璃地图控件 */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
          <div className="liquid-glass flex flex-col overflow-hidden rounded-xl">
            <button
              type="button"
              onClick={() => setMapZoom((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))))}
              aria-label="放大地图"
              className="flex h-8 w-8 items-center justify-center text-[#CFE8FF] hover:bg-white/10 hover:text-white border-b border-white/10"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMapZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))}
              aria-label="缩小地图"
              className="flex h-8 w-8 items-center justify-center text-[#CFE8FF] hover:bg-white/10 hover:text-white"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFilter('全部门店')}
            aria-label="显示全部网点"
            className="liquid-glass flex h-8 w-8 items-center justify-center rounded-xl text-[#CFE8FF] hover:bg-white/10 hover:text-white"
          >
            <Layers className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={triggerDemoLocate}
            aria-label="重新定位"
            className="liquid-glass flex flex-col items-center justify-center rounded-xl px-1 py-1.5 text-[#CFE8FF] hover:bg-white/10 hover:text-white"
          >
            <Crosshair className="h-3.5 w-3.5 text-[#7EE2FF]" />
            <span className="mt-0.5 text-[8.5px] font-medium leading-none">重新定位</span>
          </button>
        </div>

        {locateTip && (
          <div className="absolute left-3 bottom-2.5 rounded-full border border-[#7EE2FF]/45 bg-[#072044]/90 px-3 py-1 text-[11px] text-[#CFE8FF] backdrop-blur-md">
            {locateTip}
          </div>
        )}
      </div>

      {/* 离我最近的网点列表（深海液态玻璃卡片） */}
      <div className="flex-1 space-y-3 px-4 pt-3.5 pb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[15.5px] font-bold text-white">
            离我最近的网点 ({filteredStores.length})
          </h3>
          <span className="text-[11px] text-[#8BB4D9]">演示网点数据</span>
        </div>

        {filteredStores.length === 0 ? (
          <div className="liquid-glass rounded-2xl p-5 text-center text-[13px] text-[#B9D6EE]">
            当前筛选条件下暂无演示网点，可切换「全部门店」查看。
          </div>
        ) : (
          <div className="space-y-3">
            {filteredStores.map((store) => {
              const selected = activeStore?.id === store.id;
              return (
                <article
                  key={store.id}
                  onClick={() => setSelectedStoreId(store.id)}
                  className={`cursor-pointer rounded-2xl p-4 transition-all ${
                    selected
                      ? 'liquid-glass-active'
                      : 'liquid-glass hover:border-[#8CE7FF]/55'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[15px] font-bold text-white leading-snug">
                      {store.name}
                    </h4>
                    <span className="font-mono-num text-[13.5px] font-bold text-[#8CE7FF] shrink-0">
                      {store.distance}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {store.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#7EE2FF]/25 bg-[#0A2C56]/75 px-2 py-0.5 text-[11px] font-medium text-[#CFE8FF]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-end justify-between gap-2">
                    <div className="min-w-0 space-y-0.5 text-[12px] text-[#B9D6EE]">
                      <p className="truncate">{store.address}</p>
                      <p>营业时间：{store.hours}</p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStoreId(store.id);
                          setMapZoom(1.15);
                        }}
                        className="cta-glow inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold text-white"
                      >
                        <Navigation className="h-3 w-3" />
                        <span>导航</span>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onBookStore(`电话咨询/预约到店：${store.name}`);
                        }}
                        className="dark-pill-glass inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold text-[#CFE8FF] hover:text-white"
                      >
                        <Phone className="h-3 w-3 text-[#7EE2FF]" />
                        <span>电话</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* AI 推荐门店深海发光横幅 */}
        <section className="liquid-glass relative flex items-center gap-3 overflow-hidden rounded-2xl p-3.5">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/70 to-transparent"
          />
          <img
            src="/assets/extracted/ai_spirit_orb.jpg"
            alt="AI 水精灵"
            referrerPolicy="no-referrer"
            className="h-14 w-14 shrink-0 rounded-full object-cover border border-[#8CE7FF]/45 shadow-[0_0_18px_rgba(104,216,255,0.45)] select-none"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-[14.5px] font-bold text-white">不知道去哪家门店？</h4>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[#B9D6EE]">
              让我帮你推荐更合适的体验与服务网点。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAI('plan')}
            className="icy-pill-glow inline-flex h-8.5 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-bold"
          >
            <span>AI 帮我推荐</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>

      {/* 底部双圆角大按钮（深海玻璃 + 发光冰蓝主按钮） */}
      <div className="sticky bottom-0 z-30 grid grid-cols-2 gap-3 border-t border-[#78D2FF]/22 bg-[#051833]/94 px-4 pt-3 pb-safe backdrop-blur-xl">
        <button
          type="button"
          onClick={() => onBookStore('联系沁园人工客服咨询附近体验店')}
          className="dark-pill-glass flex h-11 items-center justify-center rounded-full text-[13.5px] font-semibold text-white hover:border-[#8CE7FF]/60 active:scale-95 transition-all"
        >
          联系人工客服
        </button>
        <button
          type="button"
          onClick={() =>
            onBookStore(
              activeStore ? `预约到店体验：${activeStore.name}` : '预约沁园体验中心到店咨询',
            )
          }
          className="icy-pill-glow flex h-11 items-center justify-center gap-1.5 rounded-full text-[13.5px] font-bold transition-transform"
        >
          <span>预约到店</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
