interface KpiCardProps {
  label: string;
  value: string | number;
  subtext?: string;
  variant?: 'neutral' | 'up' | 'dn' | 'warn';
}

export function KpiCard({ label, value, subtext, variant = 'neutral' }: KpiCardProps) {
  const variants = {
    neutral: 'border-border text-text',
    up: 'border-up text-up',
    dn: 'border-dn text-dn',
    warn: 'border-warn text-warn',
  };

  return (
    <div className={`border ${variants[variant]} rounded-lg p-4 bg-bg2 flex flex-col gap-2`}>
      <div className="text-sm font-medium text-text2">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
      {subtext && <div className="text-xs text-text3">{subtext}</div>}
    </div>
  );
}
