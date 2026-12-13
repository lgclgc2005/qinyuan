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
    <div className="flex flex-1 flex-col text-[#0A1F3C]">
      {/* 顶部亮色搜索与筛选栏（复刻参考图 2） */}
      <div className="bg-white/80 px-3.5 pt-3 pb-2.5 space-y-2.5 border-b border-[#D6E8FA]">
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
              className="h-9.5 appearance-none rounded-full border border-[#BBD7F2] bg-white pl-3.5 pr-7 text-[13px] font-semibold text-[#0A1F3C] focus:border-[#168BFF] focus:outline-none"
            >
              {CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4D6E91]" />
          </div>

          {/* 胶囊搜索框 */}
          <div className="flex h-9.5 min-w-0 flex-1 items-center gap-1.5 rounded-full border border-[#BBD7F2] bg-white px-3 focus-within:border-[#168BFF]">
            <Search className="h-3.5 w-3.5 shrink-0 text-[#7A98B8]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜索门店名称、商圈或地址"
              className="min-w-0 flex-1 bg-transparent text-[12.5px] text-[#0A1F3C] placeholder:text-[#86A1BD] focus:outline-none"
            />
          </div>

          {/* 定位按钮 */}
          <button
            type="button"
            onClick={triggerDemoLocate}
            className="flex h-9.5 shrink-0 items-center gap-1 rounded-xl border border-[#8FC9FA] bg-[#EDF7FF] px-2.5 text-[12.5px] font-semibold text-[#167CE8] active:scale-95 transition-transform"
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
                className={`min-h-[32px] shrink-0 whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold transition-all ${
                  active
                    ? 'bg-[#DDF0FF] text-[#1274E0]'
                    : 'text-[#4B6886] hover:bg-[#EAF4FF]/70'
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
      </div>

      {/* 明亮清新交互式矢量地图（复刻参考图 2 浅蓝白地图 + 悬浮控件 + 水滴坐标） */}
      <div className="relative w-full overflow-hidden border-b border-[#CFE4F9] bg-[#EEF5FC]">
        <svg
          viewBox="0 0 380 215"
          className="block h-auto w-full select-none transition-transform duration-300"
          style={{ transform: `scale(${mapZoom})`, transformOrigin: 'center center' }}
          role="img"
          aria-label="沁园门店与服务网点分布示意图"
        >
          {/* 浅白蓝城市底图 */}
          <rect x="0" y="0" width="380" height="215" fill="#F2F7FC" />

          {/* 公园绿块 */}
          <polygon points="16,130 56,120 68,154 24,162" fill="#D5EEDB" opacity="0.8" />
          <polygon points="295,12 348,18 342,60 288,52" fill="#D5EEDB" opacity="0.72" />
          <polygon points="248,162 296,154 304,195 256,200" fill="#D5EEDB" opacity="0.75" />

          {/* 蜿蜒浅蓝水系 */}
          <path
            d="M155 225 C 165 182, 232 140, 212 96 C 194 56, 258 28, 300 -10"
            fill="none"
            stroke="#AED7FA"
            strokeWidth="20"
            strokeLinecap="round"
          />
          <path
            d="M-10 56 C 48 62, 108 32, 168 58"
            fill="none"
            stroke="#C2E2FC"
            strokeWidth="10"
            strokeLinecap="round"
          />

          {/* 城市白灰路网 */}
          <g stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round">
            <line x1="0" y1="45" x2="380" y2="95" />
            <line x1="0" y1="128" x2="380" y2="108" />
            <line x1="0" y1="185" x2="380" y2="168" />
            <line x1="68" y1="0" x2="96" y2="215" />
            <line x1="158" y1="0" x2="144" y2="215" />
            <line x1="278" y1="0" x2="318" y2="215" />
          </g>
          <g stroke="#DAE7F5" strokeWidth="1.2">
            <line x1="0" y1="22" x2="380" y2="62" />
            <line x1="0" y1="88" x2="380" y2="74" />
            <line x1="0" y1="156" x2="380" y2="142" />
            <line x1="24" y1="0" x2="48" y2="215" />
            <line x1="215" y1="0" x2="236" y2="215" />
          </g>

          {/* 当前位置蓝点 */}
          <circle cx="212" cy="158" r="14" fill="rgba(30, 136, 255, 0.16)" />
          <circle cx="212" cy="158" r="6.5" fill="#238CFF" stroke="#FFFFFF" strokeWidth="2.4" />
          <text
            x="212"
            y="182"
            textAnchor="middle"
            fill="#2B4666"
            fontSize="10.5"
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
                {/* 扩散蓝光波纹 */}
                <circle
                  cx={store.pinX}
                  cy={store.pinY + 12}
                  r={isSelected ? '16' : '10'}
                  fill="rgba(26, 134, 255, 0.2)"
                />
                {/* 水滴定位标 */}
                <path
                  d={`M ${store.pinX} ${store.pinY + 12} C ${store.pinX - 11} ${store.pinY} ${store.pinX - 12} ${store.pinY - 12} ${store.pinX} ${store.pinY - 16} C ${store.pinX + 12} ${store.pinY - 12} ${store.pinX + 11} ${store.pinY} ${store.pinX} ${store.pinY + 12} Z`}
                  fill={isSelected ? '#168BFF' : '#3BA4FF'}
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                {/* 内部白色水滴图标 */}
                <path
                  d={`M ${store.pinX} ${store.pinY - 9} C ${store.pinX - 3.6} ${store.pinY - 4} ${store.pinX - 3.6} ${store.pinY - 0.5} ${store.pinX} ${store.pinY - 0.5} C ${store.pinX + 3.6} ${store.pinY - 0.5} ${store.pinX + 3.6} ${store.pinY - 4} ${store.pinX} ${store.pinY - 9} Z`}
                  fill="#FFFFFF"
                />
                {/* 门店文字标注 */}
                {lines.map((line, i) => (
                  <text
                    key={line}
                    x={store.pinX}
                    y={store.pinY + 26 + i * 13}
                    textAnchor="middle"
                    fill="#0B2242"
                    fontSize="10.5"
                    fontWeight="700"
                    stroke="#F4F9FF"
                    strokeWidth="2.8"
                    paintOrder="stroke"
                  >
                    {line}
                  </text>
                ))}
              </g>
            );
          })}
        </svg>

        {/* 右侧悬浮白色地图控制按钮（复刻参考图 2：+ / - / 图层 / 重新定位） */}
        <div className="absolute right-2.5 top-2.5 flex flex-col gap-2">
          <div className="flex flex-col overflow-hidden rounded-xl bg-white/95 shadow-md border border-[#D4E6F9]">
            <button
              type="button"
              onClick={() => setMapZoom((z) => Math.min(1.3, Number((z + 0.15).toFixed(2))))}
              aria-label="放大地图"
              className="flex h-8 w-8 items-center justify-center text-[#1A3557] hover:bg-[#EAF4FF] border-b border-[#E5F0FA]"
            >
              <Plus className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setMapZoom((z) => Math.max(0.9, Number((z - 0.15).toFixed(2))))}
              aria-label="缩小地图"
              className="flex h-8 w-8 items-center justify-center text-[#1A3557] hover:bg-[#EAF4FF]"
            >
              <Minus className="h-4 w-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setFilter('全部门店')}
            aria-label="显示全部网点"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/95 text-[#1A3557] shadow-md border border-[#D4E6F9] hover:bg-[#EAF4FF]"
          >
            <Layers className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={triggerDemoLocate}
            aria-label="重新定位"
            className="flex flex-col items-center justify-center rounded-xl bg-white/95 px-1 py-1.5 text-[#1A3557] shadow-md border border-[#D4E6F9] hover:bg-[#EAF4FF]"
          >
            <Crosshair className="h-3.5 w-3.5 text-[#168BFF]" />
            <span className="mt-0.5 text-[8.5px] font-medium leading-none">重新定位</span>
          </button>
        </div>

        {locateTip && (
          <div className="absolute left-3 bottom-2.5 rounded-full bg-[#0A2548]/85 px-3 py-1 text-[11px] text-white backdrop-blur-md">
            {locateTip}
          </div>
        )}
      </div>

      {/* 离我最近的网点列表（复刻参考图 2 白色卡片） */}
      <div className="flex-1 space-y-3 px-4 pt-3.5 pb-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[15.5px] font-bold text-[#091E3A]">
            离我最近的网点 ({filteredStores.length})
          </h3>
          <span className="text-[11px] text-[#6685A5]">演示网点数据</span>
        </div>

        {filteredStores.length === 0 ? (
          <div className="light-card rounded-2xl p-5 text-center text-[13px] text-[#4E6E8E]">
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
                      ? 'bg-white border-2 border-[#39A9FF] shadow-[0_10px_26px_-10px_rgba(22,139,255,0.28)]'
                      : 'light-card hover:border-[#94CEFA]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[15px] font-bold text-[#081D38] leading-snug">
                      {store.name}
                    </h4>
                    <span className="font-mono-num text-[14px] font-bold text-[#0A1F3C] shrink-0">
                      {store.distance}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {store.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-[#EDF3F9] px-2 py-0.5 text-[11px] font-medium text-[#4D6B8A]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="mt-2.5 flex items-end justify-between gap-2">
                    <div className="min-w-0 space-y-0.5 text-[12px] text-[#496786]">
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
                        className="light-blue-cta inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold"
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
                        className="inline-flex h-8 items-center gap-1 rounded-full bg-[#EBF4FE] px-3 text-[12px] font-semibold text-[#1E6CC7] hover:bg-[#DDEEFF]"
                      >
                        <Phone className="h-3 w-3" />
                        <span>电话</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* AI 推荐门店淡蓝横幅（复刻参考图 2） */}
        <section
          className="relative flex items-center gap-3 overflow-hidden rounded-2xl border border-[#BBDDFB] p-3.5 shadow-[0_10px_24px_-12px_rgba(22,139,255,0.25)]"
          style={{
            background: 'linear-gradient(125deg, #D8EEFF 0%, #F0F8FF 52%, #E2F2FF 100%)',
          }}
        >
          <img
            src="/assets/extracted/ai_spirit_light.jpg"
            alt="AI 水精灵"
            referrerPolicy="no-referrer"
            className="h-14 w-14 shrink-0 object-contain mix-blend-multiply select-none"
          />
          <div className="min-w-0 flex-1">
            <h4 className="text-[14.5px] font-extrabold text-[#081D38]">不知道去哪家门店？</h4>
            <p className="mt-0.5 text-[11.5px] leading-snug text-[#46688A]">
              让我帮你推荐更合适的体验与服务网点。
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenAI('plan')}
            className="light-blue-cta inline-flex h-8.5 shrink-0 items-center gap-1 rounded-full px-3 text-[12px] font-semibold"
          >
            <span>AI 帮我推荐</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>

      {/* 底部双圆角大按钮（复刻参考图 2：联系人工客服 | 预约到店 ->） */}
      <div className="sticky bottom-0 z-30 grid grid-cols-2 gap-3 border-t border-[#D3E5F8] bg-white/92 px-4 pt-3 pb-safe backdrop-blur-xl">
        <button
          type="button"
          onClick={() => onBookStore('联系沁园人工客服咨询附近体验店')}
          className="flex h-11 items-center justify-center rounded-full border border-[#8EBCE6] bg-white text-[14px] font-semibold text-[#153D6E] hover:bg-[#F2F8FF] active:scale-95 transition-all"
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
          className="light-blue-cta flex h-11 items-center justify-center gap-1.5 rounded-full text-[14px] font-semibold transition-transform"
        >
          <span>预约到店</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
