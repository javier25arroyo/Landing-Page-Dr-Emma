import { motion, MotionConfig } from 'motion/react';
import heroPhoto from '../../assets/foto_principal.webp';
import logo from '../../assets/logo-02.png';
import { useTranslations, type Locale } from '../../i18n/utils';

interface Props {
  lang: Locale;
}

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (delay: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, delay, ease: 'easeOut' },
  }),
};

export default function Hero({ lang }: Props) {
  const t = useTranslations(lang);
  const stats = [
    { value: t.hero.statYearsValue, label: t.hero.statYearsLabel },
    { value: t.hero.statSmilesValue, label: t.hero.statSmilesLabel },
    { value: t.hero.statRatingValue, label: t.hero.statRatingLabel },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <section id="top" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-[1152px] grid-cols-1 items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
        <div>
          <motion.p
            initial="hidden"
            animate="show"
            custom={0}
            variants={fadeUp}
            className="flex items-center gap-3 text-sm tracking-[3.5px] text-sage-dark uppercase"
          >
            <span className="h-px w-8 bg-sage" />
            {t.hero.eyebrow}
          </motion.p>

          <motion.h1
            initial="hidden"
            animate="show"
            custom={0.1}
            variants={fadeUp}
            className="mt-5 font-display text-4xl leading-tight font-light text-ink sm:text-5xl lg:text-7xl lg:leading-[1.05]"
          >
            {t.hero.titleLine1}
            <br />
            {t.hero.titleLine2Pre} <span className="font-script text-sage-dark">{t.hero.titleLine2Script}</span>
          </motion.h1>

          <motion.p
            initial="hidden"
            animate="show"
            custom={0.2}
            variants={fadeUp}
            className="mt-6 max-w-md text-lg leading-relaxed text-ink-soft"
          >
            {t.hero.paragraph}
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={0.3}
            variants={fadeUp}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#cita"
              className="rounded-full bg-sage px-7 py-3.5 text-sm font-medium text-ink transition-opacity hover:opacity-90"
            >
              {t.hero.ctaPrimary}
            </a>
            <a
              href="#servicios"
              className="rounded-full border border-black/15 px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:bg-black/5"
            >
              {t.hero.ctaSecondary}
            </a>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            custom={0.4}
            variants={fadeUp}
            className="mt-12 flex flex-wrap gap-10"
          >
            {stats.map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-3xl text-sage-dark">{stat.value}</p>
                <p className="mt-1 text-xs tracking-[0.3px] text-ink-soft uppercase">
                  {stat.label}
                </p>
              </div>
            ))}
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
          className="relative"
        >
          <div className="absolute -top-6 right-10 h-40 w-40 rounded-full bg-sage/30 blur-3xl" />
          <div className="relative aspect-[9/10] w-full overflow-hidden rounded-[32px] bg-gradient-to-br from-sage/30 via-sand to-sage-dark/20">
            <img
              src={heroPhoto.src}
              alt={t.hero.imageAlt}
              width={heroPhoto.width}
              height={heroPhoto.height}
              fetchPriority="high"
              className="absolute inset-x-0 bottom-0 h-[94%] w-full object-contain object-bottom"
            />
          </div>

          <div className="absolute bottom-6 left-6 flex items-center gap-3 rounded-2xl border border-black/5 bg-cream px-5 py-4 shadow-lg shadow-black/10">
            <img src={logo.src} alt="" width={40} height={40} loading="lazy" decoding="async" className="h-10 w-10 object-contain" />
            <div>
              <p className="text-sm font-medium text-ink">{t.hero.cardName}</p>
              <p className="text-sm text-ink-soft">{t.hero.cardRole}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
    </MotionConfig>
  );
}
