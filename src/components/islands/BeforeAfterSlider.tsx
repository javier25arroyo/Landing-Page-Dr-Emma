import { useEffect, useRef, useState } from 'react';
import { ArrowsHorizontalIcon, CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { useTranslations, type Locale } from '../../i18n/utils';

interface Photo {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

interface Case {
  slug: string;
  label: string;
  antes: Photo;
  despues: Photo;
}

interface Props {
  lang: Locale;
  cases: Case[];
}

const SIZES = '(min-width: 896px) 896px, 100vw';

export default function BeforeAfterSlider({ lang, cases }: Props) {
  const t = useTranslations(lang);
  const containerRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const [index, setIndex] = useState(0);
  const dragging = useRef(false);

  const current = cases[index];

  // Warm only the neighbouring cases, and only once the browser is idle.
  // Preloading all eight fought for bandwidth with the pair actually on
  // screen, which got worse once the srcset gained the retina widths.
  useEffect(() => {
    if (cases.length < 2) return;
    const neighbours = new Set([
      (index + 1) % cases.length,
      (index - 1 + cases.length) % cases.length,
    ]);
    neighbours.delete(index);

    const warm = () => {
      for (const i of neighbours) {
        for (const photo of [cases[i].antes, cases[i].despues]) {
          const img = new Image();
          img.sizes = SIZES;
          img.srcset = photo.srcSet;
          img.src = photo.src;
        }
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(warm, { timeout: 2000 });
      return () => window.cancelIdleCallback?.(handle);
    }
    const timer = window.setTimeout(warm, 500);
    return () => window.clearTimeout(timer);
  }, [cases, index]);

  const goTo = (i: number) => {
    setIndex((i + cases.length) % cases.length);
    setPosition(50);
  };

  const updateFromClientX = (clientX: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setPosition(Math.min(100, Math.max(0, pct)));
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragging.current) return;
    updateFromClientX(e.clientX);
  };

  // pointercancel fires when the browser takes a vertical touch gesture to scroll the page.
  const stopDragging = () => {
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
    <>
      {/* touch-pan-y: a vertical swipe over the photo still scrolls the page; only the handle claims every touch. */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={stopDragging}
        onPointerCancel={stopDragging}
        onLostPointerCapture={stopDragging}
        className="relative aspect-[7/3] w-full touch-pan-y overflow-hidden rounded-[32px] bg-ink/5 select-none"
      >
        <img
          key={`${current.slug}-despues`}
          src={current.despues.src}
          srcSet={current.despues.srcSet}
          sizes={SIZES}
          width={current.despues.width}
          height={current.despues.height}
          alt={`${t.beforeAfter.altAfter} — ${current.label}`}
          loading="lazy"
          decoding="async"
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
            key={`${current.slug}-antes`}
            src={current.antes.src}
            srcSet={current.antes.srcSet}
            sizes={SIZES}
            width={current.antes.width}
            height={current.antes.height}
            alt={`${t.beforeAfter.altBefore} — ${current.label}`}
            loading="lazy"
            decoding="async"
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
          <div
            role="slider"
            tabIndex={0}
            aria-label={t.beforeAfter.sliderAriaLabel}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(position)}
            aria-valuetext={`${Math.round(position)}%`}
            onKeyDown={handleKeyDown}
            className="absolute flex size-11 touch-none items-center justify-center rounded-full border-[1.6px] border-cream bg-sage shadow-lg shadow-black/10 outline-offset-4 transition-transform focus-visible:outline-2 focus-visible:outline-ink active:scale-110 motion-reduce:transition-none md:size-10"
          >
            <ArrowsHorizontalIcon weight="thin" size={22} className="text-ink" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => goTo(index - 1)}
          aria-label={t.beforeAfter.prevCase}
          className="flex size-10 items-center justify-center rounded-full border border-sage-dark/30 text-ink transition-colors hover:bg-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <CaretLeftIcon weight="thin" size={20} aria-hidden="true" />
        </button>

        <p aria-live="polite" className="min-w-44 text-center text-sm tracking-[1.2px] text-ink-soft uppercase">
          {current.label}
        </p>

        <button
          type="button"
          onClick={() => goTo(index + 1)}
          aria-label={t.beforeAfter.nextCase}
          className="flex size-10 items-center justify-center rounded-full border border-sage-dark/30 text-ink transition-colors hover:bg-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          <CaretRightIcon weight="thin" size={20} aria-hidden="true" />
        </button>
      </div>

      <div className="mt-2 flex items-center justify-center">
        {cases.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => goTo(i)}
            aria-label={`${t.beforeAfter.goToCase}: ${c.label}`}
            aria-current={i === index}
            className="group flex h-11 w-8 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink"
          >
            <span
              className={`size-2.5 rounded-full transition-colors ${i === index ? 'bg-sage-dark' : 'bg-sage-dark/25 group-hover:bg-sage-dark/50'}`}
            />
          </button>
        ))}
      </div>
    </>
  );
}
