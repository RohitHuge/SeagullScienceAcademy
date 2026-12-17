import { useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { cld } from '../data/toppers2026';

const SWIPE_THRESHOLD = 60;

/**
 * Full-screen viewer for topper banners.
 * Props: items (array), index (number | null), onIndexChange(i), onClose()
 */
export default function BannerLightbox({ items, index, onIndexChange, onClose }) {
  const open = index !== null && index !== undefined;
  const closeRef = useRef(null);
  const dialogRef = useRef(null);
  const lastFocused = useRef(null);
  const item = open ? items[index] : null;

  const go = useCallback(
    (dir) => onIndexChange((index + dir + items.length) % items.length),
    [index, items.length, onIndexChange]
  );

  // Body scroll lock + focus handling
  useEffect(() => {
    if (!open) return undefined;
    lastFocused.current = document.activeElement;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
      lastFocused.current?.focus?.();
    };
  }, [open]);

  // Keyboard: Esc, arrows, Tab trap
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') go(1);
      else if (e.key === 'ArrowLeft') go(-1);
      else if (e.key === 'Tab' && dialogRef.current) {
        const f = dialogRef.current.querySelectorAll('a[href], button:not([disabled])');
        if (!f.length) return;
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, go, onClose]);

  const shareText = item
    ? `Congratulations ${item.name}! ${item.score === 'MBBS' ? 'Selected for MBBS' : `MHT-CET ${item.score}`} - ${item.course}, ${item.college}. Seagull Science Academy, Bhosari, Pune. ${window.location.origin}/achievements`
    : '';

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${item.name} achievement banner`}
            className="relative flex flex-col items-center w-full max-w-[min(92vw,calc((100dvh-9rem)*1))]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              ref={closeRef}
              onClick={onClose}
              aria-label="Close"
              className="absolute -top-2 -right-2 sm:-top-3 sm:-right-3 z-20 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white text-eminence text-2xl leading-none shadow-lg hover:bg-gold focus:outline-none focus-visible:ring-4 focus-visible:ring-gold"
            >
              ×
            </button>

            {items.length > 1 && (
              <>
                <button
                  onClick={() => go(-1)}
                  aria-label="Previous banner"
                  className="absolute left-1 sm:-left-14 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/90 text-eminence text-xl shadow-lg hover:bg-gold focus:outline-none focus-visible:ring-4 focus-visible:ring-gold"
                >
                  ‹
                </button>
                <button
                  onClick={() => go(1)}
                  aria-label="Next banner"
                  className="absolute right-1 sm:-right-14 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/90 text-eminence text-xl shadow-lg hover:bg-gold focus:outline-none focus-visible:ring-4 focus-visible:ring-gold"
                >
                  ›
                </button>
              </>
            )}

            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={item.id}
                src={cld(item.banner, 1200)}
                alt={`${item.name} - ${item.course}, ${item.college}`}
                className="w-full max-h-[calc(100dvh-9rem)] object-contain rounded-xl shadow-2xl select-none"
                draggable={false}
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.2 }}
                drag={items.length > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.4}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -SWIPE_THRESHOLD) go(1);
                  else if (info.offset.x > SWIPE_THRESHOLD) go(-1);
                }}
              />
            </AnimatePresence>

            <div className="mt-3 flex flex-wrap items-center justify-center gap-2 sm:gap-3 text-center">
              <span className="text-white/90 text-sm sm:text-base font-semibold">
                {item.name} · {item.college}
              </span>
              <span className="text-white/50 text-xs">
                {index + 1} / {items.length}
              </span>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              <Link
                to="/achievements"
                onClick={onClose}
                className="inline-flex items-center gap-1 px-4 py-3 sm:py-2 rounded-full bg-gold text-eminence font-bold text-sm hover:bg-amber-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
              >
                View all achievements →
              </Link>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(shareText)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-4 py-3 sm:py-2 rounded-full bg-[#25D366] text-white font-bold text-sm hover:brightness-110 focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
              >
                Share on WhatsApp
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
