import { useCallback, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import SearchBar from '../components/SearchBar';
import FilterDropdown from '../components/FilterDropdown';
import TrackingTimeline from '../components/TrackingTimeline';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const STATUS_OPTIONS = [
  { value: 'All', label: 'All Statuses' },
  { value: 'booked', label: 'Booked' },
  { value: 'in-transit', label: 'In Transit' },
  { value: 'out-for-delivery', label: 'Out for Delivery' },
  { value: 'delivered', label: 'Delivered' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function AgentPanel() {
  const { role, token, customer, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [cacheHeader, setCacheHeader] = useState('—');
  const [hubsLoading, setHubsLoading] = useState(true);
  const [togglingHubId, setTogglingHubId] = useState('');

  const [parcels, setParcels] = useState([]);
  const [parcelsLoading, setParcelsLoading] = useState(true);
  const [updatingParcelId, setUpdatingParcelId] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedParcel, setSelectedParcel] = useState(null);
  const [activityLog, setActivityLog] = useState([]);

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadAgentData = useCallback(async () => {
    setHubsLoading(true);
    setParcelsLoading(true);
    setError('');

    try {
      const [hubsRes, parcelsRes] = await Promise.all([
        fetch(`${API_URL}/api/v1/hubs`),
        fetch(`${API_URL}/api/v1/parcels`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      if (parcelsRes.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const header = hubsRes.headers.get('X-Cache') || '—';
      const hubsData = await hubsRes.json();
      const parcelsData = await parcelsRes.json();

      if (hubsRes.ok) {
        setHubs(hubsData.hubs || []);
        setCacheHeader(header);
      }

      if (parcelsRes.ok) {
        setParcels(parcelsData.parcels || []);
      } else {
        throw new Error(parcelsData.message || 'Failed to load parcels');
      }

      if (!hubsRes.ok) {
        throw new Error(hubsData.message || 'Failed to load hubs');
      }
    } catch (err) {
      setError(err.message || 'Unable to load agent workspace data');
    } finally {
      setHubsLoading(false);
      setParcelsLoading(false);
    }
  }, [token, logout, navigate]);

  useEffect(() => {
    if (role === 'agent') {
      loadAgentData();
    }
  }, [role, loadAgentData]);

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  const handleToggleHub = async (hubId) => {
    setError('');
    setSuccessMsg('');
    setTogglingHubId(hubId);

    try {
      const res = await fetch(`${API_URL}/api/v1/hubs/${hubId}`, {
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
        throw new Error(data.message || 'Failed to update hub status');
      }

      setHubs((prev) => prev.map((h) => (h._id === data.hub._id ? data.hub : h)));
      setCacheHeader('INVALIDATED');
      setSuccessMsg(
        `${data.hub.name} is now ${data.hub.isOperational ? 'Operational' : 'Offline'}.`
      );
      setActivityLog((prev) => [
        {
          id: `${Date.now()}-${hubId}`,
          title: `Hub ${data.hub.name}`,
          detail: data.hub.isOperational ? 'Marked Operational' : 'Marked Offline',
          time: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 6),
      ]);
    } catch (err) {
      setError(err.message || 'Unable to toggle hub');
    } finally {
      setTogglingHubId('');
    }
  };

  const handleAdvanceParcel = async (parcel) => {
    const nextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!nextStatus) return;

    setError('');
    setSuccessMsg('');
    setUpdatingParcelId(parcel._id);

    try {
      const res = await fetch(`${API_URL}/api/v1/parcels/${parcel._id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.status === 401) {
        logout();
        navigate('/');
        return;
      }

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update parcel status');
      }

      setParcels((prev) =>
        prev.map((p) => (p._id === data.parcel._id ? data.parcel : p))
      );
      if (selectedParcel?._id === data.parcel._id) {
        setSelectedParcel(data.parcel);
      }

      setSuccessMsg(
        `Parcel ${data.parcel.trackingId} updated to "${data.parcel.status}".`
      );
      setActivityLog((prev) => [
        {
          id: `${Date.now()}-${data.parcel._id}`,
          title: `Parcel ${data.parcel.trackingId}`,
          detail: `Moved to ${data.parcel.status}`,
          time: new Date().toLocaleTimeString(),
        },
        ...prev.slice(0, 6),
      ]);
    } catch (err) {
      setError(err.message || 'Unable to update parcel status');
    } finally {
      setUpdatingParcelId('');
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredParcels = parcels.filter((p) => {
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    if (!matchesStatus) return false;
    if (!normalizedQuery) return true;
    const tracking = (p.trackingId || '').toLowerCase();
    const dest = (p.destinationCity || '').toLowerCase();
    const custName = (p.customerId?.name || '').toLowerCase();
    const custEmail = (p.customerId?.email || '').toLowerCase();
    const hubName = (p.originHubId?.name || '').toLowerCase();
    return (
      tracking.includes(normalizedQuery) ||
      dest.includes(normalizedQuery) ||
      custName.includes(normalizedQuery) ||
      custEmail.includes(normalizedQuery) ||
      hubName.includes(normalizedQuery)
    );
  });

  const activeParcelsCount = parcels.filter(
    (p) => p.status !== 'delivered' && p.status !== 'cancelled'
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const operationalCount = hubs.filter((h) => h.isOperational).length;

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Delivery Agent Operations</h1>
          <p className="page-subtitle">
            Authorized workspace for {customer?.name || 'Agent'} — manage customer parcels and hub availability.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={loadAgentData}>
            Refresh Queue
          </button>
          <span className="status-badge status-delivered">
            <span className="status-dot pulse" aria-hidden="true" />
            Agent Online
          </span>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Customer Parcels"
          value={parcels.length}
          hint="Total shipments in network"
          tone="blue"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
            </svg>
          }
        />
        <StatCard
          label="Active Dispatches"
          value={activeParcelsCount}
          hint="Pending transit or delivery"
          tone="amber"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect width="16" height="13" x="2" y="4" rx="2" />
              <path d="M18 8h3l2 3v4h-5V8Z" />
              <circle cx="6.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
          }
        />
        <StatCard
          label="Delivered"
          value={deliveredCount}
          hint="Completed customer deliveries"
          tone="lime"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          }
        />
        <StatCard
          label="Operational Hubs"
          value={`${operationalCount}/${hubs.length}`}
          hint={`Cache: ${cacheHeader}`}
          tone="purple"
          icon={
            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4" />
            </svg>
          }
        />
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {successMsg && <div className="alert alert-success">{successMsg}</div>}

      <div className="dashboard-split">
        <section className="glass-panel">
          <div style={{ marginBottom: '16px' }}>
            <h2 style={{ margin: '0 0 4px', fontSize: '1.15rem', fontWeight: 700 }}>
              Customer Parcels Queue
            </h2>
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Advance parcel status along: <strong>booked</strong> → <strong>in-transit</strong> →{' '}
              <strong>out-for-delivery</strong> → <strong>delivered</strong>.
            </p>
          </div>

          <div className="toolbar-row" style={{ marginBottom: '16px' }}>
            <SearchBar
              value={searchQuery}
              onChange={setSearchQuery}
              placeholder="Search tracking ID, customer, city, or hub..."
            />
            <FilterDropdown
              id="agentStatusFilter"
              value={statusFilter}
              onChange={setStatusFilter}
              options={STATUS_OPTIONS}
            />
          </div>

          {parcelsLoading ? (
            <LoadingSkeleton count={3} />
          ) : filteredParcels.length === 0 ? (
            <EmptyState
              title="No parcels found"
              description="Customer bookings will appear here automatically."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filteredParcels.map((parcel) => {
                const nextStatus = NEXT_STATUS_MAP[parcel.status];
                const isUpdating = updatingParcelId === parcel._id;

                return (
                  <article
                    key={parcel._id}
                    className="glass-card-hover"
                    style={{
                      padding: '16px',
                      borderRadius: '14px',
                      background: 'rgba(9, 13, 24, 0.5)',
                      border: '1px solid var(--border-glass)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '10px', flexWrap: 'wrap' }}>
                      <div>
                        <div className="mono" style={{ fontWeight: 700, fontSize: '0.96rem' }}>
                          {parcel.trackingId}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          Customer: <strong style={{ color: 'var(--text-main)' }}>{parcel.customerId?.name || 'Unknown'}</strong>
                          {parcel.customerId?.email ? ` (${parcel.customerId.email})` : ''}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        {parcel.serviceType === 'express' && (
                          <span className="express-pill">EXPRESS</span>
                        )}
                        <StatusBadge status={parcel.status} />
                      </div>
                    </div>

                    <div className="parcel-meta-grid">
                      <div>
                        <span className="meta-label">Route</span>
                        <span className="meta-value">
                          {parcel.originHubId?.city || 'Origin'} → {parcel.destinationCity}
                        </span>
                      </div>
                      <div>
                        <span className="meta-label">Weight / Charge</span>
                        <span className="meta-value">
                          {parcel.weightKg} kg · <span className="meta-charge mono">₹{parcel.charge}</span>
                        </span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelectedParcel(parcel)}
                      >
                        Timeline
                      </button>

                      {nextStatus && (
                        <button
                          type="button"
                          className="btn btn-lime btn-sm"
                          disabled={isUpdating}
                          onClick={() => handleAdvanceParcel(parcel)}
                        >
                          {isUpdating ? 'Updating...' : `Advance → ${nextStatus}`}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <section className="glass-panel">
            <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem', fontWeight: 700 }}>
              Hub Operations
            </h2>

            {hubsLoading ? (
              <LoadingSkeleton count={2} />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '320px', overflowY: 'auto' }}>
                {hubs.map((hub) => (
                  <div
                    key={hub._id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '12px 14px',
                      borderRadius: '12px',
                      background: 'rgba(9, 13, 24, 0.5)',
                      border: '1px solid var(--border-glass)',
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>{hub.name}</div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                        {hub.city} · {hub.pincode}
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${hub.isOperational ? 'btn-ghost' : 'btn-lime'}`}
                      disabled={togglingHubId === hub._id}
                      onClick={() => handleToggleHub(hub._id)}
                    >
                      {togglingHubId === hub._id
                        ? 'Saving...'
                        : hub.isOperational
                          ? 'Set Offline'
                          : 'Activate'}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="glass-panel">
            <h2 style={{ margin: '0 0 12px', fontSize: '1.08rem', fontWeight: 700 }}>
              Delivery Activity Log
            </h2>
            {activityLog.length === 0 ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
                Hub toggles and parcel status updates from this session will appear here.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {activityLog.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.84rem',
                      paddingBottom: '8px',
                      borderBottom: '1px solid var(--border-glass)',
                    }}
                  >
                    <div>
                      <strong style={{ display: 'block' }}>{item.title}</strong>
                      <span style={{ color: 'var(--text-secondary)' }}>{item.detail}</span>
                    </div>
                    <span className="mono" style={{ color: 'var(--text-muted)', fontSize: '0.76rem' }}>
                      {item.time}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {selectedParcel && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Parcel timeline"
          onClick={() => setSelectedParcel(null)}
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <span className="parcel-id-label">Parcel Tracking</span>
                <h2 className="mono" style={{ margin: 0, fontSize: '1.15rem' }}>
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

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <StatusBadge status={selectedParcel.status} />
              <span className="mono" style={{ color: 'var(--accent-lime)', fontWeight: 700 }}>
                ₹{selectedParcel.charge}
              </span>
            </div>

            <TrackingTimeline status={selectedParcel.status} />
          </div>
        </div>
      )}
    </div>
  );
}
