import { useRef, useState } from 'react';
import { motion, MotionConfig } from 'motion/react';
import { ArrowsHorizontalIcon } from '@phosphor-icons/react';
import { useTranslations, type Locale } from '../../i18n/utils';

interface Props {
  lang: Locale;
}

export default function BeforeAfterSlider({ lang }: Props) {
  const t = useTranslations(lang);
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const dragging = useRef(false);

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    dragging.current = true;
    (e.target as Element).setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    updateFromClientX(e.clientX);
  };

  const handlePointerUp = () => {
    dragging.current = false;
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 10 : 5;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      setPosition((p) => Math.max(0, p - step));
      e.preventDefault();
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      setPosition((p) => Math.min(100, p + step));
      e.preventDefault();
    } else if (e.key === 'Home') {
      setPosition(0);
      e.preventDefault();
    } else if (e.key === 'End') {
      setPosition(100);
      e.preventDefault();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative aspect-[848/565] w-full touch-none overflow-hidden rounded-[32px] select-none"
      >
        <img
          src={`${import.meta.env.BASE_URL}assets/images/before-after-slider.png`}
          alt={t.beforeAfter.altAfter}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
          draggable={false}
        />
        <div className="absolute top-4 right-4 rounded-full bg-sage px-3 py-1 text-xs font-medium tracking-[1.2px] text-ink uppercase">
          {t.beforeAfter.badgeAfter}
        </div>

        <div
          className="absolute inset-0 overflow-hidden"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <img
            src={`${import.meta.env.BASE_URL}assets/images/sonrisa-antes.png`}
            alt={t.beforeAfter.altBefore}
            className="pointer-events-none absolute inset-0 h-full w-full object-cover"
            draggable={false}
          />
          <div className="absolute top-4 left-4 rounded-full bg-ink/70 px-3 py-1 text-xs font-medium tracking-[1.2px] text-cream uppercase">
            {t.beforeAfter.badgeBefore}
          </div>
        </div>

        <div
          className="absolute inset-y-0 flex items-center justify-center"
          style={{ left: `${position}%` }}
        >
          <div className="h-full w-0.5 bg-cream/80 shadow-[0_1px_3px_rgba(0,0,0,0.1)]" />
          <motion.div
            whileTap={{ scale: 1.1 }}
            role="slider"
            tabIndex={0}
            aria-label={t.beforeAfter.sliderAriaLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            aria-valuetext={`${Math.round(position)}%`}
            onKeyDown={handleKeyDown}
            className="absolute flex size-11 items-center justify-center rounded-full border-[1.6px] border-cream bg-sage shadow-lg shadow-black/10 outline-offset-4 focus-visible:outline-2 focus-visible:outline-ink md:size-10"
          >
            <ArrowsHorizontalIcon weight="thin" size={22} className="text-ink" aria-hidden="true" />
          </motion.div>
        </div>
      </div>
    </MotionConfig>
  );
}
