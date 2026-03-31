import clsx from 'clsx';
import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  hover?: boolean;
  variant?: 'default' | 'elevated' | 'glass';
}

export default function Card({ children, className, onClick, hover, variant = 'default' }: CardProps) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-2xl transition-all duration-300',
        {
          'bg-white border border-gray-100 shadow-sm shadow-gray-100/50': variant === 'default',
          'bg-white border border-gray-100 shadow-md shadow-gray-200/50': variant === 'elevated',
          'bg-white/80 backdrop-blur-lg border border-white/20 shadow-sm': variant === 'glass',
        },
        hover && 'hover:shadow-lg hover:shadow-emerald-100/50 hover:border-emerald-200/50 hover:-translate-y-0.5 cursor-pointer',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}
