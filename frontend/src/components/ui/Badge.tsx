import clsx from 'clsx';

interface BadgeProps {
  children: React.ReactNode;
  color?: 'green' | 'red' | 'yellow' | 'blue' | 'gray';
}

export default function Badge({ children, color = 'gray' }: BadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        {
          'bg-green-100 text-green-800': color === 'green',
          'bg-red-100 text-red-800': color === 'red',
          'bg-yellow-100 text-yellow-800': color === 'yellow',
          'bg-blue-100 text-blue-800': color === 'blue',
          'bg-gray-100 text-gray-800': color === 'gray',
        }
      )}
    >
      {children}
    </span>
  );
}
