/**
 * Skeleton placeholders for database-driven content. They are shown while
 * content loads and whenever the API or database is unavailable, so the
 * site never displays outdated or invented copy.
 */
export function Sk({ w = '10ch', className = '', style }) {
  return <span aria-hidden="true" className={`sk ${className}`} style={{ width: w, ...style }} />;
}

/** Multi-line paragraph placeholder. */
export function SkLines({ lines = 3, className = '', last = '60%' }) {
  return (
    <span aria-hidden="true" className={`flex flex-col gap-[0.55em] ${className}`}>
      {Array.from({ length: lines }, (_, i) => (
        <span key={i} className="sk" style={{ width: i === lines - 1 ? last : '100%' }} />
      ))}
    </span>
  );
}

/** A box placeholder (cards, images, form). */
export function SkBlock({ className = '' }) {
  return <span aria-hidden="true" className={`sk sk-block ${className}`} />;
}

/** Text value, or a skeleton when the value has not been loaded. */
export function Txt({ v, w = '10ch' }) {
  if (typeof v === 'string') return v;
  return <Sk w={w} />;
}

/** Screen-reader status for loading or unavailable content. */
export function SkStatus({ status }) {
  if (status === 'ready') return null;
  return (
    <span className="sr-only" role="status">
      {status === 'error' ? 'Content is temporarily unavailable.' : 'Loading content'}
    </span>
  );
}
