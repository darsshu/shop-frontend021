import Image from 'next/image';
import type { CatalogProduct } from '@/lib/relexbond-catalog';

interface ProductPackVisualProps {
  product: CatalogProduct;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
  priority?: boolean;
}

/**
 * Renders the real studio product pack photograph inside an elevated,
 * ground-shadowed frame with smooth hover lift.
 */
export function ProductPackVisual({
  product,
  size = 'md',
  className = '',
  priority = false,
}: ProductPackVisualProps) {
  const sizeClass =
    size === 'xs'
      ? 'w-[74px] h-[96px]'
      : size === 'sm'
        ? 'w-[108px] h-[142px]'
        : size === 'lg'
          ? 'w-[250px] h-[320px] sm:w-[300px] sm:h-[380px]'
          : 'w-[180px] h-[220px] sm:w-[205px] sm:h-[245px]';

  const imgSizes =
    size === 'xs'
      ? '74px'
      : size === 'sm'
        ? '108px'
        : size === 'lg'
          ? '(max-width: 640px) 250px, 300px'
          : '205px';

  return (
    <div
      className={`relative flex items-center justify-center select-none ${sizeClass} ${className}`}
    >
      {/* Subtle studio ground shadow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/2 -translate-x-1/2 h-3.5 w-[72%] rounded-[100%] bg-black/18 blur-md transition-all duration-500 group-hover:w-[82%] group-hover:bg-black/26"
      />
      <Image
        src={product.packImage}
        alt={`${product.name} ${product.grade} ${product.packSize}`}
        fill
        priority={priority}
        sizes={imgSizes}
        className="object-contain drop-shadow-[0_14px_24px_rgba(10,10,10,0.2)]"
      />
    </div>
  );
}
