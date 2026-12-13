import {
  ArrowRight,
  ChevronRight,
  Droplets,
  Filter,
  Flame,
  Layers,
  MessageCircle,
  Search,
  X,
} from 'lucide-react';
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
  icon: typeof Droplets;
}> = [
  {
    id: 'terminal',
    label: '厨下净水器',
    desc: '家庭直饮与厨房烹饪',
    icon: Droplets,
  },
  {
    id: 'desktop',
    label: '台式净饮机',
    desc: '免安装多温即热直饮',
    icon: Flame,
  },
  {
    id: 'prefilter',
    label: '前置过滤器',
    desc: '入户总管首道防护',
    icon: Filter,
  },
  {
    id: 'central',
    label: '中央净水设备',
    desc: '全屋生活净水与软水',
    icon: Layers,
  },
];

export function ProductCenterPage({
  onOpenAI,
  onBookProduct,
}: ProductCenterPageProps) {
  const [category, setCategory] = useState<CategoryFilter>('all');
  const [query, setQuery] = useState('');
  const [activeProduct, setActiveProduct] = useState<ProductItem | null>(null);

  const flagshipProduct =
    QINYUAN_DEMO_PRODUCTS.find((p) => p.id === 'qy-demo-ro-flagship') ?? QINYUAN_DEMO_PRODUCTS[0];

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
    <div className="flex flex-col pb-7 text-white">
      {/* 顶部深海科技蓝产品生态 Hero */}
      <section className="relative min-h-[235px] overflow-hidden bg-[#051833] flex items-center">
        <img
          src="/assets/extracted/product_flagship_dark.jpg"
          alt="沁园智慧净水产品生态"
          referrerPolicy="no-referrer"
          className="absolute right-0 top-0 h-full w-[78%] object-cover object-center select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #051833 0%, #051833 32%, rgba(5,24,51,0.78) 54%, rgba(5,24,51,0.12) 84%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-16"
          style={{ background: 'linear-gradient(0deg, #051936 0%, transparent 100%)' }}
        />

        <div className="relative z-10 w-full px-4 py-6">
          <span className="inline-flex rounded-full border border-[#8CE7FF]/35 bg-[#0A2C56]/80 px-3 py-1 text-[11px] font-medium text-[#CFE8FF] backdrop-blur-md">
            智慧好水 · 从选择开始
          </span>
          <h2 className="mt-2.5 max-w-[230px] text-[23px] font-extrabold leading-snug tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.65)]">
            覆盖家庭多场景的
            <br />
            智慧净水产品生态
          </h2>
          <p className="mt-1.5 max-w-[215px] text-[12px] leading-relaxed text-[#B9D6EE]">
            演示产品资料库，点击任意设备查看过滤结构与安装说明
          </p>
        </div>
      </section>

      <div className="space-y-4 px-4 pt-2">
        {/* 产品分类 2x2 深海液态玻璃卡片 */}
        <section aria-label="产品分类" className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-[15.5px] font-bold text-white">产品分类</h3>
            {category !== 'all' && (
              <button
                type="button"
                onClick={() => setCategory('all')}
                className="text-[12px] font-semibold text-[#7EE2FF] hover:text-white"
              >
                查看全部产品
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {CATEGORY_CARDS.map((cat) => {
              const Icon = cat.icon;
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(active ? 'all' : cat.id)}
                  className={`flex min-h-[68px] items-center gap-2.5 rounded-2xl p-3 text-left transition-all active:scale-[0.98] ${
                    active
                      ? 'liquid-glass-active text-white'
                      : 'liquid-glass text-white hover:border-[#8CE7FF]/55'
                  }`}
                >
                  <div
                    className={`flex h-9.5 w-9.5 shrink-0 items-center justify-center rounded-xl border ${
                      active
                        ? 'border-white/55 bg-white/20 text-white'
                        : 'border-[#7EE2FF]/32 bg-[#168BFF]/22 text-[#7EE2FF]'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-bold text-white truncate">{cat.label}</div>
                    <div className="mt-0.5 text-[10.5px] text-[#9AC9EC] truncate">{cat.desc}</div>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[#7FA6CB]" />
                </button>
              );
            })}
          </div>
        </section>

        {/* AI 智能选购入口（深海蓝玻璃发光卡 + 3D AI 水精灵） */}
        <section aria-label="AI 智能选购入口" className="space-y-2">
          <h3 className="px-0.5 text-[15.5px] font-bold text-white">AI 智能选购入口</h3>

          <div className="liquid-glass relative overflow-hidden rounded-2xl p-4">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-10 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/75 to-transparent"
            />
            <img
              src="/assets/extracted/ai_spirit_orb.jpg"
              alt="沁园 AI 水精灵"
              referrerPolicy="no-referrer"
              className="pointer-events-none absolute -right-2 top-1/2 h-[126px] w-[126px] -translate-y-1/2 rounded-full object-cover opacity-95 select-none"
              style={{
                maskImage: 'radial-gradient(circle, black 54%, transparent 76%)',
                WebkitMaskImage: 'radial-gradient(circle, black 54%, transparent 76%)',
              }}
            />
            <div className="relative z-10 max-w-[68%]">
              <h4 className="text-[16px] font-bold text-white">不知道选哪款？让 AI 帮你</h4>
              <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                告诉我家庭人数、用水需求和预算，智能推荐适合的配置方案
              </p>
              <button
                type="button"
                onClick={() => onOpenAI('purifier')}
                className="icy-pill-glow mt-3 inline-flex h-8.5 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold transition-transform"
              >
                <span>AI 帮我选购</span>
                <ArrowRight className="h-3.5 w-3.5 shrink-0" />
              </button>
            </div>
          </div>
        </section>

        {/* 年度旗舰主推大卡（深海玻璃质感） */}
        {category === 'all' && !query.trim() && (
          <section
            onClick={() => setActiveProduct(flagshipProduct)}
            className="liquid-glass relative cursor-pointer overflow-hidden rounded-2xl p-4 transition-all hover:border-[#8CE7FF]/60"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/65 to-transparent"
            />
            <div className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <span className="inline-flex rounded-full border border-[#7EE2FF]/35 bg-[#0D3466]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#9EEBFF]">
                  年度旗舰 · 演示主推
                </span>
                <h4 className="mt-2 text-[16px] font-bold leading-snug text-white">
                  {flagshipProduct.name}
                </h4>
                <p className="mt-1 text-[12px] leading-relaxed text-[#B9D6EE]">
                  {flagshipProduct.tagline}
                </p>
                <p className="mt-1 text-[11.5px] text-[#8BB4D9]">
                  适用场景：{flagshipProduct.suitableFamily}
                </p>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setActiveProduct(flagshipProduct);
                  }}
                  className="icy-pill-glow mt-3 inline-flex h-8.5 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-4 text-[12.5px] font-bold transition-transform"
                >
                  <span>查看详情</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>

              <img
                src="/assets/extracted/product_flagship_dark.jpg"
                alt={flagshipProduct.name}
                referrerPolicy="no-referrer"
                className="h-32 w-28 shrink-0 rounded-xl object-cover border border-[#78D2FF]/26"
              />
            </div>
          </section>
        )}

        {/* 深海玻璃搜索框 */}
        <div className="dark-pill-glass flex h-10.5 items-center gap-2 rounded-full px-4 focus-within:border-[#8CE7FF]/70 transition-colors">
          <Search className="h-4 w-4 shrink-0 text-[#7EE2FF]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索厨下净水、台式、前置或中央软水…"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-white placeholder:text-[#86ACD0] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="清空搜索"
              className="text-[#9AC9EC] hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 演示产品库列表 */}
        <section className="space-y-2.5" aria-label="产品列表">
          <div className="flex items-center justify-between px-0.5 text-[12px] text-[#9AC9EC]">
            <span className="font-semibold text-white">
              {category === 'all'
                ? '全系列推荐（演示型号）'
                : `${CATEGORY_CARDS.find((c) => c.id === category)?.label}（${filteredProducts.length}）`}
            </span>
            <span>点击查看详情</span>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="liquid-glass rounded-2xl p-6 text-center">
              <p className="text-[14px] font-medium text-white">未找到匹配的净水设备</p>
              <button
                type="button"
                onClick={() => {
                  setCategory('all');
                  setQuery('');
                }}
                className="mt-2 text-[13px] font-semibold text-[#7EE2FF] underline underline-offset-4"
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
                  className="liquid-glass cursor-pointer rounded-2xl p-3.5 transition-all hover:border-[#8CE7FF]/55 active:scale-[0.99]"
                >
                  <div className="flex items-center gap-3.5">
                    <ProductVisual type={product.visualType} size="card" theme="dark" />
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold text-[#7EE2FF]">
                        {product.categoryLabel}
                      </div>
                      <h4 className="mt-0.5 text-[14.5px] font-bold leading-snug text-white">
                        {product.name}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#B9D6EE]">
                        {product.tagline}
                      </p>
                    </div>
                  </div>

                  {/* 底部整宽栏：左侧参考价单行显示，右侧查看详情永不换行 */}
                  <div className="mt-3 flex items-center justify-between gap-3 border-t border-white/10 pt-2.5">
                    <span className="min-w-0 flex-1 truncate font-mono-num text-[11.5px] font-medium text-[#9AC9EC]">
                      {product.priceRange}
                    </span>
                    <span className="icy-pill-glow inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-[12px] font-bold">
                      <span>查看详情</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* 底部 AI 顾问入口条 */}
        <button
          type="button"
          onClick={() => onOpenAI('purifier')}
          className="dark-pill-glass flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-[12.5px] font-medium text-[#CFE8FF] hover:border-[#8CE7FF]/55 hover:text-white transition-colors"
        >
          <MessageCircle className="h-4 w-4 text-[#7EE2FF]" />
          <span>AI 智能顾问 · 随时解答用水选型疑问</span>
        </button>
      </div>

      {/* 深海科技全屏产品详情抽屉 */}
      <ProductDetailSheet
        product={activeProduct}
        onClose={() => setActiveProduct(null)}
        onBookProduct={onBookProduct}
        onOpenAI={onOpenAI}
      />
    </div>
  );
}
