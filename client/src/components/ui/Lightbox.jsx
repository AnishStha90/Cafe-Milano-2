import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { assetUrl } from '../../services/api';
import DemoBadge from './DemoBadge';
import { pad2 } from '../../utils/format';

/** Full-screen image preview with keyboard, swipe and focus management. */
export default function Lightbox({ items, index, onClose, onChange }) {
  const closeRef = useRef(null);
  const touch = useRef(null);
  const open = index !== null && index !== undefined;
  const item = open ? items[index] : null;

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.activeElement;
    closeRef.current?.focus();
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + items.length) % items.length);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
      prev?.focus?.();
    };
  }, [open, index, items.length, onClose, onChange]);

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={item.title}
          className="fixed inset-0 z-[80] flex flex-col bg-deep/95 backdrop-blur-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            const dx = e.changedTouches[0].clientX - (touch.current ?? 0);
            if (Math.abs(dx) > 50) onChange((index + (dx < 0 ? 1 : -1) + items.length) % items.length);
          }}
        >
          <div className="container-x flex h-[var(--nav-h)] shrink-0 items-center justify-between">
            <p className="label-tech text-cream/60">
              {pad2(index + 1)} / {pad2(items.length)} · {item.category}
            </p>
            <button ref={closeRef} type="button" onClick={onClose} aria-label="Close preview" className="flex h-12 w-12 items-center justify-center rounded-full border border-cream/20 text-cream hover:border-red hover:text-red">
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center px-4 md:px-24">
            <AnimatePresence mode="wait">
              <motion.img
                key={item._id || item.image}
                src={assetUrl(item.image)}
                alt={item.alt}
                className="max-h-full max-w-full rounded-2xl object-contain shadow-2xl"
                initial={{ opacity: 0, scale: 0.94, clipPath: 'inset(8% 8% 8% 8% round 1rem)' }}
                animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0% round 1rem)' }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              />
            </AnimatePresence>
            {items.length > 1 && (
              <>
                <button type="button" onClick={() => onChange((index - 1 + items.length) % items.length)} aria-label="Previous image" className="absolute left-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-deep/60 text-cream hover:text-red md:left-8">
                  <ChevronLeft className="h-6 w-6" />
                </button>
                <button type="button" onClick={() => onChange((index + 1) % items.length)} aria-label="Next image" className="absolute right-3 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-deep/60 text-cream hover:text-red md:right-8">
                  <ChevronRight className="h-6 w-6" />
                </button>
              </>
            )}
          </div>
          <div className="container-x flex shrink-0 flex-wrap items-center gap-3 py-6 safe-bottom">
            <h2 className="font-display text-xl font-bold uppercase text-cream md:text-2xl">{item.title}</h2>
            {item.isDemo && <DemoBadge />}
            {item.caption && <p className="w-full text-sm text-cream/60">{item.caption}</p>}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
