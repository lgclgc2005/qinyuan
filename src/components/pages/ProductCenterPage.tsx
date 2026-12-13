import { ArrowRight, ChevronRight, MessageCircle, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { QINYUAN_DEMO_PRODUCTS } from '../../data/products';
import type { EntryIntent, ProductItem } from '../../types/water';
import { ProductDetailSheet } from '../ProductDetailSheet';
import { ProductVisual } from '../ProductVisual';

interface ProductCenterPageProps {
  onOpenAI: (intent?: EntryIntent) => void;
  onBookProduct: (productName: string) => void;
}

type CategoryFilter = 'all' | 'terminal' | 'desktop' | 'prefilter' | 'central';

const CATEGORY_CARDS: Array<{
  id: Exclude<CategoryFilter, 'all'>;
  label: string;
  desc: string;
  thumb: string;
}> = [
  {
    id: 'terminal',
    label: '厨下净水器',
    desc: '家庭直饮与厨房烹饪',
    thumb: '/assets/extracted/prod_ro_light.jpg',
  },
  {
    id: 'desktop',
    label: '台式净饮机',
    desc: '免安装多温即热直饮',
    thumb: '/assets/extracted/prod_desktop_light.jpg',
  },
  {
    id: 'prefilter',
    label: '前置过滤器',
    desc: '入户总管首道防护',
    thumb: '/assets/extracted/prod_prefilter_light.jpg',
  },
  {
    id: 'central',
    label: '中央净水设备',
    desc: '全屋生活净水与软水',
    thumb: '/assets/extracted/product_hero_trio.jpg',
  },
];

export function ProductCenterPage({
  onOpenAI,
  onBookProduct,
}: ProductCenterPageProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  const flagshipProduct = QINYUAN_DEMO_PRODUCTS[0];

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return QINYUAN_DEMO_PRODUCTS.filter((item) => {
      const matchCategory =
        category === 'all'
          ? true
          : category === 'central'
            ? item.category === 'central-purifier' || item.category === 'central-softener'
            : item.category === category;

      if (!matchCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.categoryLabel.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.suitableScenes.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  return (
    <div className="flex flex-col pb-7 text-[#0B1F3A]">
      {/* 顶部明亮纯净 Hero（复刻参考图 10：纯净冰雪白蓝背景 + 3D 净水产品家族图） */}
      <section className="relative pt-4 pb-1 text-center">
        <p className="text-[13px] font-medium tracking-[0.14em] text-[#456D94]">
          智慧好水，从选择开始
        </p>
        <h2 className="mt-1 px-4 text-[22px] font-extrabold tracking-tight text-[#081D38]">
          覆盖家庭多场景的智慧净水产品生态
        </h2>

        {/* 3D 三机水花主视觉 */}
        <div className="relative mt-2 overflow-hidden">
          <img
            src="/assets/extracted/product_hero_trio.jpg"
            alt="沁园智慧净水产品家族"
            referrerPolicy="no-referrer"
            className="mx-auto block w-full h-auto select-none"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-5"
            style={{ background: 'linear-gradient(180deg, #ECF6FF 0%, transparent 100%)' }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-6"
            style={{ background: 'linear-gradient(0deg, #EEF7FF 0%, transparent 100%)' }}
          />
        </div>
      </section>

      <div className="space-y-4 px-4 pt-1">
        {/* 产品分类 2x2 白色卡片（复刻参考图 10） */}
        <section aria-label="产品分类" className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[16px] font-bold text-[#091E3A]">产品分类</h3>
            {category !== 'all' && (
              <button
                type="button"
                onClick={() => setCategory('all')}
                className="text-[12px] font-semibold text-[#168BFF] hover:underline"
              >
                查看全部产品
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORY_CARDS.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(active ? 'all' : cat.id)}
                  className={`flex items-center gap-2.5 rounded-2xl p-3 text-left transition-all active:scale-[0.98] ${
                    active
                      ? 'border-2 border-[#168BFF] bg-[#EAF5FF] shadow-[0_8px_20px_-8px_rgba(22,139,255,0.35)]'
                      : 'light-card hover:border-[#8CCCF9]'
                  }`}
                >
                  <img
                    src={cat.thumb}
                    alt={cat.label}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-xl object-cover border border-[#D4E7FA]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-bold text-[#091E3A] truncate">
                      {cat.label}
                    </div>
                    <div className="mt-0.5 text-[11px] text-[#5C7A99] truncate">{cat.desc}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#89A8C7]" />
                </button>
              );
            })}
          </div>
        </section>

        {/* AI 智能选购入口（复刻参考图 10：淡蓝晶莹背景 + 亮色水精灵 + 冰蓝描边按钮） */}
        <section aria-label="AI 智能选购入口" className="space-y-2">
          <h3 className="px-0.5 text-[16px] font-bold text-[#091E3A]">AI 智能选购入口</h3>

          <div
            className="relative overflow-hidden rounded-2xl border border-[#B8DCFA] p-4 shadow-[0_12px_28px_-12px_rgba(22,139,255,0.28)]"
            style={{
              background:
                'linear-gradient(125deg, #F8FCFF 0%, #E7F5FF 48%, #BBE3FF 100%)',
            }}
          >
            <img
              src="/assets/extracted/ai_spirit_light.jpg"
              alt="沁园 AI 水精灵"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute -right-2 top-1/2 h-[128px] w-[128px] -translate-y-1/2 object-contain mix-blend-multiply opacity-95 select-none"
            />
            <div className="relative z-10 max-w-[66%]">
              <h4 className="text-[16.5px] font-extrabold text-[#081D38]">
                不知道选哪款？让 AI 帮你
              </h4>
              <p className="mt-1 text-[12px] leading-relaxed text-[#46688A]">
                告诉我家庭人数、用水需求和预算，智能推荐适合的配置方案
              </p>
              <button
                type="button"
                onClick={() => onOpenAI('purifier')}
                className="light-icy-btn mt-3 inline-flex h-9 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition-transform"
              >
                <span>AI 帮我选购</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>

        {/* 年度旗舰主推大卡（复刻参考图 10） */}
        {category === 'all' && !query.trim() && (
          <section
            onClick={() => setActiveProduct(flagshipProduct)}
            className="light-card relative cursor-pointer overflow-hidden rounded-2xl p-4 transition-all hover:border-[#6EC2FB]"
          >
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <span className="inline-flex rounded-full bg-[#E3F3FF] px-2.5 py-0.5 text-[11px] font-semibold text-[#1270D6]">
                  年度旗舰 · 演示主推
                </span>
                <h4 className="mt-2 text-[16.5px] font-extrabold leading-snug text-[#081D38]">
                  {flagshipProduct.name}
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed text-[#4A6B8C]">
                  {flagshipProduct.tagline}
                </p>
                <p className="mt-1 text-[11.5px] text-[#6080A0]">
                  适用场景：{flagshipProduct.suitableFamily}
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveProduct(flagshipProduct);
                  }}
                  className="light-icy-btn mt-3 inline-flex h-8.5 items-center gap-1 rounded-full px-4 text-[12.5px] font-bold transition-transform"
                >
                  <span>查看详情</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>

              <img
                src="/assets/extracted/product_flagship_light.jpg"
                alt={flagshipProduct.name}
                referrerPolicy="no-referrer"
                className="h-34 w-28 shrink-0 rounded-xl object-cover border border-[#DCEBFB]"
              />
            </div>
          </section>
        )}

        {/* 紧凑亮色搜索框 */}
        <div className="flex items-center gap-2 rounded-full border border-[#BBD8F4] bg-white/90 px-3.5 h-10 shadow-xs focus-within:border-[#168BFF] transition-colors">
          <Search className="h-4 w-4 shrink-0 text-[#6A8AAC]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索厨下净水、台式、前置或中央软水…"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-[#0A1F3C] placeholder:text-[#7E9BB8] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="text-[#6A8AAC] hover:text-[#0A1F3C]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 演示产品库列表 */}
        <section className="space-y-2.5" aria-label="产品列表">
          <div className="flex items-center justify-between px-0.5 text-[12px] text-[#5B7A9A]">
            <span className="font-semibold text-[#0B2242]">
              {category === 'all'
                ? '全系列推荐（演示型号）'
                : `${CATEGORY_CARDS.find((c) => c.id === category)?.label}（${filteredProducts.length}）`}
            </span>
            <span>点击查看深海详情页</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="light-card rounded-2xl p-6 text-center">
              <p className="text-[14px] font-medium text-[#0A1F3C]">未找到匹配的净水设备</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                }}
                className="mt-2 text-[13px] font-semibold text-[#168BFF] underline underline-offset-4"
              >
                重置筛选条件
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredProducts.map((product) => (
                <article
                  key={product.id}
                  onClick={() => setActiveProduct(product)}
                  className="light-card flex cursor-pointer items-center gap-3 rounded-2xl p-3.5 transition-all hover:border-[#7AC4FA] active:scale-[0.99]"
                >
                  <ProductVisual type={product.visualType} size="card" theme="light" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[11px] font-semibold text-[#168BFF]">
                      {product.categoryLabel}
                    </div>
                    <h4 className="mt-0.5 text-[14.5px] font-bold leading-snug text-[#081D38]">
                      {product.name}
                    </h4>
                    <p className="mt-0.5 line-clamp-1 text-[12px] text-[#537494]">
                      {product.tagline}
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="font-mono-num text-[12px] font-semibold text-[#2E5782]">
                        {product.priceRange}
                      </span>
                      <span className="light-icy-btn inline-flex h-7 items-center gap-0.5 rounded-full px-3 text-[11.5px] font-bold">
                        查看详情
                        <ArrowRight className="h-3 w-3" />
                      </span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 底部轻提示条（复刻参考图 10 底部） */}
        <button
          type="button"
          onClick={() => onOpenAI('purifier')}
          className="flex w-full items-center justify-center gap-1.5 rounded-full bg-white/75 border border-[#C6E1FA] py-2.5 text-[12.5px] font-medium text-[#2E547A] hover:bg-white transition-colors"
        >
          <MessageCircle className="h-4 w-4 text-[#168BFF]" />
          <span>AI 智能顾问 · 随时解答用水选型疑问</span>
        </button>
      </div>

      {/* 深海科技全屏产品详情抽屉（复刻参考图 8） */}
      <ProductDetailSheet
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onBookProduct={onBookProduct}
        onOpenAI={onOpenAI}
      />
    </div>
  );
}
