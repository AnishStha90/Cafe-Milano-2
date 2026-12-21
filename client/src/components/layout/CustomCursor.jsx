import { useEffect, useRef, useState } from 'react';
import { useFinePointer, useReducedMotion } from '../../hooks/useMediaQuery';
import { EDIT_MODE } from '../../utils/editMode';

/**
 * Desktop-only cursor: small red dot + trailing ring. The ring grows over
 * interactive elements and shows a label for [data-cursor-label].
 */
export default function CustomCursor() {
  const fine = useFinePointer();
  const reduced = useReducedMotion();
  const dot = useRef(null);
  const ring = useRef(null);
  const [label, setLabel] = useState('');
  const [mode, setMode] = useState('default');
  const enabled = fine && !reduced && !EDIT_MODE;

  useEffect(() => {
    if (!enabled) return undefined;
    document.documentElement.classList.add('has-custom-cursor');
    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ringPos = { ...pos };
    let raf;
    let visible = false;

    const move = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        visible = true;
        dot.current.style.opacity = '1';
        ring.current.style.opacity = '1';
      }
      const target = e.target.closest?.('[data-cursor-label], a, button, [data-cursor], input, textarea, select, label');
      if (!target) {
        setMode('default');
        setLabel('');
      } else if (target.matches('input, textarea, select')) {
        setMode('text');
        setLabel('');
      } else if (target.dataset.cursorLabel) {
        setMode('label');
        setLabel(target.dataset.cursorLabel);
      } else {
        setMode('hover');
        setLabel('');
      }
    };
    const leave = () => {
      visible = false;
      dot.current.style.opacity = '0';
      ring.current.style.opacity = '0';
    };
    const tick = () => {
      ringPos.x += (pos.x - ringPos.x) * 0.18;
      ringPos.y += (pos.y - ringPos.y) * 0.18;
      dot.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      ring.current.style.transform = `translate3d(${ringPos.x}px, ${ringPos.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('pointermove', move, { passive: true });
    document.addEventListener('pointerleave', leave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      document.documentElement.classList.remove('has-custom-cursor');
    };
  }, [enabled]);

  if (!enabled) return null;

  const ringSize = { default: 36, hover: 64, label: 96, text: 4 }[mode];
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90]">
      <div ref={dot} className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-red opacity-0 transition-opacity" style={{ mixBlendMode: 'normal' }} />
      <div
        ref={ring}
        className="fixed left-0 top-0 flex items-center justify-center rounded-full border border-espresso/50 opacity-0 transition-[width,height,background-color,border-color,opacity] duration-300 ease-out-expo"
        style={{
          width: ringSize,
          height: ringSize,
          backgroundColor: mode === 'label' ? 'rgba(231,25,23,0.92)' : mode === 'hover' ? 'rgba(246,239,228,0.08)' : 'transparent',
          borderColor: mode === 'label' ? 'transparent' : undefined,
          mixBlendMode: mode === 'default' ? 'difference' : 'normal',
        }}
      >
        {mode === 'label' && <span className="label-tech text-[0.6rem] text-white">{label}</span>}
      </div>
    </div>
  );
}
