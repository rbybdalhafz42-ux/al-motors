import { resolveColorSwatch } from '../../utils/colorSwatches';

export default function ColorSwatchDot({ colorName, hex, size = 'sm' }) {
  const resolved = hex ? { hex } : resolveColorSwatch(colorName);
  const sizeClass = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <span
      title={colorName}
      aria-hidden="true"
      className={`inline-block shrink-0 rounded-full border border-black/20 dark:border-white/25 shadow-xs ${sizeClass}`}
      style={{ backgroundColor: resolved.hex }}
    />
  );
}
