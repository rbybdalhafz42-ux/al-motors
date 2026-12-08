import { getAvailabilityMeta } from '../../utils/formatters';

export default function StatusBadge({ availability, size = 'sm' }) {
  const meta = getAvailabilityMeta(availability);
  const sizeClasses = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold backdrop-blur-sm ${sizeClasses} ${meta.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
      {meta.label}
    </span>
  );
}
