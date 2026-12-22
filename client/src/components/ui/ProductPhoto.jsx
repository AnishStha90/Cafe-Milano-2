import { AnimatePresence, motion } from 'motion/react';
import Photo from './Photo';

/** Product photo set in Admin › Products, cross-fading when the product changes. Without a photo it shows the product name. */
export default function ProductPhoto({ product, eager = false }) {
  return (
    <AnimatePresence initial={false}>
      <motion.div key={product._id} className="absolute inset-0" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
        {product.image ? (
          <Photo src={product.image} alt={product.name} eager={eager} sizes="(min-width: 1024px) 58vw, 100vw" />
        ) : (
          <div className="flex h-full items-center justify-center p-10 text-center font-display text-4xl font-bold uppercase text-espresso/40">{product.name}</div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}
