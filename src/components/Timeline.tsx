import type { PublicOrder } from "@/lib/order-access";

export default function Timeline({ o }: { o: PublicOrder }) {
  const paid = o.paymentStatus === "PAYMENT_CONFIRMED";

  const rank =
    {
      PENDING: 0,
      PROCESSING: 1,
      DISPATCHED: 2,
      DELIVERED: 3,
      CANCELLED: -1,
    }[o.fulfilmentStatus] ?? 0;

  const payText =
    {
      AWAITING_PAYMENT: "Awaiting your bank transfer",
      RECEIPT_SUBMITTED: "Receipt submitted — awaiting admin verification",
      PAYMENT_CONFIRMED: "Payment confirmed",
      PAYMENT_REJECTED: "Transfer could not be verified — please contact us",
    }[o.paymentStatus] ?? "Payment status unavailable";

  const steps = [
    {
      label: "Order placed",
      note: "We have your order",
      done: true,
    },
    {
      label: "Payment",
      note: payText,
      done: paid,
    },
    {
      label: "Processing",
      note:
        rank >= 1
          ? "Your order is being processed"
          : paid
            ? "Awaiting processing"
            : "After payment is confirmed",
      done: rank >= 1,
    },
    {
      label: "Dispatched",
      note:
        rank >= 2
          ? (o.trackingInfo ?? "On its way to you")
          : "Not yet dispatched",
      done: rank >= 2,
    },
    {
      label: "Delivered",
      note: rank >= 3 ? "Delivered" : "Not yet delivered",
      done: rank >= 3,
    },
  ];

  const current = steps.findIndex((s) => !s.done);

  return (
    <ol className="space-y-0">
      {steps.map((s, i) => (
        <li key={s.label} className="relative flex gap-5 pb-8 last:pb-0">
          {i < steps.length - 1 && (
            <span
              className={`absolute left-[11px] top-6 h-full w-px ${
                s.done ? "bg-ink" : "bg-line"
              }`}
            />
          )}

          <span
            className={`relative z-10 mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border text-[10px] ${
              s.done
                ? "border-ink bg-ink text-white"
                : i === current
                  ? "border-sand bg-white"
                  : "border-line bg-white"
            }`}
          >
            {s.done ? "✓" : ""}
          </span>

          <div>
            <p className="text-sm uppercase tracking-[0.15em]">{s.label}</p>
            <p className="mt-1 text-sm text-mute">{s.note}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
