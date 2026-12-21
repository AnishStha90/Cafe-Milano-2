export default function DemoBadge({ className = '', children = 'Demo content' }) {
  return (
    <span
      className={`label-tech inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-paper/60 px-2.5 py-1 text-[0.6rem] text-gold backdrop-blur ${className}`}
      title="Demonstration content. Replace with confirmed information in the admin dashboard."
    >
      <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
      {children}
    </span>
  );
}
