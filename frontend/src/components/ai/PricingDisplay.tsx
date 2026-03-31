import { SlotPricing, ChargerType } from '../../types';
import Badge from '../ui/Badge';

interface PricingDisplayProps {
  prices: SlotPricing[];
}

const chargerLabel: Record<ChargerType, string> = {
  [ChargerType.AC_SLOW]: 'AC Slow',
  [ChargerType.AC_FAST]: 'AC Fast',
  [ChargerType.DC_FAST]: 'DC Fast',
};

export default function PricingDisplay({ prices }: PricingDisplayProps) {
  return (
    <div className="space-y-3">
      {prices.map((p) => (
        <div key={p.slotId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div>
            <p className="text-sm font-medium text-gray-900">Slot {p.slotNumber}</p>
            <p className="text-xs text-gray-500">{chargerLabel[p.chargerType]}</p>
          </div>
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">{'\u20B9'}{p.dynamicPrice.toFixed(2)}<span className="text-xs font-normal text-gray-500">/hr</span></p>
            {p.multiplier !== 1.0 && (
              <Badge color={p.multiplier > 1 ? 'red' : 'green'}>
                {p.multiplier > 1 ? '+' : ''}{((p.multiplier - 1) * 100).toFixed(0)}%
              </Badge>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
