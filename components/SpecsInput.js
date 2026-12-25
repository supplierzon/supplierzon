'use client';

export default function SpecsInput({ fieldsText, specs, onChange }) {
  const fields = (fieldsText || '')
    .split(',')
    .map((f) => f.trim())
    .filter(Boolean);

  if (fields.length === 0) return null;

  return (
    <div className="form-full" style={{ background: '#f8fafc', padding: 12, borderRadius: 10, border: '1px solid #e2e8f0' }}>
      <label className="form-label" style={{ marginBottom: 8, display: 'block' }}>
        Category-Specific Specs
      </label>
      <div className="form-grid">
        {fields.map((field) => (
          <div key={field}>
            <label className="form-label">{field}</label>
            <input
              className="form-input"
              placeholder={`Enter ${field}`}
              value={specs?.[field] || ''}
              onChange={(e) => onChange({ ...(specs || {}), [field]: e.target.value })}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
