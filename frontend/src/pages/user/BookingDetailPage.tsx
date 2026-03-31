import { useParams, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { useBooking, useCancelBooking } from '../../hooks/useBookings';
import { usePayment, useCreateOrder, useVerifyPayment } from '../../hooks/usePayments';
import { useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Spinner from '../../components/ui/Spinner';
import { BookingStatus } from '../../types';
import {
  CreditCardIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  ClockIcon,
  BoltIcon,
  MapPinIcon,
  CalendarDaysIcon,
  ArrowLeftIcon,
} from '@heroicons/react/24/solid';
import toast from 'react-hot-toast';

declare global {
  interface Window { Razorpay: any; }
}

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (document.getElementById('razorpay-script')) { resolve(true); return; }
    const script = document.createElement('script');
    script.id = 'razorpay-script';
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

const STEPS = [
  { key: 'PENDING', label: 'Booked', icon: CalendarDaysIcon },
  { key: 'PAID', label: 'Paid', icon: CreditCardIcon },
  { key: 'CONFIRMED', label: 'Confirmed', icon: CheckCircleIcon },
  { key: 'COMPLETED', label: 'Completed', icon: BoltIcon },
] as const;

function stepIndex(status: string, hasPaid: boolean) {
  if (status === 'CANCELLED') return -1;
  if (status === 'COMPLETED') return 3;
  if (status === 'CONFIRMED') return 2;
  if (hasPaid) return 1;
  return 0;
}

export default function BookingDetailPage() {
  const { id } = useParams<{ id: string }>();
  const bookingId = Number(id);
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user } = useAuthStore();
  const { data: booking, isLoading } = useBooking(bookingId);
  const { data: payment, isLoading: paymentLoading } = usePayment(bookingId);
  const cancelBooking = useCancelBooking();
  const createOrder = useCreateOrder();
  const verifyPayment = useVerifyPayment();

  if (isLoading) return <Spinner className="py-20" />;
  if (!booking) return <div className="text-center py-20 text-gray-500">Booking not found</div>;

  const canCancel = booking.status === BookingStatus.PENDING || booking.status === BookingStatus.CONFIRMED;
  const needsPayment = booking.status === BookingStatus.PENDING && !payment && !paymentLoading;
  const isCancelled = booking.status === BookingStatus.CANCELLED;
  const currentStep = stepIndex(booking.status, !!payment && payment.status === 'SUCCESS');

  const handlePayNow = async () => {
    const loaded = await loadRazorpayScript();
    if (!loaded) { toast.error('Failed to load payment gateway.'); return; }
    createOrder.mutate(bookingId, {
      onSuccess: (orderData) => {
        const rzp = new window.Razorpay({
          key: orderData.razorpayKeyId,
          amount: orderData.amount * 100,
          currency: orderData.currency,
          name: 'EV Charge',
          description: `Booking #${booking.id} — Slot ${booking.slotNumber}`,
          order_id: orderData.transactionId,
          handler: (res: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) => {
            verifyPayment.mutate(
              { razorpayOrderId: res.razorpay_order_id, razorpayPaymentId: res.razorpay_payment_id, razorpaySignature: res.razorpay_signature },
              { onSuccess: () => { toast.success('Payment successful!'); queryClient.invalidateQueries({ queryKey: ['booking', bookingId] }); queryClient.invalidateQueries({ queryKey: ['payment', bookingId] }); } }
            );
          },
          prefill: { name: user?.name || '', email: user?.email || '' },
          theme: { color: '#059669' },
          modal: { ondismiss: () => toast('Payment cancelled', { icon: 'ℹ️' }) },
        });
        rzp.open();
      },
    });
  };

  const payStatusCfg: Record<string, { icon: typeof CheckCircleIcon; color: string; bg: string }> = {
    SUCCESS: { icon: CheckCircleIcon, color: 'text-emerald-600', bg: 'bg-emerald-50 border-emerald-200' },
    PENDING: { icon: ArrowPathIcon, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
    FAILED: { icon: XCircleIcon, color: 'text-red-600', bg: 'bg-red-50 border-red-200' },
    REFUNDED: { icon: ArrowPathIcon, color: 'text-blue-600', bg: 'bg-blue-50 border-blue-200' },
  };

  return (
    <div>
      {/* ── Hero Banner ──────────────────────── */}
      <section className="relative bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-32 -right-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -left-32 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 animate-fade-in-up">
          <button onClick={() => navigate(-1)} className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-emerald-400 transition-colors mb-5">
            <ArrowLeftIcon className="h-4 w-4" /> Back
          </button>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white">Booking #{booking.id}</h1>
              <p className="text-gray-400 mt-1 flex items-center gap-1.5">
                <MapPinIcon className="h-4 w-4" />
                <span className="cursor-pointer hover:text-emerald-400 transition-colors" onClick={() => navigate(`/stations/${booking.stationId}`)}>{booking.stationName}</span>
              </p>
            </div>
            <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold ${
              isCancelled ? 'bg-red-500/20 text-red-300 border border-red-500/30'
              : booking.status === BookingStatus.COMPLETED ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
            }`}>
              <span className={`h-2 w-2 rounded-full ${isCancelled ? 'bg-red-400' : booking.status === BookingStatus.COMPLETED ? 'bg-emerald-400' : 'bg-amber-400 animate-pulse'}`} />
              {booking.status}
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Progress Timeline ──────────────── */}
        {!isCancelled && (
          <div className="mb-8 animate-fade-in-up animate-stagger-1">
            <div className="flex items-center justify-between">
              {STEPS.map((step, i) => {
                const done = i <= currentStep;
                const active = i === currentStep;
                return (
                  <div key={step.key} className="flex-1 flex flex-col items-center relative">
                    {i > 0 && (
                      <div className={`absolute top-5 right-1/2 w-full h-0.5 -z-10 transition-colors duration-500 ${i <= currentStep ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                    )}
                    <div className={`relative z-10 w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 ${
                      done ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/30' : 'bg-gray-100 text-gray-400'
                    } ${active ? 'ring-4 ring-emerald-500/20 scale-110' : ''}`}>
                      <step.icon className="h-5 w-5" />
                    </div>
                    <span className={`mt-2 text-xs font-medium ${done ? 'text-emerald-600' : 'text-gray-400'}`}>{step.label}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* ── Details Card ────────────────── */}
          <Card variant="elevated" className="lg:col-span-2 p-6 animate-fade-in-up animate-stagger-2">
            <h2 className="text-lg font-bold text-gray-900 mb-5">Booking Details</h2>
            <dl className="space-y-4">
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-gray-500"><BoltIcon className="h-4 w-4" /> Slot</dt>
                <dd className="font-medium text-gray-900">{booking.slotNumber}</dd>
              </div>
              <div className="h-px bg-gray-100" />
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-gray-500"><ClockIcon className="h-4 w-4" /> Start</dt>
                <dd className="text-gray-900">{format(new Date(booking.startTime), 'MMM d, yyyy h:mm a')}</dd>
              </div>
              <div className="h-px bg-gray-100" />
              <div className="flex items-center justify-between">
                <dt className="flex items-center gap-2 text-gray-500"><ClockIcon className="h-4 w-4" /> End</dt>
                <dd className="text-gray-900">{format(new Date(booking.endTime), 'MMM d, yyyy h:mm a')}</dd>
              </div>
              <div className="h-px bg-gray-100" />
              <div className="flex items-center justify-between pt-2">
                <dt className="font-semibold text-gray-700">Total</dt>
                <dd className="text-2xl font-bold text-gray-900">{'\u20B9'}{booking.totalAmount.toFixed(2)}</dd>
              </div>
            </dl>
          </Card>

          {/* ── Sidebar ────────────────────── */}
          <div className="space-y-5 animate-fade-in-up animate-stagger-3">
            {/* Payment status */}
            {payment && (
              <Card variant="elevated" className={`p-5 border ${payStatusCfg[payment.status]?.bg || 'bg-gray-50 border-gray-200'}`}>
                <div className="flex items-center gap-2 mb-3">
                  {(() => { const c = payStatusCfg[payment.status]; const I = c?.icon || CreditCardIcon; return <I className={`h-5 w-5 ${c?.color || 'text-gray-600'}`} />; })()}
                  <h3 className="font-bold text-gray-900">Payment</h3>
                </div>
                <dl className="text-sm space-y-2">
                  <div className="flex justify-between"><dt className="text-gray-600">Status</dt><dd className="font-semibold">{payment.status}</dd></div>
                  <div className="flex justify-between"><dt className="text-gray-600">Amount</dt><dd className="font-semibold">{'\u20B9'}{payment.amount.toFixed(2)}</dd></div>
                  {payment.paymentMethod && <div className="flex justify-between"><dt className="text-gray-600">ID</dt><dd className="font-mono text-xs">{payment.paymentMethod}</dd></div>}
                </dl>
              </Card>
            )}

            {/* Pay Now */}
            {needsPayment && (
              <Button onClick={handlePayNow} loading={createOrder.isPending} className="w-full">
                <CreditCardIcon className="h-5 w-5 mr-2" />
                Pay Now — {'\u20B9'}{booking.totalAmount.toFixed(2)}
              </Button>
            )}

            {/* Cancel */}
            {canCancel && (
              <Button variant="danger" onClick={() => cancelBooking.mutate(booking.id)} loading={cancelBooking.isPending} className="w-full">
                Cancel Booking
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
