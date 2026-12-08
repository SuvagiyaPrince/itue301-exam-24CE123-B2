const STEPS = [
  { key: 'booked', title: 'Booked', subtitle: 'Shipment registered at origin hub' },
  { key: 'in-transit', title: 'In Transit', subtitle: 'Dispatched along carrier network' },
  { key: 'out-for-delivery', title: 'Out for Delivery', subtitle: 'With local delivery courier' },
  { key: 'delivered', title: 'Delivered', subtitle: 'Handed over to recipient' },
];

export default function TrackingTimeline({ status }) {
  if (status === 'cancelled') {
    return (
      <div className="alert alert-error" style={{ marginBottom: 0 }}>
        This parcel booking was <strong>cancelled</strong> before dispatch.
      </div>
    );
  }

  const currentIdx = STEPS.findIndex((s) => s.key === status);

  return (
    <div className="timeline">
      {STEPS.map((step, idx) => {
        const isDone = currentIdx > idx || (currentIdx === STEPS.length - 1 && idx === currentIdx);
        const isCurrent = currentIdx === idx && !isDone;
        const stateClass = isDone ? 'done' : isCurrent ? 'current' : 'pending';

        return (
          <div key={step.key} className={`timeline-step ${stateClass}`}>
            <div className="timeline-marker">
              {isDone ? '✓' : idx + 1}
            </div>
            <div>
              <div className="timeline-step-title">{step.title}</div>
              <div className="timeline-step-sub">{step.subtitle}</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
