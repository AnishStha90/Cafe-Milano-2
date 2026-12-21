/** Circular rotating text badge with the Cafe Milano bean at its centre. */
export default function RotatingBadge({ text = '100% Nepalese Coffee • Cafe Milano • ', className = '' }) {
  return (
    <div className={`relative ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="h-full w-full animate-spin-slow">
        <defs>
          <path id="badge-circle" d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0" />
        </defs>
        <circle cx="100" cy="100" r="99" fill="#E71917" />
        <text fill="#fff" fontSize="16" fontFamily="Space Grotesk, sans-serif" fontWeight="700" letterSpacing="2.6">
          <textPath href="#badge-circle">{text.toUpperCase()}</textPath>
        </text>
      </svg>
      <img src="/brand/favicon-180.png" alt="" className="absolute left-1/2 top-1/2 h-[38%] w-[38%] -translate-x-1/2 -translate-y-1/2" />
    </div>
  );
}
