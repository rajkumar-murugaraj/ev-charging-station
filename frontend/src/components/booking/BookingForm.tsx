import { useState, useMemo } from 'react';
import { SlotResponse } from '../../types';
import Button from '../ui/Button';
import { useCreateBooking } from '../../hooks/useBookings';
import {
  BoltIcon,
  ClockIcon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SunIcon,
  MoonIcon,
} from '@heroicons/react/24/outline';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  addMinutes,
  isSameMonth,
  isSameDay,
  isBefore,
  startOfDay,
  setHours,
  setMinutes,
  isToday,
} from 'date-fns';

interface BookingFormProps {
  stationId: number;
  slot: SlotResponse;
  onSuccess: (bookingId: number) => void;
  onCancel: () => void;
}

const DURATIONS = [
  { label: '30 min', minutes: 30 },
  { label: '1 hour', minutes: 60 },
  { label: '1.5 hr', minutes: 90 },
  { label: '2 hours', minutes: 120 },
  { label: '3 hours', minutes: 180 },
  { label: '4 hours', minutes: 240 },
];

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface TimeSlotGroup {
  label: string;
  icon: typeof SunIcon;
  slots: Date[];
}

function groupTimeSlots(date: Date): TimeSlotGroup[] {
  const now = new Date();
  const morning: Date[] = [];
  const afternoon: Date[] = [];
  const evening: Date[] = [];

  for (let h = 6; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      const t = setMinutes(setHours(startOfDay(date), h), m);
      if (t <= now) continue;
      if (h < 12) morning.push(t);
      else if (h < 17) afternoon.push(t);
      else evening.push(t);
    }
  }

  return [
    { label: 'Morning', icon: SunIcon, slots: morning },
    { label: 'Afternoon', icon: SunIcon, slots: afternoon },
    { label: 'Evening', icon: MoonIcon, slots: evening },
  ].filter((g) => g.slots.length > 0);
}

/* ── Calendar Grid ─────────────────────────────── */
function CalendarGrid({
  selectedDate,
  onSelect,
}: {
  selectedDate: Date | null;
  onSelect: (d: Date) => void;
}) {
  const [viewMonth, setViewMonth] = useState(startOfMonth(new Date()));
  const today = startOfDay(new Date());

  const weeks = useMemo(() => {
    const monthStart = startOfMonth(viewMonth);
    const monthEnd = endOfMonth(viewMonth);
    const calStart = startOfWeek(monthStart);
    const calEnd = endOfWeek(monthEnd);
    const rows: Date[][] = [];
    let day = calStart;
    while (day <= calEnd) {
      const week: Date[] = [];
      for (let i = 0; i < 7; i++) {
        week.push(day);
        day = addDays(day, 1);
      }
      rows.push(week);
    }
    return rows;
  }, [viewMonth]);

  const canGoPrev = !isSameMonth(viewMonth, new Date());

  return (
    <div>
      {/* Month header */}
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => canGoPrev && setViewMonth(subMonths(viewMonth, 1))}
          className={`p-1.5 rounded-lg transition-colors ${canGoPrev ? 'hover:bg-gray-100 text-gray-600' : 'text-gray-200 cursor-not-allowed'}`}
          disabled={!canGoPrev}
        >
          <ChevronLeftIcon className="h-4 w-4" />
        </button>
        <span className="text-sm font-semibold text-gray-900">
          {format(viewMonth, 'MMMM yyyy')}
        </span>
        <button
          type="button"
          onClick={() => setViewMonth(addMonths(viewMonth, 1))}
          className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-600 transition-colors"
        >
          <ChevronRightIcon className="h-4 w-4" />
        </button>
      </div>

      {/* Weekday headers */}
      <div className="grid grid-cols-7 mb-1">
        {WEEKDAYS.map((w) => (
          <div key={w} className="text-center text-[10px] font-semibold text-gray-400 uppercase py-1">
            {w}
          </div>
        ))}
      </div>

      {/* Day grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {weeks.flat().map((day, i) => {
          const inMonth = isSameMonth(day, viewMonth);
          const isPast = isBefore(day, today);
          const isSelected = selectedDate && isSameDay(day, selectedDate);
          const isTodayDate = isToday(day);
          const disabled = !inMonth || isPast;

          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(day)}
              className={`
                relative h-9 w-full rounded-lg text-sm font-medium transition-all
                ${disabled
                  ? 'text-gray-200 cursor-default'
                  : isSelected
                  ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-200 scale-105'
                  : 'text-gray-700 hover:bg-emerald-50 hover:text-emerald-700'
                }
              `}
            >
              {format(day, 'd')}
              {isTodayDate && !isSelected && (
                <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-emerald-500" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Main BookingForm ──────────────────────────── */
export default function BookingForm({ stationId, slot, onSuccess, onCancel }: BookingFormProps) {
  const [step, setStep] = useState<'date' | 'time' | 'duration' | 'confirm'>('date');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<Date | null>(null);
  const [durationMin, setDurationMin] = useState<number>(60);
  const createBooking = useCreateBooking();

  // Group time slots by period
  const timeGroups = useMemo(() => {
    if (!selectedDate) return [];
    return groupTimeSlots(selectedDate);
  }, [selectedDate]);

  // Calculate end time & total
  const endTime = selectedTime ? addMinutes(selectedTime, durationMin) : null;
  const hours = durationMin / 60;
  const total = hours * slot.pricePerHour;

  const handleSubmit = () => {
    if (!selectedTime || !endTime) return;
    createBooking.mutate(
      {
        stationId,
        slotId: slot.id,
        startTime: selectedTime.toISOString(),
        endTime: endTime.toISOString(),
      },
      { onSuccess: (data) => onSuccess(data.id) }
    );
  };

  const STEPS = ['date', 'time', 'duration', 'confirm'] as const;
  const stepIndex = STEPS.indexOf(step);

  return (
    <div className="space-y-4">
      {/* Slot info */}
      <div className="flex items-center gap-3 bg-emerald-50 rounded-xl p-3.5 border border-emerald-100">
        <div className="h-10 w-10 rounded-lg bg-emerald-500 flex items-center justify-center shrink-0">
          <BoltIcon className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="font-semibold text-emerald-900">Slot {slot.slotNumber}</p>
          <p className="text-xs text-emerald-700">{slot.chargerType} · {'\u20B9'}{slot.pricePerHour.toFixed(2)}/hr</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-1 px-1">
        {STEPS.map((_, i) => (
          <div key={i} className="flex-1">
            <div className={`h-1.5 rounded-full transition-all duration-300 ${
              i <= stepIndex ? 'bg-emerald-500' : 'bg-gray-200'
            }`} />
          </div>
        ))}
      </div>

      {/* ── Step 1: Calendar ──────────────────────── */}
      {step === 'date' && (
        <div className="animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <CalendarDaysIcon className="h-5 w-5 text-emerald-600" />
            <h3 className="font-semibold text-gray-900">Pick a Date</h3>
          </div>
          <div className="border border-gray-100 rounded-xl p-3 bg-white">
            <CalendarGrid
              selectedDate={selectedDate}
              onSelect={(d) => {
                setSelectedDate(d);
                setSelectedTime(null); // reset time when date changes
                setStep('time');
              }}
            />
          </div>
        </div>
      )}

      {/* ── Step 2: Time (grouped) ────────────────── */}
      {step === 'time' && (
        <div className="animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <button type="button" onClick={() => setStep('date')} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <ChevronLeftIcon className="h-4 w-4 text-gray-500" />
            </button>
            <ClockIcon className="h-5 w-5 text-emerald-600" />
            <h3 className="font-semibold text-gray-900">
              Pick Time
              <span className="text-xs font-normal text-gray-400 ml-2">
                {selectedDate && format(selectedDate, 'EEE, MMM d')}
              </span>
            </h3>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar pr-1">
            {timeGroups.length > 0 ? timeGroups.map((group) => (
              <div key={group.label}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <group.icon className="h-3.5 w-3.5 text-gray-400" />
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">{group.label}</span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {group.slots.map((t) => {
                    const isActive = selectedTime && t.getTime() === selectedTime.getTime();
                    return (
                      <button
                        key={t.toISOString()}
                        type="button"
                        onClick={() => { setSelectedTime(t); setStep('duration'); }}
                        className={`py-2 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? 'bg-emerald-500 text-white shadow-sm shadow-emerald-200'
                            : 'text-gray-600 bg-gray-50 hover:bg-emerald-50 hover:text-emerald-700'
                        }`}
                      >
                        {format(t, 'h:mm a')}
                      </button>
                    );
                  })}
                </div>
              </div>
            )) : (
              <p className="text-center text-sm text-gray-400 py-8">No time slots available for this date</p>
            )}
          </div>
        </div>
      )}

      {/* ── Step 3: Duration ──────────────────────── */}
      {step === 'duration' && (
        <div className="animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <button type="button" onClick={() => setStep('time')} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <ChevronLeftIcon className="h-4 w-4 text-gray-500" />
            </button>
            <ClockIcon className="h-5 w-5 text-emerald-600" />
            <h3 className="font-semibold text-gray-900">How Long?</h3>
          </div>

          {/* Summary chip */}
          <div className="bg-gray-50 rounded-lg px-3 py-2 mb-3 flex items-center gap-2 text-sm text-gray-500">
            <CalendarDaysIcon className="h-4 w-4 shrink-0" />
            {selectedDate && format(selectedDate, 'EEE, MMM d')} at {selectedTime && format(selectedTime, 'h:mm a')}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DURATIONS.map((d) => {
              const active = durationMin === d.minutes;
              return (
                <button
                  key={d.minutes}
                  type="button"
                  onClick={() => { setDurationMin(d.minutes); setStep('confirm'); }}
                  className={`flex flex-col items-center py-3 rounded-xl border-2 transition-all ${
                    active
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-100 bg-white hover:border-emerald-200 hover:bg-emerald-50/50'
                  }`}
                >
                  <span className={`text-sm font-bold ${active ? 'text-emerald-700' : 'text-gray-900'}`}>
                    {d.label}
                  </span>
                  <span className="text-[11px] text-gray-400 mt-0.5">
                    {'\u20B9'}{(d.minutes / 60 * slot.pricePerHour).toFixed(0)}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Step 4: Confirm ───────────────────────── */}
      {step === 'confirm' && selectedTime && endTime && (
        <div className="animate-fade-in">
          <div className="flex items-center gap-2 mb-3">
            <button type="button" onClick={() => setStep('duration')} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <ChevronLeftIcon className="h-4 w-4 text-gray-500" />
            </button>
            <h3 className="font-semibold text-gray-900">Confirm Booking</h3>
          </div>

          <div className="bg-gradient-to-br from-gray-50 to-emerald-50/50 rounded-xl border border-gray-100 p-4 space-y-2.5">
            {[
              ['Date', format(selectedTime, 'EEE, MMM d, yyyy')],
              ['Time', `${format(selectedTime, 'h:mm a')}  →  ${format(endTime, 'h:mm a')}`],
              ['Duration', `${hours} ${hours === 1 ? 'hour' : 'hours'}`],
              ['Rate', `\u20B9${slot.pricePerHour.toFixed(2)}/hr`],
            ].map(([label, value], i) => (
              <div key={label}>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">{label}</span>
                  <span className="font-medium text-gray-900">{value}</span>
                </div>
                {i < 3 && <div className="h-px bg-gray-200/60 mt-2.5" />}
              </div>
            ))}
            <div className="h-px bg-emerald-200/70" />
            <div className="flex justify-between items-baseline pt-1">
              <span className="text-sm font-semibold text-gray-700">Total</span>
              <span className="text-2xl font-bold text-emerald-700">{'\u20B9'}{total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex gap-3 mt-4">
            <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">Cancel</Button>
            <Button onClick={handleSubmit} loading={createBooking.isPending} className="flex-1">
              <BoltIcon className="h-4 w-4 mr-1.5" />
              Book Now
            </Button>
          </div>
        </div>
      )}

      {/* Cancel link for non-confirm steps */}
      {step !== 'confirm' && (
        <div className="pt-1">
          <button
            type="button"
            onClick={onCancel}
            className="w-full text-sm text-gray-400 hover:text-gray-600 transition-colors py-2"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
