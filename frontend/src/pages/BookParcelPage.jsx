import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import BookingForm from '../components/BookingForm';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export default function BookParcelPage() {
  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);

  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    async function loadHubs() {
      setHubsLoading(true);
      try {
        const res = await fetch(`${API_URL}/api/v1/hubs`);
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || 'Failed to load hubs');
        }
        if (active) {
          const list = data.hubs || [];
          setHubs(list);
          const firstOperational = list.find((h) => h.isOperational);
          if (firstOperational) {
            setOriginHubId(firstOperational._id);
          } else if (list[0]) {
            setOriginHubId(list[0]._id);
          }
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dispatch hubs');
      } finally {
        if (active) setHubsLoading(false);
      }
    }
    loadHubs();
    return () => {
      active = false;
    };
  }, []);

  const parsedWeight = parseFloat(weightKg);
  const isPositiveWeight = !Number.isNaN(parsedWeight) && parsedWeight > 0;
  const estimatedCharge = isPositiveWeight
    ? Math.round((50 + 20 * parsedWeight) * (serviceType === 'express' ? 1.5 : 1))
    : 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookedParcel(null);
    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          originHubId,
          destinationCity,
          weightKg: Number(weightKg),
          serviceType,
        }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Booking failed');
      }

      setBookedParcel(data.parcel || null);
      setDestinationCity('');
      setWeightKg('');
    } catch (err) {
      setError(err.message || 'Unable to book parcel');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Book a Parcel</h1>
          <p className="page-subtitle">
            Select an operational dispatch hub, configure weight &amp; tier, and confirm your shipment.
          </p>
        </div>
        <Link to="/my-parcels" className="btn btn-ghost">
          View My Parcels
        </Link>
      </div>

      <div className="book-split">
        <section className="glass-panel">
          <h2 style={{ margin: '0 0 18px', fontSize: '1.15rem', fontWeight: 700 }}>
            Shipment Details
          </h2>

          {error && <div className="alert alert-error">{error}</div>}

          {bookedParcel && (
            <div className="alert alert-success" style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div>
                Parcel booked successfully! Tracking ID:{' '}
                <strong className="mono">{bookedParcel.trackingId}</strong>
              </div>
              <div style={{ fontSize: '0.82rem', display: 'flex', gap: '12px', alignItems: 'center' }}>
                <span>Charge: ₹{bookedParcel.charge}</span>
                <Link to="/my-parcels" style={{ color: 'var(--accent-lime)', textDecoration: 'underline' }}>
                  Track in My Parcels →
                </Link>
              </div>
            </div>
          )}

          <BookingForm
            hubs={hubs}
            hubsLoading={hubsLoading}
            originHubId={originHubId}
            setOriginHubId={setOriginHubId}
            destinationCity={destinationCity}
            setDestinationCity={setDestinationCity}
            weightKg={weightKg}
            setWeightKg={setWeightKg}
            serviceType={serviceType}
            setServiceType={setServiceType}
            estimatedCharge={estimatedCharge}
            submitting={submitting}
            onSubmit={handleSubmit}
          />
        </section>

        <aside style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.05rem', fontWeight: 700 }}>
              Sender Account
            </h2>
            <div className="parcel-meta-grid">
              <div>
                <span className="meta-label">Name</span>
                <span className="meta-value">{customer?.name || 'Customer'}</span>
              </div>
              <div>
                <span className="meta-label">Phone</span>
                <span className="meta-value">{customer?.phone || 'Not provided'}</span>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <span className="meta-label">Email</span>
                <span className="meta-value">{customer?.email || '—'}</span>
              </div>
            </div>
          </div>

          <div className="glass-panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <h2 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>
                Available Courier Hubs
              </h2>
              <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent-lime)' }}>
                {hubs.filter((h) => h.isOperational).length}/{hubs.length} Online
              </span>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '340px', overflowY: 'auto' }}>
              {hubs.map((hub) => (
                <div
                  key={hub._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '10px 12px',
                    borderRadius: '10px',
                    background: 'rgba(9, 13, 24, 0.45)',
                    border: '1px solid var(--border-glass)',
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.86rem', fontWeight: 600 }}>{hub.name}</div>
                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
                      {hub.city} · {hub.pincode}
                    </div>
                  </div>
                  <span
                    className={`status-badge ${hub.isOperational ? 'status-delivered' : 'status-cancelled'}`}
                  >
                    {hub.isOperational ? 'Operational' : 'Offline'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
