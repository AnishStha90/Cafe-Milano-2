import { useEffect, useRef } from 'react';
import Photo from './Photo';

/**
 * Full-size photos that open over each other in a growing circle, then keep
 * slowly zooming. `photos` is a list of { image, alt }; `undefined` images show a skeleton.
 */
export default function PhotoStage({ photos, active, eager = false, sizes, depth = 18 }) {
  const previous = useRef(active);
  const last = useRef(active);
  if (last.current !== active) {
    previous.current = last.current;
    last.current = active;
  }
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
  }, []);

  return (
    <div className="absolute inset-0 isolate overflow-hidden">
      {photos.map((p, i) => {
        const on = i === active;
        const under = i === previous.current && !on;
        return (
          <div
            key={i}
            aria-hidden={!on}
            className={`absolute inset-0 ${on ? `z-[2] ${mounted.current ? 'photo-open' : ''}` : under ? 'pointer-events-none z-[1]' : 'pointer-events-none invisible z-0'}`}
          >
            <div data-depth={depth} className="absolute -inset-6">
              <div className={`absolute inset-0 ${on ? 'photo-zoom' : under ? 'scale-[1.14]' : ''}`}>
                <Photo src={p?.image} alt={p?.alt} eager={eager && i === 0} sizes={sizes} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
