const STATUS_STYLES = {
  Active:
    'bg-status-active-bg text-status-active-text border-status-active-border',
  Amalgamated:
    'bg-status-amalgamated-bg text-status-amalgamated-text border-status-amalgamated-border',
  'Strike Off':
    'bg-status-strike-bg text-status-strike-text border-status-strike-border',
  'Under Liquidation':
    'bg-status-liquidation-bg text-status-liquidation-text border-status-liquidation-border',
};

const DOT_STYLES = {
  Active: 'bg-emerald-600',
  Amalgamated: 'bg-blue-600',
  'Strike Off': 'bg-red-600',
  'Under Liquidation': 'bg-amber-600',
};

export default function StatusBadge({ status }) {
  const pillClass =
    STATUS_STYLES[status] ||
    'bg-surface-muted text-ink-secondary border-border';
  const dotClass = DOT_STYLES[status] || 'bg-ink-muted';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border shrink-0 ${pillClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} aria-hidden="true" />
      {status}
    </span>
  );
}
