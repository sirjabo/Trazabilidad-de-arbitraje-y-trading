interface PanelProps {
  title?: string;
  children: React.ReactNode;
  className?: string;
}

export function Panel({ title, children, className = '' }: PanelProps) {
  return (
    <div className={`bg-bg2 border border-border rounded-lg p-6 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4 text-text">{title}</h3>}
      {children}
    </div>
  );
}
