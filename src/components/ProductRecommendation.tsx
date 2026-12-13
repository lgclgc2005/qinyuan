import { ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { getProductById } from '../data/products';
import type { EntryIntent, ProductItem, ProductRecommendationItem } from '../types/water';
import { ProductDetailSheet } from './ProductDetailSheet';
import { ProductVisual } from './ProductVisual';

interface ProductRecommendationProps {
  recommendations: ProductRecommendationItem[];
  onBookProduct: (productName: string) => void;
  onOpenAI?: (intent?: EntryIntent) => void;
}

export function ProductRecommendation({
  recommendations,
  onBookProduct,
  onOpenAI,
}: ProductRecommendationProps) {
  const [activeProduct, setActiveProduct] = useState<{
    product: ProductItem;
    reason: string;
    matchTag: string;
  } | null>(null);

  const items = recommendations
    .map((rec) => {
      const product = getProductById(rec.productId);
      if (!product) return null;
      return { product, reason: rec.reason, matchTag: rec.matchTag };
    })
    .filter((x): x is { product: ProductItem; reason: string; matchTag: string } => x !== null);

  return (
    <section id="section-products" className="space-y-3" aria-label="推荐沁园产品">
      <div className="px-0.5">
        <h3 className="text-[15.5px] font-bold text-white">产品推荐 & 全屋可视化</h3>
        <p className="mt-0.5 text-[11.5px] text-[#8BB4D9]">
          演示产品资料库匹配结果 · 实际型号与参数以沁园官方为准
        </p>
      </div>

      <div className="space-y-3">
        {items.map(({ product, reason, matchTag }, idx) => (
          <article
            key={product.id}
            className="liquid-glass relative overflow-hidden rounded-2xl p-4 transition-colors hover:border-[#8CE7FF]/55"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-12 bottom-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7EE2FF]/65 to-transparent"
            />

            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-full border border-[#8CE7FF]/35 bg-[#0D3466]/80 px-2.5 py-0.5 text-[11px] font-medium text-[#CFE8FF]">
                {idx === 0 ? '核心推荐' : matchTag} · 演示配置
              </span>
              <span className="text-[11px] font-mono-num text-[#8BB4D9]">{product.priceRange}</span>
            </div>

            <div className="flex items-center gap-3.5">
              <ProductVisual type={product.visualType} size="card" theme="dark" />

              <div className="min-w-0 flex-1">
                <h4 className="text-[14.5px] font-bold leading-snug text-white">
                  {product.name}
                </h4>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-[#B9D6EE]">
                  {reason}
                </p>

                <button
                  type="button"
                  onClick={() => setActiveProduct({ product, reason, matchTag })}
                  className="icy-pill-glow mt-2.5 inline-flex h-8 shrink-0 items-center gap-1 whitespace-nowrap rounded-full px-3.5 text-[12px] font-bold transition-transform"
                >
                  <span>查看详情</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      <ProductDetailSheet
        product={activeProduct?.product ?? null}
        matchReason={activeProduct?.reason}
        matchTag={activeProduct?.matchTag}
        onClose={() => setActiveProduct(null)}
        onBookProduct={onBookProduct}
        onOpenAI={onOpenAI}
      />
    </section>
  );
}
