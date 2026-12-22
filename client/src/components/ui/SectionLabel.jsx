/** Small technical-style label with a coffee bean indicator. */
export default function SectionLabel({ index, children, tone = 'light', className = '' }) {
  const color = tone === 'photo' ? 'text-milk/90' : 'text-espresso/70';
  return (
    <p className={`label-tech flex items-center gap-3 ${color} ${className}`}>
      <BeanDot />
      {index && <span className={tone === 'photo' ? 'text-milk/60' : 'text-red'}>{index}</span>}
      <span>{children}</span>
    </p>
  );
}

/** A real roasted bean, cut out of a photo. */
export function BeanDot({ className = '' }) {
  return <img src="/media/photos/bean-single.webp" alt="" aria-hidden="true" draggable="false" className={`h-3.5 w-2.5 shrink-0 object-contain ${className}`} />;
}
