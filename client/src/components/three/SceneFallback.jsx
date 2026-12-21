/** Still of a scene: the poster shown while WebGL loads, and the fallback when WebGL is unavailable. */
export default function SceneFallback({ image = '/media/fallback/hero-still.webp', alt = '', tone = 'dark', eager = false }) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <img src={image} alt={alt} className="h-full w-full object-cover opacity-90" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
      <div
        className={`absolute inset-0 ${tone === 'dark' ? 'bg-[radial-gradient(60%_60%_at_60%_45%,rgba(184,121,67,.25),transparent_70%)]' : ''}`}
      />
    </div>
  );
}
