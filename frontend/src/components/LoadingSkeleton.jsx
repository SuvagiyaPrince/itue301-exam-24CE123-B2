export default function LoadingSkeleton({ count = 3 }) {
  return (
    <div className="skeleton-grid" role="status" aria-label="Loading content">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="skeleton-card" />
      ))}
    </div>
  );
}
