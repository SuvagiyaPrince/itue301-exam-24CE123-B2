import StatusBadge from './StatusBadge';

export default function ParcelCard({
  parcel,
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  createdAt,
  originHub,
  onCancel,
  onView,
}) {
  const id = parcel?.trackingId ?? trackingId;
  const dest = parcel?.destinationCity ?? destinationCity;
  const weight = parcel?.weightKg ?? weightKg;
  const service = parcel?.serviceType ?? serviceType;
  const currentStatus = parcel?.status ?? status;
  const amount = parcel?.charge ?? charge;
  const dateStr = parcel?.createdAt ?? createdAt;
  const hubObj = parcel?.originHubId ?? originHub;
  const hubLabel = hubObj?.name ? `${hubObj.name}${hubObj.city ? ` (${hubObj.city})` : ''}` : 'Dispatch Hub';

  const formattedDate = dateStr
    ? new Date(dateStr).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : '—';

  return (
    <article className="glass-panel glass-card-hover parcel-card">
      <div className="parcel-card-head">
        <div>
          <span className="parcel-id-label">Tracking ID</span>
          <h3 className="parcel-id-value mono">{id}</h3>
        </div>
        <div className="parcel-badges">
          {service === 'express' && <span className="express-pill">EXPRESS</span>}
          <StatusBadge status={currentStatus} />
        </div>
      </div>

      <div className="parcel-meta-grid">
        <div>
          <span className="meta-label">Origin Hub</span>
          <span className="meta-value">{hubLabel}</span>
        </div>
        <div>
          <span className="meta-label">Destination</span>
          <span className="meta-value">{dest}</span>
        </div>
        <div>
          <span className="meta-label">Weight &amp; Type</span>
          <span className="meta-value" style={{ textTransform: 'capitalize' }}>
            {weight} kg · {service}
          </span>
        </div>
        <div>
          <span className="meta-label">Booked / Charge</span>
          <span className="meta-value">
            {formattedDate} · <span className="meta-charge mono">₹{amount}</span>
          </span>
        </div>
      </div>

      <div className="parcel-actions">
        {onView && (
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onView(parcel || { trackingId: id, destinationCity: dest, weightKg: weight, serviceType: service, status: currentStatus, charge: amount, createdAt: dateStr, originHubId: hubObj })}
          >
            Track Details
          </button>
        )}
        {currentStatus === 'booked' && onCancel && (
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => onCancel(id)}
          >
            Cancel Booking
          </button>
        )}
      </div>
    </article>
  );
}
