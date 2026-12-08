import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import SearchBar from '../components/SearchBar';
import FilterDropdown from '../components/FilterDropdown';
import TrackingTimeline from '../components/TrackingTimeline';
import StatusBadge from '../components/StatusBadge';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function MyParcelsPage() {
  const [searchParams] = useSearchParams();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [selectedParcel, setSelectedParcel] = useState(null);

  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const q = searchParams.get('q');
    if (q !== null) {
      setSearchQuery(q);
    }
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    async function fetchMyParcels() {
      setLoading(true);
      setError('');
      try {
        const res = await fetch(`${API_URL}/api/v1/parcels/my`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }

        if (!res.ok) {
          throw new Error('Failed to fetch parcels');
        }

        const data = await res.json();
        if (active) {
          setParcels(data.parcels || []);
        }
      } catch {
        if (active) {
          setError('Unable to load your parcels. Please try again.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    fetchMyParcels();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const handleCancel = async (trackingId) => {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target) return;

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${target._id}/cancel`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to cancel parcel');
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
      if (selectedParcel?._id === data.parcel._id) {
        setSelectedParcel(data.parcel);
      }
    } catch (err) {
      setError(err.message || 'Unable to cancel parcel.');
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'All' || parcel.status === statusFilter;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;
    const tracking = (parcel.trackingId || '').toLowerCase();
    const dest = (parcel.destinationCity || '').toLowerCase();
    const hub = (parcel.originHubId?.name || '').toLowerCase();
    const hubCity = (parcel.originHubId?.city || '').toLowerCase();
    return (
      tracking.includes(normalizedQuery) ||
      dest.includes(normalizedQuery) ||
      hub.includes(normalizedQuery) ||
      hubCity.includes(normalizedQuery)
    );
  });

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          <p className="page-subtitle">
            Track shipments, inspect live delivery timelines, and cancel booked parcels before dispatch.
          </p>
        </div>
        <Link to="/book" className="btn btn-lime">
          + Book New Parcel
        </Link>
      </div>

      <div className="toolbar-row">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search tracking ID, destination city, or hub..."
        />
        <FilterDropdown
          id="statusFilter"
          label="Status:"
          value={statusFilter}
          onChange={setStatusFilter}
          options={STATUS_OPTIONS}
        />
      </div>

      {loading && <LoadingSkeleton count={4} />}

      {!loading && error && <div className="alert alert-error">{error}</div>}

      {!loading && !error && filteredParcels.length === 0 && (
        <EmptyState
          title="No matching parcels"
          description={
            statusFilter !== 'All' || searchQuery
              ? 'Try clearing your search or selecting a different status filter.'
              : 'You have not booked any parcels yet.'
          }
          action={
            <Link to="/book" className="btn btn-lime btn-sm">
              Book Your First Parcel
            </Link>
          }
        />
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcels-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id}
              parcel={parcel}
              onCancel={handleCancel}
              onView={setSelectedParcel}
            />
          ))}
        </div>
      )}

      {selectedParcel && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Parcel tracking details"
          onClick={() => setSelectedParcel(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="parcel-id-label">Shipment Tracking</span>
                <h2 className="mono" style={{ margin: 0, fontSize: '1.2rem' }}>
                  {selectedParcel.trackingId}
                </h2>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setSelectedParcel(null)}
              >
                Close
              </button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
              <StatusBadge status={selectedParcel.status} />
              <span className="mono" style={{ color: 'var(--accent-lime)', fontWeight: 700, fontSize: '1.1rem' }}>
                ₹{selectedParcel.charge}
              </span>
            </div>

            <div className="parcel-meta-grid" style={{ marginBottom: '20px' }}>
              <div>
                <span className="meta-label">Sender</span>
                <span className="meta-value">{customer?.name || 'Customer'}</span>
              </div>
              <div>
                <span className="meta-label">Origin Hub</span>
                <span className="meta-value">
                  {selectedParcel.originHubId?.name || 'Dispatch Hub'}
                </span>
              </div>
              <div>
                <span className="meta-label">Destination</span>
                <span className="meta-value">{selectedParcel.destinationCity}</span>
              </div>
              <div>
                <span className="meta-label">Service / Weight</span>
                <span className="meta-value" style={{ textTransform: 'capitalize' }}>
                  {selectedParcel.serviceType} · {selectedParcel.weightKg} kg
                </span>
              </div>
            </div>

            <h3 style={{ margin: '0 0 12px', fontSize: '0.95rem', color: 'var(--text-secondary)' }}>
              Delivery Progress
            </h3>
            <TrackingTimeline status={selectedParcel.status} />
          </div>
        </div>
      )}
    </div>
  );
}
