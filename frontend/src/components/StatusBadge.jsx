const STATUS_CLASS_MAP = {
  booked: 'status-booked',
  'in-transit': 'status-in-transit',
  'out-for-delivery': 'status-out-for-delivery',
  delivered: 'status-delivered',
  cancelled: 'status-cancelled',
};

const ACTIVE_STATUSES = new Set(['booked', 'in-transit', 'out-for-delivery']);

export default function StatusBadge({ status }) {
  const cls = STATUS_CLASS_MAP[status] || 'status-cancelled';
  const isActive = ACTIVE_STATUSES.has(status);

  return (
    <span className={`status-badge ${cls}`}>
      <span className={`status-dot ${isActive ? 'pulse' : ''}`} aria-hidden="true" />
      <span>{status ? status.replaceAll('-', ' ') : 'unknown'}</span>
    </span>
  );
}
