import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="page-container">
      <div className="card">
        <h1 className="page-title">Delivery Agent Panel</h1>
        <p className="page-subtitle">
          Authorized agent workspace for updating parcel transit status and hub operations.
        </p>

        <div className="agent-placeholder">
          <h2>Parcel Status Updates</h2>
          <p className="muted-text">
            Status transition workflow: <strong>booked</strong> &rarr;{' '}
            <strong>in-transit</strong> &rarr; <strong>out-for-delivery</strong>{' '}
            &rarr; <strong>delivered</strong>.
          </p>
          <p className="muted-text">
            Placeholder: Agent parcel dispatch queue and status update controls appear here.
          </p>
        </div>
      </div>
    </div>
  );
}
