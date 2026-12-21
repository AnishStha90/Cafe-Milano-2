import { ROAST_LEVELS, roastIndex } from '../../utils/format';

/** Five-step roast indicator with bean-coloured segments. */
export default function RoastMeter({ level, tone = 'dark' }) {
  const idx = level ? roastIndex(level) : -1;
  const shades = ['#C99A5A', '#B87943', '#8E5230', '#713A20', '#3A1C0F'];
  return (
    <div className="flex items-center gap-3">
      <div className="flex flex-1 gap-1.5" role="img" aria-label={level ? `Roast level: ${level}` : 'Roast level not set'}>
        {ROAST_LEVELS.map((l, i) => (
          <span
            key={l}
            className="h-2 flex-1 rounded-full transition-all duration-700"
            style={{ backgroundColor: i <= idx ? shades[i] : tone === 'dark' ? 'rgba(33,20,15,0.1)' : 'rgba(246,239,228,0.12)', transitionDelay: `${i * 80}ms` }}
          />
        ))}
      </div>
      <span className="label-tech whitespace-nowrap">{level || '—'}</span>
    </div>
  );
}
