'use client';

import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { openChristmasModal, openThanksgivingModal } from './ChristmasModal';

export { openChristmasModal, openThanksgivingModal };

export default function ChristmasCorner() {
  const pathname = usePathname();
  if (pathname?.startsWith('/happy-christmas')) return null;

  return (
    <button
      type="button"
      onClick={openChristmasModal}
      aria-label="Open Christmas greeting"
      className="fixed bottom-4 right-2 z-[9998] w-[130px] appearance-none border-0 bg-transparent p-0 shadow-none transition-transform duration-300 hover:scale-[1.05] active:scale-[0.98] cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/70 max-md:bottom-[88px] max-md:right-1 max-md:w-[110px] sm:bottom-6 sm:right-4 sm:w-[150px]"
    >
      <picture>
        <Image
          src="/images/banner/christmas-corner.png"
          alt="Merry Christmas and Happy New Year greeting from PrismaTech"
          width={1024}
          height={1024}
          unoptimized
          className="block h-auto w-full rounded-2xl bg-transparent object-contain drop-shadow-[0_8px_18px_rgba(0,0,0,0.45)]"
          style={{ backgroundColor: 'transparent' }}
          priority={false}
        />
      </picture>
    </button>
  );
}
