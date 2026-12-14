export function ValueBar({ value, max, color }) {
    const pct = Math.min(100, Math.max(0, (value / max) * 100));
    return (
        <div style={{ width: '100%', height: '4px', background: 'var(--md-sys-color-surface)', borderRadius: '2px', marginTop: '8px', overflow: 'hidden' }}>
            <div style={{ width: `${pct}%`, height: '100%', background: color, borderRadius: '2px', transition: 'width 1s ease' }} />
        </div>
    );
}

export default function MetricCard({ icon, title, value, unit, status, statusColor, accentColor, valueColor, extra, barValue, barMax }) {
    return (
        <section
            className="card"
            style={{
                padding: 'var(--spacing-md)',
                background: accentColor
                    ? `linear-gradient(180deg, var(--md-sys-color-surface-variant) 40%, ${accentColor} 400%)`
                    : 'var(--md-sys-color-surface-variant)',
            }}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--md-sys-color-on-surface-variant)', marginBottom: 'var(--spacing-sm)' }}>
                {icon}
                <span className="text-label" style={{ fontWeight: 600 }}>{title}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 'auto', marginBottom: extra ? '4px' : '8px' }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '4px' }}>
                    <span className="text-headline" style={{ fontSize: '2.5rem', fontWeight: 500, lineHeight: 1, color: valueColor || 'inherit' }}>
                        {value}
                    </span>
                    {unit && value !== '--' && (
                        <span className="text-body" style={{ opacity: 0.7, fontSize: '1rem', color: valueColor || 'inherit' }}>
                            {unit}
                        </span>
                    )}
                </div>
                {status && (
                    <div style={{ textAlign: 'right' }}>
                        <p className="text-body" style={{ color: statusColor || accentColor, fontWeight: 600, fontSize: '0.9rem' }}>
                            {status}
                        </p>
                    </div>
                )}
            </div>
            {extra}
            {barMax !== undefined && <ValueBar value={barValue} max={barMax} color={accentColor} />}
        </section>
    );
}
