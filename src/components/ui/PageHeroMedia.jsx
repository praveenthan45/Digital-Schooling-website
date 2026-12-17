import { PictureImage } from '@/components/ui/PictureImage';

export function PageHeroMedia({ webpSrc, fallbackSrc, alt }) {
  return (
    <div className="relative mx-auto w-full max-w-[420px] lg:col-span-5">
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[44%_56%_58%_42%/46%_40%_60%_54%] bg-[#38BDF8]/25 sm:-inset-4"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-2 -right-2 h-full w-full rounded-[38%_62%_50%_50%/52%_42%_58%_48%] bg-[#0EA5E9]/20"
      />
      <div className="relative overflow-hidden rounded-[28px] border-4 border-white bg-white shadow-[0_18px_40px_-12px_rgba(15,23,42,0.18)]">
        <PictureImage
          webpSrc={webpSrc}
          fallbackSrc={fallbackSrc}
          alt={alt}
          priority
          width={640}
          height={480}
          className="aspect-[4/3] w-full object-cover object-top"
        />
      </div>
    </div>
  );
}
