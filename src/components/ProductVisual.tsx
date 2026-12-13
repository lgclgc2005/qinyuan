import type { ProductVisualType } from '../types/water';

interface ProductVisualProps {
  type: ProductVisualType;
  size?: 'card' | 'detail';
  theme?: 'dark' | 'light';
}

const IMAGE_MAP_DARK: Record<ProductVisualType, string> = {
  'ro-flagship': '/assets/extracted/product_flagship_dark.jpg',
  'ro-compact': '/assets/extracted/prod_thumb_dark.jpg',
  'desktop-hot': '/assets/extracted/prod_desktop_light.jpg',
  prefilter: '/assets/extracted/prod_prefilter_light.jpg',
  'central-purifier': '/assets/extracted/home_cutaway_3d.jpg',
  'central-softener': '/assets/extracted/home_cutaway_3d.jpg',
};

const IMAGE_MAP_LIGHT: Record<ProductVisualType, string> = {
  'ro-flagship': '/assets/extracted/product_flagship_light.jpg',
  'ro-compact': '/assets/extracted/prod_ro_light.jpg',
  'desktop-hot': '/assets/extracted/prod_desktop_light.jpg',
  prefilter: '/assets/extracted/prod_prefilter_light.jpg',
  'central-purifier': '/assets/extracted/product_hero_trio.jpg',
  'central-softener': '/assets/extracted/product_hero_trio.jpg',
};

/**
 * 沁园高精 3D 产品实物渲染图（来自官方视觉参考素材）
 */
export function ProductVisual({
  type,
  size = 'card',
  theme = 'dark',
}: ProductVisualProps) {
  const src = theme === 'light' ? IMAGE_MAP_LIGHT[type] : IMAGE_MAP_DARK[type];
  const dims = size === 'detail' ? 'h-48 w-full' : 'h-24 w-24';

  return (
    <div
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-2xl ${
        theme === 'light'
          ? 'border border-[#CFE5FA] bg-gradient-to-b from-[#F4FAFF] to-[#E6F2FE]'
          : 'border border-[#78D2FF]/24 bg-[#061C3B]'
      } ${dims}`}
    >
      <img
        src={src}
        alt="沁园净水产品实物示意"
        referrerPolicy="no-referrer"
        className="h-full w-full object-cover"
      />
    </div>
  );
}
