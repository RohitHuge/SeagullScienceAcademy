import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { TOPPERS_2026, TOPPER_STREAMS, cld, cldPortrait } from '../data/toppers2026';
import CountUp from './ui/countup';
import BannerLightbox from './BannerLightbox';

const ROTATE_MS = 5000;

const topScore = Math.max(
  ...TOPPERS_2026.map((t) => parseFloat(t.score)).filter((n) => !Number.isNaN(n))
);
const healthCount = TOPPERS_2026.filter((t) => t.stream !== 'Engineering').length;

function Stat({ value, label }) {
  return (
    <div className="flex flex-col items-center px-3 py-4 sm:py-5 rounded-2xl bg-white shadow-md border-b-4 border-gold">
      <div className="text-3xl sm:text-4xl font-black text-grape font-numeric">
        <CountUp to={value} duration={1.6} />
      </div>
      <div className="mt-1 text-xs sm:text-sm text-jet/70 text-center font-semibold">
        {label}
      </div>
    </div>
  );
}

export default function HallOfFame2026() {
  const reduceMotion = useReducedMotion();
  const [filter, setFilter] = useState('All');
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const trackRef = useRef(null);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(min-width: 1024px)').matches
  );

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Warm the cache so banners never flash blank when swapping
  useEffect(() => {
    TOPPERS_2026.forEach((t) => {
      [900, 1200].forEach((w) => {
        const img = new Image();
        img.src = cld(t.banner, w);
      });
    });
  }, []);

  const list = useMemo(
    () => (filter === 'All' ? TOPPERS_2026 : TOPPERS_2026.filter((t) => t.stream === filter)),
    [filter]
  );
  const current = list[Math.min(active, list.length - 1)];

  const changeFilter = (f) => {
    setFilter(f);
    setActive(0);
    if (trackRef.current) trackRef.current.scrollTo({ left: 0 });
  };

  // Desktop auto-rotate (pauses on hover/focus, when lightbox is open, or reduced motion)
  useEffect(() => {
    if (!isDesktop || paused || lightbox !== null || reduceMotion || list.length < 2) return undefined;
    const id = setInterval(() => setActive((i) => (i + 1) % list.length), ROTATE_MS);
    return () => clearInterval(id);
  }, [isDesktop, paused, lightbox, reduceMotion, list.length]);

  // Mobile: keep dots in sync with swipe position
  const onTrackScroll = (e) => {
    const el = e.currentTarget;
    const slide = el.firstElementChild;
    if (!slide) return;
    const step = slide.getBoundingClientRect().width + 12;
    const i = Math.round(el.scrollLeft / step);
    if (i !== active && i < list.length) setActive(i);
  };

  const goMobile = (i) => {
    setActive(i);
    const el = trackRef.current;
    const slide = el?.children[i];
    if (slide) el.scrollTo({ left: slide.offsetLeft - el.offsetLeft - 16, behavior: 'smooth' });
  };

  return (
    <section id="hall-of-fame" className="py-16 sm:py-20 bg-gradient-to-b from-white to-african_violet/10 relative overflow-hidden" aria-labelledby="hof-title">
      <div className="absolute top-10 right-8 w-24 h-24 bg-gold/20 rounded-full blur-xl pointer-events-none" />
      <div className="absolute bottom-16 left-6 w-28 h-28 bg-african_violet/20 rounded-full blur-xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Heading */}
        <div className="text-center mb-8 sm:mb-10">
          <span className="inline-block mb-3 px-4 py-1 rounded-full bg-gold text-eminence text-xs sm:text-sm font-bold tracking-wide uppercase">
            Class of 2026
          </span>
          <h2 id="hof-title" className="font-display font-black text-4xl sm:text-5xl lg:text-6xl text-eminence mb-3">
            Hall of Fame
          </h2>
          <p className="text-base sm:text-xl text-jet/70 max-w-2xl mx-auto">
            Our newest toppers — celebrated at this year's prize distribution ceremony
          </p>
        </div>

        {/* Stats strip */}
        <div className="grid grid-cols-3 gap-3 sm:gap-6 max-w-3xl mx-auto mb-8 sm:mb-10">
          <Stat value={TOPPERS_2026.length} label="Toppers Celebrated" />
          <Stat value={topScore} label="Top MHT-CET Score" />
          <Stat value={healthCount} label="Medical & Nursing Selections" />
        </div>

        {/* Filter chips */}
        <div className="flex flex-wrap justify-center gap-2 mb-8" role="tablist" aria-label="Filter toppers by stream">
          {TOPPER_STREAMS.map((s) => (
            <button
              key={s}
              role="tab"
              aria-selected={filter === s}
              onClick={() => changeFilter(s)}
              className={`min-h-[44px] sm:min-h-0 px-4 py-2 rounded-full text-sm font-semibold transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-african_violet ${
                filter === s ? 'bg-grape text-white shadow-md' : 'bg-white text-eminence border border-african_violet/50 hover:bg-african_violet/20'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Desktop: featured banner + filmstrip */}
        <div
          className="hidden lg:grid grid-cols-[minmax(0,1fr)_340px] gap-8 items-start"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <div className="relative mx-auto w-full max-w-[640px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.button
                key={current.id}
                type="button"
                onClick={() => setLightbox(list.indexOf(current))}
                aria-label={`Open ${current.name}'s banner full size`}
                className="block w-full rounded-2xl overflow-hidden shadow-2xl ring-4 ring-gold/70 hover:ring-gold focus:outline-none focus-visible:ring-grape cursor-zoom-in"
                initial={reduceMotion ? false : { opacity: 0, scale: 0.97, rotateY: -6 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                exit={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.35 }}
              >
                <img
                  src={cld(current.banner, 900)}
                  alt={`${current.name} - ${current.course}, ${current.college}`}
                  width="900"
                  height="900"
                  className="w-full h-auto block"
                />
              </motion.button>
            </AnimatePresence>
            <p className="mt-3 text-center text-sm text-jet/60">Click the banner to view full size</p>
          </div>

          <ul className="flex flex-col gap-3" aria-label="Toppers">
            {list.map((t, i) => (
              <li key={t.id}>
                <button
                  onClick={() => setActive(i)}
                  aria-current={current.id === t.id}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition-all focus:outline-none focus-visible:ring-4 focus-visible:ring-african_violet ${
                    current.id === t.id ? 'bg-white shadow-lg ring-2 ring-grape scale-[1.02]' : 'bg-white/70 hover:bg-white hover:shadow-md'
                  }`}
                >
                  <img
                    src={t.portrait ? cldPortrait(t.portrait, 160) : cld(t.banner, 160)}
                    alt=""
                    loading="lazy"
                    width="56"
                    height="56"
                    className={`w-14 h-14 rounded-xl flex-none bg-african_violet/20 object-cover object-center`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-eminence truncate">{t.name}</div>
                    <div className="text-xs text-jet/60 truncate">{t.course} · {t.college}</div>
                  </div>
                  <span className="flex-none px-3 py-1 rounded-full bg-gold text-eminence text-sm font-extrabold">{t.score}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Mobile / tablet: swipe carousel */}
        <div className="lg:hidden">
          <div
            ref={trackRef}
            onScroll={onTrackScroll}
            className="flex gap-3 overflow-x-auto snap-x snap-mandatory pb-4 -mx-4 px-4 sm:-mx-6 sm:px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ scrollPaddingLeft: '1rem' }}
            aria-label="Class of 2026 toppers, swipe to browse"
          >
            {list.map((t, i) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setLightbox(i)}
                aria-label={`Open ${t.name}'s banner full size`}
                className="snap-start flex-none w-[84%] sm:w-[60%] md:w-[48%] rounded-2xl overflow-hidden shadow-xl ring-2 ring-gold/70 focus:outline-none focus-visible:ring-4 focus-visible:ring-grape"
              >
                <img
                  src={cld(t.banner, 700)}
                  alt={`${t.name} - ${t.course}, ${t.college}`}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  width="700"
                  height="700"
                  className="w-full h-auto block"
                />
              </button>
            ))}
          </div>
          <div className="flex justify-center gap-2 mt-1" aria-hidden="false">
            {list.map((t, i) => (
              <button
                key={t.id}
                onClick={() => goMobile(i)}
                aria-label={`Go to ${t.name}`}
                className={`relative h-2.5 rounded-full transition-all before:content-[''] before:absolute before:-inset-y-4 before:-inset-x-1 ${i === active ? 'w-6 bg-grape' : 'w-2.5 bg-african_violet/60'}`}
              />
            ))}
          </div>
          <p className="mt-3 text-center text-sm text-jet/60">Swipe to browse · tap a banner to enlarge</p>
        </div>
      </div>

      <BannerLightbox items={list} index={lightbox} onIndexChange={setLightbox} onClose={() => setLightbox(null)} />
    </section>
  );
}
