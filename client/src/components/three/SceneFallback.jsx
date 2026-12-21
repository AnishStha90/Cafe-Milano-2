import { useTheme } from '../../context/ThemeContext';

/**
 * Still of a scene: the poster shown while WebGL loads, and the fallback when WebGL is unavailable.
 * `image` is the light-theme still; the dark-theme still sits next to it with a `-dark` suffix.
 */
export default function SceneFallback({ image = '/media/fallback/hero-still.webp', alt = '', eager = false }) {
  const { theme } = useTheme();
  const src = theme === 'dark' ? image.replace(/\.webp$/, '-dark.webp') : image;
  return (
    <div className="absolute inset-0 overflow-hidden">
      <img src={src} alt={alt} className="h-full w-full object-cover" loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : 'auto'} decoding="async" />
    </div>
  );
}
