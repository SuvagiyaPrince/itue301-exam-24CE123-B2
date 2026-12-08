export default function FilterDropdown({
  id = 'statusFilter',
  label,
  value,
  onChange,
  options = [],
}) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      {label && (
        <label
          htmlFor={id}
          style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', fontWeight: 500 }}
        >
          {label}
        </label>
      )}
      <select
        id={id}
        className="filter-select"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((opt) => {
          const optValue = typeof opt === 'string' ? opt : opt.value;
          const optLabel = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={optValue} value={optValue}>
              {optLabel}
            </option>
          );
        })}
      </select>
    </div>
  );
}
