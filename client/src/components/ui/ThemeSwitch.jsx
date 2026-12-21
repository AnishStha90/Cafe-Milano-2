import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

const OPTIONS = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

/** Light / Dark / System theme picker. `labels` shows the option names next to the icons. */
export default function ThemeSwitch({ labels = false, className = '' }) {
  const { pref, setPref } = useTheme();
  return (
    <div role="radiogroup" aria-label="Colour theme" className={`inline-flex items-center gap-1 rounded-full border border-espresso/15 p-1 ${className}`}>
      {OPTIONS.map(({ value, label, Icon }) => {
        const active = pref === value;
        return (
          <button
            key={value}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={labels ? undefined : `${label} theme`}
            title={`${label} theme`}
            onClick={() => setPref(value)}
            className={`flex h-8 items-center justify-center gap-2 rounded-full font-display text-[0.68rem] font-medium uppercase tracking-[0.14em] transition-colors duration-300 ${
              labels ? 'px-3.5' : 'w-8'
            } ${active ? 'bg-roast text-milk dark:bg-milk dark:text-deep' : 'text-espresso/60 hover:text-espresso'}`}
          >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {labels && <span>{label}</span>}
          </button>
        );
      })}
    </div>
  );
}
