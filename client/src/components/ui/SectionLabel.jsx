/** Small technical-style label with a coffee bean indicator. */
export default function SectionLabel({ index, children, tone = 'light', className = '' }) {
  const color = tone === 'light' ? 'text-espresso/70' : 'text-espresso/70';
  return (
    <p className={`label-tech flex items-center gap-3 ${color} ${className}`}>
      <BeanDot />
      {index && <span className="text-red">{index}</span>}
      <span>{children}</span>
    </p>
  );
}

export function BeanDot({ className = '' }) {
  return (
    <svg viewBox="0 0 12 16" className={`h-3.5 w-2.5 shrink-0 ${className}`} aria-hidden="true">
      <ellipse cx="6" cy="8" rx="5.2" ry="7.4" fill="#713A20" />
      <path d="M6 1.2c-1.6 2.4 1.6 4.4 0 6.8s1.6 4.4 0 6.8" stroke="#C99A5A" strokeWidth="1.1" fill="none" strokeLinecap="round" />
    </svg>
  );
}
