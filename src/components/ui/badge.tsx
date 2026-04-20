interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger';
}

export function Badge({ children, variant = 'default' }: BadgeProps) {
  const variants = {
    default: 'bg-slate-600 text-slate-200',
    success: 'bg-green-600/20 text-green-400 border border-green-600/30',
    warning: 'bg-amber-600/20 text-amber-400 border border-amber-600/30',
    danger: 'bg-red-600/20 text-red-400 border border-red-600/30',
  };

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${variants[variant]}`}>
      {children}
    </span>
  );
}
