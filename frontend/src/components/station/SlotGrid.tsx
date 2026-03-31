import { SlotResponse } from '../../types';
import SlotCard from './SlotCard';

interface SlotGridProps {
  slots: SlotResponse[];
  onBook?: (slot: SlotResponse) => void;
}

export default function SlotGrid({ slots, onBook }: SlotGridProps) {
  if (!slots || slots.length === 0) {
    return <p className="text-sm text-gray-500 py-4">No charging slots available.</p>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {slots.map((slot) => (
        <SlotCard key={slot.id} slot={slot} onBook={onBook} />
      ))}
    </div>
  );
}
