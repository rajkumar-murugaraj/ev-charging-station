import { BoltIcon } from '@heroicons/react/24/solid';
import { SlotResponse, SlotStatus, ChargerType } from '../../types';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import clsx from 'clsx';

interface SlotCardProps {
  slot: SlotResponse;
  onBook?: (slot: SlotResponse) => void;
}

const chargerLabel: Record<ChargerType, string> = {
  [ChargerType.AC_SLOW]: 'AC Slow',
  [ChargerType.AC_FAST]: 'AC Fast',
  [ChargerType.DC_FAST]: 'DC Fast',
};

const statusColor: Record<SlotStatus, 'green' | 'red' | 'yellow'> = {
  [SlotStatus.AVAILABLE]: 'green',
  [SlotStatus.OCCUPIED]: 'red',
  [SlotStatus.MAINTENANCE]: 'yellow',
};

export default function SlotCard({ slot, onBook }: SlotCardProps) {
  return (
    <div className={clsx(
      'border rounded-lg p-4 transition-colors',
      slot.status === SlotStatus.AVAILABLE ? 'border-green-200 bg-green-50/50' : 'border-gray-200 bg-gray-50'
    )}>
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-gray-900">Slot {slot.slotNumber}</span>
        <Badge color={statusColor[slot.status]}>{slot.status}</Badge>
      </div>
      <div className="flex items-center gap-1 text-sm text-gray-600 mb-1">
        <BoltIcon className="h-4 w-4" />
        {chargerLabel[slot.chargerType]}
      </div>
      <p className="text-lg font-semibold text-gray-900">{'\u20B9'}{slot.pricePerHour.toFixed(2)}<span className="text-sm font-normal text-gray-500">/hr</span></p>
      {slot.status === SlotStatus.AVAILABLE && onBook && (
        <Button size="sm" className="w-full mt-3" onClick={() => onBook(slot)}>
          Book Now
        </Button>
      )}
    </div>
  );
}
