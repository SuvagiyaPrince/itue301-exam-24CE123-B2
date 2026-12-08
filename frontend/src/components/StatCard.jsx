export default function StatCard({ label, value, hint, icon, tone = 'lime' }) {
  return (
    <div className="glass-panel glass-card-hover stat-card">
      <div className="stat-card-top">
        <span className="stat-label">{label}</span>
        <div className={`stat-icon ${tone}`} aria-hidden="true">
          {icon}
        </div>
      </div>
      <div className="stat-value mono">{value}</div>
      {hint && <div className="stat-hint">{hint}</div>}
    </div>
  );
}
