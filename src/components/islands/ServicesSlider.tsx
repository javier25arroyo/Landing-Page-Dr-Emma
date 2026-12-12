import { useRef, useState } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import { useTranslations, type Locale } from '../../i18n/utils';
import { activeIndex, stepIndex } from '../../lib/slider';

interface Props {
  lang: Locale;
}

const arrow =
  'flex size-11 items-center justify-center rounded-full border border-sage-dark/30 text-ink transition-colors not-aria-disabled:hover:bg-sage focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink aria-disabled:opacity-40';

// Slides are narrower than the track on mobile so the next one peeks in; one step is one slide, not the track.
const slideWidth = (track: HTMLElement) => track.firstElementChild?.clientWidth ?? track.clientWidth;

export default function ServicesSlider({ lang }: Props) {
  const t = useTranslations(lang);
  const { list } = t.services;
  const trackRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: i * slideWidth(track), behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  // Read the real scroll position, not `index`: the scroll event that updates it can lag behind a click.
  const current = () => {
    const track = trackRef.current;
    return track ? activeIndex(track.scrollLeft, slideWidth(track), list.length) : 0;
  };

  const step = (direction: 1 | -1) => goTo(stepIndex(current(), direction, list.length));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    const target =
      e.key === 'ArrowRight' ? stepIndex(current(), 1, list.length)
      : e.key === 'ArrowLeft' ? stepIndex(current(), -1, list.length)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? list.length - 1
      : null;
    if (target === null) return;
    e.preventDefault();
    goTo(target);
  };

  return (
    <div>
      {/* Each slide carries its own 16px left inset (track pulled back by -ml-4): the next slide's text never sits at the clipped edge, where it was bleeding in. */}
      <div className="overflow-hidden border-y border-black/10 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-sage-dark">
      <div
        ref={trackRef}
        role="group"
        aria-roledescription="carousel"
        aria-label={t.services.heading}
        tabIndex={0}
        onScroll={(e) =>
          setIndex(activeIndex(e.currentTarget.scrollLeft, slideWidth(e.currentTarget), list.length))
        }
        onKeyDown={handleKeyDown}
        className="-ml-4 flex snap-x snap-mandatory overflow-x-auto overscroll-x-contain [mask-image:linear-gradient(to_right,black_84%,transparent)] lg:[mask-image:none] [scrollbar-width:none] focus-visible:outline-none [&::-webkit-scrollbar]:hidden"
      >
        {list.map((service, i) => (
          <div
            key={service.n}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} / ${list.length}`}
            className="w-[86%] shrink-0 snap-start py-12 pl-4 lg:w-full lg:flex lg:items-baseline lg:justify-center lg:gap-16 lg:py-16"
          >
            <p aria-hidden="true" className="font-display text-6xl font-light text-sage-dark lg:w-44 lg:text-8xl">
              {service.n}
            </p>
            <div className="mt-4 max-w-xl lg:mt-0">
              <h3 className="font-display text-3xl leading-tight font-light text-ink lg:text-5xl">{service.title}</h3>
              <p className="mt-4 text-lg leading-relaxed text-ink-soft">{service.text}</p>
            </div>
          </div>
        ))}
      </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-4">
        <button type="button" onClick={() => step(-1)} aria-disabled={index === 0} aria-label={t.services.prev} className={arrow}>
          <CaretLeftIcon weight="thin" size={20} aria-hidden="true" />
        </button>

        <div className="flex items-center">
          {list.map((service, i) => (
            <button
              key={service.n}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`${t.services.goTo}: ${service.title}`}
              aria-current={i === index}
              className="group flex h-11 w-8 items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-[-4px] focus-visible:outline-ink"
            >
              <span
                className={`size-2.5 rounded-full transition-colors ${i === index ? 'bg-sage-dark' : 'bg-sage-dark/25 group-hover:bg-sage-dark/50'}`}
              />
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-disabled={index === list.length - 1}
          aria-label={t.services.next}
          className={arrow}
        >
          <CaretRightIcon weight="thin" size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
