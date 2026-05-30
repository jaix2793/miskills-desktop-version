"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Payment } from "@/types/admin.payment"

type Props = {
  open: boolean
  onClose: () => void
  payment: Payment | null
}

export default function ViewPaymentDialog({
  open,
  onClose,
  payment,
}: Props) {
  if (!payment) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-h-[98vh] sm:max-w-4xl rounded-[8px] bg-black/80!">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold!">
            Payment Details
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6! max-h-[70vh] overflow-y-auto! pb-2!">

          {/* USER */}
          <Section title="User">
            <Info label="Name" value={payment.user?.name} />
            <Info label="Email" value={payment.user?.email} />
            <Info label="Phone" value={payment.user?.phoneNumber} />
          </Section>

          {/* PAYMENT */}
          <Section title="Payment">
            <Info label="Amount" value={`₹ ${payment.amount}`} />
            <Info label="GST" value={`₹ ${payment.gst}`} />
            <Info label="Currency" value={payment.currency} />
            <Info label="Status" value={payment.status} />
            <Info
              label="Date"
              value={payment.createdAt.slice(0, 10)}
            />
            <Info label="Method" value={payment.paymentMethod} />
            <Info label="Order ID" value={payment.razorpayOrderId} />
            <Info label="Payment ID" value={payment.razorpayPaymentId} />
          </Section>

          {/* SUBSCRIPTIONS */}
          <Section title="Subscriptions">
            {payment.subcategoryItems.length === 0 ? (
              <Empty text="No subscription items" />
            ) : (
              <>
                {payment.subcategoryItems.map((item) => (
                  <div
                    key={item._id}
                    className="col-span-1 rounded-[8px] border border-white/30 p-3! space-y-1!"
                  >
                    <p className="font-semibold! text-lg!">
                      {item.subcategoryId.name}
                    </p>
                    <p className="text-base text-white">
                      {item.categoryId.name}
                    </p>
                    <p className="text-base">
                      Mode: {item.subscriptionMode} •{" "}
                      {item.durationMonths} months
                    </p>
                    <p className="text-base">
                      ₹ {item.pricing.totalPrice} (GST {item.pricing.gstPercent}%)
                    </p>
                  </div>
                ))}
              </>
            )}
          </Section>
        </div>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */

function Section({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-3!">
      <h3 className="text-2xl! font-semibold!">{title}</h3>
      <div className="grid! grid-cols-2! gap-4!">
        {children}
      </div>
    </div>
  )
}

function Info({ label, value }: { label: string; value: any }) {
  return (
    <div>
      <p className="text-base text-white/70">{label}:</p>
      <p className="text-lg">{value ?? "-"}</p>
    </div>
  )
}

function Empty({ text }: { text: string }) {
  return <p className="text-base text-white/70">{text}</p>
}
