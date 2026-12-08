import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import TrackingTimeline from '../components/TrackingTimeline';
import LoadingSkeleton from '../components/LoadingSkeleton';
import EmptyState from '../components/EmptyState';

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000';

export default function DashboardPage() {
  const [parcels, setParcels] = useState([]);
  const [hubsCount, setHubsCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const { customer, token, logout } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          fetch(`${API_URL}/api/v1/parcels/my`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`${API_URL}/api/v1/hubs`),
        ]);

        if (parcelsRes.status === 401) {
          logout();
          navigate('/');
          return;
        }

        const parcelsData = await parcelsRes.json();
        const hubsData = await hubsRes.json();

        if (!parcelsRes.ok) {
          throw new Error(parcelsData.message || 'Failed to load dashboard data');
        }

        if (active) {
          setParcels(parcelsData.parcels || []);
          const operational = (hubsData.hubs || []).filter((h) => h.isOperational).length;
          setHubsCount(operational);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load dashboard metrics.');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [token, logout, navigate]);

  const totalParcels = parcels.length;
  const pendingDeliveries = parcels.filter((p) => p.status === 'booked' || p.status === 'out-for-delivery').length;
  const inTransitCount = parcels.filter((p) => p.status === 'in-transit').length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;

  const recentParcels = parcels.slice(0, 5);
  const featuredParcel =
    parcels.find((p) => p.status !== 'delivered' && p.status !== 'cancelled') || parcels[0];

  const statusBreakdown = [
    { key: 'booked', label: 'Booked', count: parcels.filter((p) => p.status === 'booked').length, color: 'var(--accent-blue)' },
    { key: 'in-transit', label: 'In Transit', count: inTransitCount, color: 'var(--warning)' },
    { key: 'out-for-delivery', label: 'Out for Delivery', count: parcels.filter((p) => p.status === 'out-for-delivery').length, color: 'var(--purple)' },
    { key: 'delivered', label: 'Delivered', count: deliveredCount, color: 'var(--accent-lime)' },
  ];

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome back, {customer?.name?.split(' ')[0] || 'Customer'}</h1>
          <p className="page-subtitle">
            Real-time overview of your shipments across {hubsCount} operational courier hubs.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Link to="/my-parcels" className="btn btn-ghost">
            View All Parcels
          </Link>
          <Link to="/book" className="btn btn-lime">
            + Quick Book Parcel
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <LoadingSkeleton count={4} />
      ) : (
        <>
          <div className="stats-grid">
            <StatCard
              label="Total Parcels"
              value={totalParcels}
              hint="All shipments booked on your account"
              tone="blue"
              icon={
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" />
                </svg>
              }
            />
            <StatCard
              label="Pending Deliveries"
              value={pendingDeliveries}
              hint="Booked or out for final delivery"
              tone="purple"
              icon={
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <polyline points="12 6 12 12 16 14" />
                </svg>
              }
            />
            <StatCard
              label="In Transit"
              value={inTransitCount}
              hint="Currently moving between hubs"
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
              label="Delivered Parcels"
              value={deliveredCount}
              hint="Successfully completed deliveries"
              tone="lime"
              icon={
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                  <polyline points="22 4 12 14.01 9 11.01" />
                </svg>
              }
            />
          </div>

          <div className="dashboard-split">
            <section className="glass-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <div>
                  <h2 style={{ margin: 0, fontSize: '1.12rem', fontWeight: 700 }}>Recent Parcel Activity</h2>
                  <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    Latest bookings and current delivery states
                  </p>
                </div>
                <Link to="/my-parcels" style={{ color: 'var(--accent-lime)', fontSize: '0.85rem', fontWeight: 600 }}>
                  Manage all →
                </Link>
              </div>

              {recentParcels.length === 0 ? (
                <EmptyState
                  title="No shipments yet"
                  description="Book your first parcel to start tracking live hub dispatches."
                  action={
                    <Link to="/book" className="btn btn-lime btn-sm">
                      Book a Parcel
                    </Link>
                  }
                />
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {recentParcels.map((p) => (
                    <div
                      key={p._id}
                      className="glass-card-hover"
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '14px 16px',
                        borderRadius: '12px',
                        background: 'rgba(9, 13, 24, 0.5)',
                        border: '1px solid var(--border-glass)',
                      }}
                    >
                      <div>
                        <div className="mono" style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                          {p.trackingId}
                        </div>
                        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '3px' }}>
                          {p.originHubId?.city || 'Origin'} → {p.destinationCity} · {p.weightKg} kg
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span className="mono" style={{ color: 'var(--accent-lime)', fontWeight: 700 }}>
                          ₹{p.charge}
                        </span>
                        <StatusBadge status={p.status} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <section className="glass-panel">
                <h2 style={{ margin: '0 0 14px', fontSize: '1.1rem', fontWeight: 700 }}>
                  Shipment Status Overview
                </h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {statusBreakdown.map((item) => {
                    const pct = totalParcels > 0 ? Math.round((item.count / totalParcels) * 100) : 0;
                    return (
                      <div key={item.key}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.83rem', marginBottom: '6px' }}>
                          <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                          <span className="mono" style={{ fontWeight: 700 }}>
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div style={{ height: '7px', borderRadius: '999px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                          <div
                            style={{
                              width: `${pct}%`,
                              height: '100%',
                              background: item.color,
                              borderRadius: '999px',
                              transition: 'width 400ms ease',
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="glass-panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                  <h2 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700 }}>
                    Tracking Overview
                  </h2>
                  {featuredParcel && (
                    <span className="mono" style={{ fontSize: '0.78rem', color: 'var(--accent-lime)' }}>
                      {featuredParcel.trackingId}
                    </span>
                  )}
                </div>

                {featuredParcel ? (
                  <TrackingTimeline status={featuredParcel.status} />
                ) : (
                  <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    No active parcel to track yet.
                  </p>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
