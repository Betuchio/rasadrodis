import { HTMLAttributes } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export function Card({ children, className = '', ...props }: CardProps) {
  return (
    <div
      className={`bg-slate-800 border border-slate-700 rounded-xl p-4 ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
