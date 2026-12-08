export default function BookingForm({
  hubs,
  hubsLoading,
  originHubId,
  setOriginHubId,
  destinationCity,
  setDestinationCity,
  weightKg,
  setWeightKg,
  serviceType,
  setServiceType,
  estimatedCharge,
  submitting,
  onSubmit,
}) {
  return (
    <form onSubmit={onSubmit} className="form-stack">
      <div className="form-field">
        <label htmlFor="originHub">Origin Dispatch Hub</label>
        {hubsLoading ? (
          <div className="skeleton-card" style={{ height: '44px', borderRadius: '10px' }} />
        ) : (
          <select
            id="originHub"
            value={originHubId}
            onChange={(e) => setOriginHubId(e.target.value)}
            required
          >
            <option value="" disabled>
              Select origin hub
            </option>
            {hubs.map((hub) => (
              <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>
                {hub.name} ({hub.city} - {hub.pincode})
                {!hub.isOperational ? ' [Not Operational]' : ''}
              </option>
            ))}
          </select>
        )}
      </div>

      <div className="form-grid-2">
        <div className="form-field">
          <label htmlFor="destinationCity">Destination City</label>
          <input
            id="destinationCity"
            type="text"
            value={destinationCity}
            onChange={(e) => setDestinationCity(e.target.value)}
            placeholder="e.g. Mumbai"
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="weightKg">Parcel Weight (kg)</label>
          <input
            id="weightKg"
            type="number"
            step="0.1"
            min="0.1"
            max="100"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            placeholder="0.1 to 100 kg"
            required
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="serviceType">Delivery Service Type</label>
        <div className="form-grid-2">
          <button
            type="button"
            onClick={() => setServiceType('standard')}
            className="glass-panel"
            style={{
              padding: '14px 16px',
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: serviceType === 'standard' ? 'var(--accent-lime)' : 'var(--border-glass)',
              background: serviceType === 'standard' ? 'var(--accent-lime-dim)' : 'var(--card-bg)',
            }}
          >
            <strong style={{ display: 'block', color: 'var(--text-main)', marginBottom: '4px' }}>
              Standard Delivery
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Base ₹50 + ₹20/kg · Regular transit
            </span>
          </button>

          <button
            type="button"
            onClick={() => setServiceType('express')}
            className="glass-panel"
            style={{
              padding: '14px 16px',
              textAlign: 'left',
              cursor: 'pointer',
              borderColor: serviceType === 'express' ? 'var(--accent-lime)' : 'var(--border-glass)',
              background: serviceType === 'express' ? 'var(--accent-lime-dim)' : 'var(--card-bg)',
            }}
          >
            <strong style={{ display: 'block', color: 'var(--accent-lime)', marginBottom: '4px' }}>
              Express Priority (1.5x)
            </strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Fast-track air &amp; metro dispatch
            </span>
          </button>
        </div>
      </div>

      <div
        className="glass-panel"
        style={{
          padding: '16px 18px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'rgba(183, 255, 53, 0.06)',
          borderColor: 'rgba(183, 255, 53, 0.25)',
        }}
      >
        <div>
          <span style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
            Estimated Delivery Charge
          </span>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Calculated automatically from weight &amp; service tier
          </span>
        </div>
        <strong className="mono" style={{ fontSize: '1.5rem', color: 'var(--accent-lime)' }}>
          ₹{estimatedCharge}
        </strong>
      </div>

      <button
        type="submit"
        className="btn btn-lime"
        disabled={submitting || hubsLoading}
        style={{ width: '100%', padding: '13px 20px', fontSize: '0.96rem' }}
      >
        {submitting ? 'Confirming Booking...' : 'Confirm & Book Parcel'}
      </button>
    </form>
  );
}
