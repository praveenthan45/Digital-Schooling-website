import brandLogoPng from '@/assets/images/brand-logo-opt.png';
import brandLogoWebp from '@/assets/images/brand-logo.webp';
import brandLogoInversePng from '@/assets/images/brand-logo-inverse.png';
import brandLogoInverseWebp from '@/assets/images/brand-logo-inverse.webp';
import { brandConfig } from '@/config/brand.config';
import { cn } from '@/utils/cn';

export function BrandLogo({ showSubtext = true, compact = false, inverse = false }) {
  const webpSrc = inverse ? brandLogoInverseWebp : brandLogoWebp;
  const pngSrc = inverse ? brandLogoInversePng : brandLogoPng;

  return (
    <div className="inline-flex items-center gap-2.5 sm:gap-3 select-none">
      <picture className="shrink-0">
        <source srcSet={webpSrc} type="image/webp" />
        <img
          src={pngSrc}
          alt={`${brandConfig.name} Logo`}
          width="64"
          height="44"
          decoding="async"
          className="h-10 w-auto object-contain sm:h-11"
        />
      </picture>
      <div className="flex flex-col leading-tight">
        <span
          className={cn(
            'font-display text-base font-bold tracking-tight sm:text-lg',
            inverse ? 'text-white' : 'text-foreground'
          )}
        >
          {compact ? brandConfig.shortName : brandConfig.name}
        </span>
        {showSubtext && (
          <span
            className={cn(
              'hidden text-[11px] font-medium sm:block',
              inverse ? 'text-slate-300' : 'text-muted-foreground'
            )}
          >
            LKG – Class 12 • Tamil Nadu Samacheer Kalvi
          </span>
        )}
      </div>
    </div>
  );
}
