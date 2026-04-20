interface BadgeProps {
  variant?: 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  children: React.ReactNode;
}

export function Badge({ variant = 'info', children }: BadgeProps) {
  const variants = {
    success: 'bg-up/20 text-up border border-up/30',
    warning: 'bg-warn/20 text-warn border border-warn/30',
    danger: 'bg-dn/20 text-dn border border-dn/30',
    info: 'bg-accent/20 text-accent border border-accent/30',
    neutral: 'bg-bg2 text-text2 border border-border',
  };

  return (
    <span className={`inline-block px-3 py-1 rounded text-sm font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}
