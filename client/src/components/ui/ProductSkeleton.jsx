import { Sk, SkBlock, SkLines } from './Skeleton';

/** Placeholder for the product showcase while products load or the database is down. */
export default function ProductSkeleton({ unavailable = false }) {
  return (
    <div className="mt-12 grid grid-cols-1 gap-6 lg:mt-16 lg:grid-cols-12 lg:gap-8" role="status">
      <span className="sr-only">{unavailable ? 'Products are temporarily unavailable.' : 'Loading products'}</span>
      <SkBlock className="h-[440px] rounded-[2rem] sm:h-[520px] lg:col-span-7 lg:h-[640px]" />
      <div className="flex flex-col gap-4 lg:col-span-5">
        {[0, 1, 2].map((i) => (
          <SkBlock key={i} className="h-14 rounded-2xl" />
        ))}
        <div className="mt-6 text-4xl"><Sk w="70%" /></div>
        <SkLines lines={3} />
        <SkBlock className="mt-6 h-32 rounded-2xl" />
      </div>
    </div>
  );
}
