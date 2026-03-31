import { BookingStatus } from '../../types';
import Badge from '../ui/Badge';

const statusConfig: Record<BookingStatus, { color: 'green' | 'red' | 'yellow' | 'blue' | 'gray'; label: string }> = {
  [BookingStatus.PENDING]: { color: 'yellow', label: 'Pending' },
  [BookingStatus.CONFIRMED]: { color: 'blue', label: 'Confirmed' },
  [BookingStatus.COMPLETED]: { color: 'green', label: 'Completed' },
  [BookingStatus.CANCELLED]: { color: 'red', label: 'Cancelled' },
};

export default function BookingStatusBadge({ status }: { status: BookingStatus }) {
  const config = statusConfig[status];
  return <Badge color={config.color}>{config.label}</Badge>;
}
