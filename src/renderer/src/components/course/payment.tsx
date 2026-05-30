"use client";

import { useEffect, useRef, useState } from "react";
import {
    ArrowLeft, Shield, Sparkles, GraduationCap,
    CreditCard, Calendar, Loader2, ArrowRight,
    MapPin, Armchair, Users,
} from "lucide-react";
import { useEnrollmentStore, type BillingCycle } from "@/store/enrollmentStore";
import EnrollmentLayout from "@/components/course/enrollment-layout";
import { paymentsService } from "@/services/payments.service";
import { toast } from "sonner";
import { EnrollmentPayload, SubcategoryItem } from "@/types/payment";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";

interface Props {
    onBack: () => void;
    onSuccess: () => void;
}

const POLL_INTERVAL = 5000;
const MAX_DURATION  = 5 * 60 * 1000;

function formatTime(t: string) {
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    const hour = h % 12 || 12;
    return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
}

export default function Payment({ onBack, onSuccess }: Props) {
    const {
        selectedCourse, learningMode,
        selectedLocation, selectedBatch, selectedSeat,
        billingCycle, setBillingCycle,
    } = useEnrollmentStore();

    const [loading,        setLoading]        = useState(false);
    const [polling,        setPolling]        = useState(false);
    const [selectedMonths, setSelectedMonths] = useState(1);
    const [showFullDialog, setShowFullDialog] = useState(false);
    const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => () => {
        if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    }, []);

    const isService = (selectedCourse?.durationMonths ?? 0) === 0;

    useEffect(() => {
        if (isService) setBillingCycle("full");
    }, [isService]);

    if (!selectedCourse) return null;

    const isOffline  = learningMode === "offline";
    const plan       = isOffline ? selectedCourse.plans.offline : selectedCourse.plans.online;
    const monthlyAmt = plan.monthlyPrice;
    const totalAmt   = plan.totalPrice;
    const gstRate    = 0.18;

    const basePayable  = billingCycle === "monthly" ? monthlyAmt * selectedMonths : totalAmt;
    const seatFee      = 0;
    const gstAmt       = Number(((basePayable + seatFee) * gstRate).toFixed(2));
    const payableNow   = Number((basePayable + seatFee + gstAmt).toFixed(2));

    const fullGst      = Number(((totalAmt   + seatFee) * gstRate).toFixed(2));
    const fullTotal    = Number((totalAmt    + seatFee + fullGst).toFixed(2));
    const monthlyGst   = Number(((monthlyAmt + seatFee) * gstRate).toFixed(2));
    const monthlyTotal = Number((monthlyAmt  + seatFee + monthlyGst).toFixed(2));

    // ── Polling ───────────────────────────────────────────────────────────────

    function startPolling(razorpayOrderId: string) {
        setPolling(true);
        const startTime = Date.now();
        pollTimerRef.current = setInterval(async () => {
            try {
                const res    = await paymentsService.getOrderStatus(razorpayOrderId);
                const status = res.data?.data?.payment?.status;
                if (["paid", "PAID"].includes(status)) {
                    clearInterval(pollTimerRef.current!);
                    setPolling(false); setLoading(false);
                    toast.success("Payment confirmed 🎉");
                    onSuccess(); return;
                }
                if (Date.now() - startTime > MAX_DURATION) {
                    clearInterval(pollTimerRef.current!);
                    setPolling(false); setLoading(false);
                    toast.warning("Payment is taking longer than usual. Check back soon.");
                }
            } catch { /* silent retry */ }
        }, POLL_INTERVAL);
    }

    function openCheckoutLink(url: string) {
        if (
            typeof window !== "undefined" &&
            typeof (window as any).api === "object" &&
            (window as any).api !== null &&
            "openExternal" in (window as any).api
        ) {
            ((window as any).api as { openExternal: (url: string) => void }).openExternal(url);
        } else {
            window.open(url, "_blank");
        }
    }

    async function handlePay() {
        if (!selectedCourse) return;

        // Online mode — show "batches full" dialog instead of proceeding to payment
        if (!isOffline) {
            setShowFullDialog(true);
            return;
        }

        setLoading(true);
        try {
            const subscriptionMode: "MONTHLY" | "FULL" =
                billingCycle === "monthly" ? "MONTHLY" : "FULL";

            const subcategoryItem: SubcategoryItem = {
                subcategoryId: selectedCourse._id,
                learningMode:  "OFFLINE" as const,
                months:        billingCycle === "monthly"
                    ? selectedMonths
                    : selectedCourse.durationMonths,
                locationId:    selectedLocation?._id ?? "",
                batchId:       selectedBatch?._id    ?? "",
                seatNumber:    selectedSeat?.seatId  ?? "",
            };

            const payload: EnrollmentPayload = { subscriptionMode, subcategories: [subcategoryItem] };
            const res = await paymentsService.createSubscriptionOrder(payload, "DESKTOP");

            if (!res.data?.checkoutLink || !res.data?.razorpayOrderId)
                throw new Error("Invalid payment response");

            openCheckoutLink(res.data.checkoutLink);
            toast.info("Complete payment in the browser. Waiting for confirmation…");
            startPolling(res.data.razorpayOrderId);
        } catch (err: any) {
            setLoading(false);
            toast.error(err?.response?.data?.message ?? "Failed to initiate payment. Please try again.");
        }
    }

    // ── Booking summary rows ──────────────────────────────────────────────────

    const courseSummaryRows = [
        { label: "Course",    value: selectedCourse.name,                              accent: true  },
        { label: "Mode",      value: isOffline ? "🏫 Offline — In-person" : "💻 Online — Live"      },
        ...(isOffline && selectedLocation ? [{ label: "Location",   value: selectedLocation.name }] : []),
        ...(isOffline && selectedBatch    ? [{ label: "Batch",      value: selectedBatch.name    }] : []),
        ...(isOffline && selectedBatch    ? [{ label: "Start Date", value: new Date(selectedBatch.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) }] : []),
        ...(isOffline && selectedBatch    ? [{ label: "Class Time", value: `${formatTime(selectedBatch.startTime)} – ${formatTime(selectedBatch.endTime)}` }] : []),
        ...(isOffline && selectedSeat     ? [{ label: "Seat No.",   value: selectedSeat.seatId,  accent: true }] : []),
        { label: "Duration",  value: `${selectedCourse.durationMonths} months`                             },
    ];

    const serviceSummaryRows = [
        { label: "Service",   value: selectedCourse.name,                              accent: true  },
        { label: "Payment",   value: "One-time · Full access"                                              },
    ];

    const summaryRows = isService ? serviceSummaryRows : courseSummaryRows;

    // Fake batch list for the "full" dialog
    const fakeBatches = [
        { name: "Batch A", startTime: "09:00", endTime: "11:00", startDate: new Date().toISOString() },
        { name: "Batch B", startTime: "12:00", endTime: "14:00", startDate: new Date().toISOString() },
        { name: "Batch C", startTime: "17:00", endTime: "19:00", startDate: new Date().toISOString() },
    ];

    return (
        <EnrollmentLayout currentStep="payment">
            <div className="flex flex-col gap-5 w-full">

                {/* Header */}
                <div className="flex flex-col gap-2">
                    <button
                        onClick={onBack}
                        disabled={loading || polling}
                        className="flex items-center gap-1.5 border border-white/30 bg-black/30 text-white
                                   text-base! font-medium rounded-[8px]! px-3 py-1.5
                                   hover:bg-black/50 transition-colors cursor-pointer w-fit
                                   disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                        <ArrowLeft className="size-4" /> Back
                    </button>
                    <h1 className="text-4xl! font-bold text-white">Review & Pay</h1>
                    <p className="text-white/80 text-base">
                        {isService ? "One-time service payment" : selectedCourse.name}
                    </p>
                </div>

                {/* Main grid */}
                <div className="flex flex-col xl:flex-row gap-5 items-start">

                    {/* ── Left — Booking Summary ── */}
                    <div className="flex-1 min-w-0 rounded-2xl border border-white/30 bg-[#111127] overflow-hidden">
                        <div className="flex items-center gap-2 px-5 py-3.5 border-b border-white/10">
                            <span className="text-base">{isService ? "🛠️" : "🗒️"}</span>
                            <p className="text-white text-lg! font-bold uppercase tracking-wider">
                                {isService ? "Summary" : "Booking Summary"}
                            </p>
                        </div>

                        <div className="flex flex-col divide-y divide-white/[0.07]">
                            {summaryRows.map(({ label, value, accent }) => (
                                <div key={label} className="flex items-center justify-between px-5 py-3.5 gap-4">
                                    <span className="text-white/50 text-base shrink-0">{label}</span>
                                    <span className={`text-base text-right font-medium ${accent ? "text-violet-400" : "text-white"}`}>
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>

                        {isService && (
                            <div className="px-5 py-3.5 border-t border-white/10 bg-violet-500/5">
                                <div className="flex items-center gap-2">
                                    <span className="size-1.5 rounded-full bg-violet-400 shrink-0" />
                                    <p className="text-white/50 text-sm">
                                        This is a one-time service purchase. No recurring charges.
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* ── Right — Billing + CTA ── */}
                    <div className="xl:w-[420px] shrink-0 flex flex-col gap-4">

                        {!isService && (
                            <div className="flex flex-col gap-3">
                                <BillingCard
                                    selected={billingCycle === "full"}
                                    disabled={polling}
                                    onClick={() => setBillingCycle("full")}
                                    icon={<CreditCard className="size-4 text-white/80" />}
                                    title="Full payment"
                                    subtitle={`₹${totalAmt.toLocaleString()} total + GST`}
                                />
                                <BillingCard
                                    selected={billingCycle === "monthly"}
                                    disabled={polling}
                                    onClick={() => setBillingCycle("monthly")}
                                    icon={<Calendar className="size-4 text-white/80" />}
                                    title="Pay per month"
                                    subtitle={`₹${monthlyAmt.toLocaleString()}/Month + GST`}
                                />
                            </div>
                        )}

                        {isService && (
                            <div className="flex items-center justify-between gap-4 p-4 rounded-[8px]!
                                            border border-violet-500 bg-violet-600/20 ring-1 ring-violet-500/30">
                                <div className="flex items-center gap-3">
                                    <div className="size-9 rounded-[8px]! bg-violet-500 flex items-center justify-center shrink-0">
                                        <CreditCard className="size-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-white font-semibold text-base">One-time Payment</p>
                                        <p className="text-white/60 text-sm!">Full access · No subscription</p>
                                    </div>
                                </div>
                                <div className="size-5 rounded-full border-2 border-violet-400 bg-violet-400 flex items-center justify-center shrink-0">
                                    <span className="size-2 rounded-full bg-white" />
                                </div>
                            </div>
                        )}

                        {/* Price breakdown */}
                        <div className="rounded-[8px]! border border-white/30 bg-[#111127] divide-y divide-white/[0.07]">
                            <div className="flex justify-between items-center px-5 py-3.5 text-base">
                                <span className="text-white/60">
                                    {isService
                                        ? "Service fee"
                                        : `Course fee (${billingCycle === "monthly"
                                            ? `${selectedMonths} month${selectedMonths > 1 ? "s" : ""}`
                                            : `${selectedCourse.durationMonths} months`})`
                                    }
                                </span>
                                <span className="text-white">₹{basePayable.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center px-5 py-3.5 text-base">
                                <span className="text-white/60">GST (18%)</span>
                                <span className="text-white">₹{gstAmt.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between items-center px-5 py-4">
                                <span className="text-white font-bold text-lg">Total Payable</span>
                                <div className="flex items-end gap-1">
                                    <span className="text-violet-400 font-black text-2xl">
                                        ₹{payableNow.toLocaleString()}
                                    </span>
                                    {!isService && billingCycle === "monthly" && (
                                        <span className="text-violet-400 text-lg">/Month</span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {polling && (
                            <div className="flex items-center gap-2 p-3 rounded-[8px]! bg-violet-500/10 border border-violet-500/30">
                                <span className="size-2 rounded-full bg-violet-400 animate-pulse shrink-0" />
                                <p className="text-violet-300 text-sm!">
                                    Complete the payment in your browser. This page will update automatically.
                                </p>
                            </div>
                        )}

                        {/* CTA */}
                        <button
                            onClick={handlePay}
                            disabled={loading || polling}
                            className="w-full py-4 rounded-[8px]! bg-emerald-600 hover:bg-emerald-500
                                       disabled:opacity-60 disabled:cursor-not-allowed
                                       text-white font-bold text-lg transition-colors
                                       flex items-center justify-center gap-2 cursor-pointer"
                        >
                            {polling ? (
                                <><Loader2 className="size-5 animate-spin" /> Waiting for payment…</>
                            ) : loading ? (
                                <><Loader2 className="size-5 animate-spin" /> Opening checkout…</>
                            ) : (
                                <>Pay ₹{payableNow.toLocaleString()} <ArrowRight className="size-5" /></>
                            )}
                        </button>

                        <div className="flex items-center justify-center gap-2 text-white/40 text-sm!">
                            <Shield className="size-3.5" />
                            Secured Payment via Razorpay
                        </div>
                    </div>
                </div>
            </div>

            {/* ── Online Batches Full Dialog ── */}
            <Dialog open={showFullDialog} onOpenChange={setShowFullDialog}>
                <DialogContent className="bg-[#111127] border border-white/20 text-white max-w-md w-full rounded-2xl p-0 overflow-hidden gap-0">
                    {/* Top accent bar */}
                    <div className="h-0.5 w-full bg-linear-to-r! from-violet-500 via-purple-500 to-violet-600" />

                    <div className="p-6 flex flex-col gap-5">
                        <DialogHeader className="gap-2">
                            {/* Icon */}
                            <div className="size-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                                <Users className="size-6 text-amber-400" />
                            </div>
                            <DialogTitle className="text-white text-xl font-bold text-left">
                                All Batches Are Full
                            </DialogTitle>
                            <DialogDescription className="text-white/60 text-base text-left leading-relaxed">
                                All online batches for <span className="text-white font-medium">{selectedCourse.name}</span> are
                                currently at full capacity. We'll notify you as soon as a seat opens up.
                            </DialogDescription>
                        </DialogHeader>

                        {/* Batch list */}
                        <div className="flex flex-col gap-2">
                            <p className="text-white text-sm uppercase tracking-wider font-semibold">Batches</p>
                            <div className="flex flex-col gap-2">
                                {fakeBatches.map((batch: any, i: number) => (
                                    <div
                                        key={i}
                                        className="flex items-center justify-between px-4 py-3 rounded-xl
                                                   bg-white/[0.03] border border-white/10"
                                    >
                                        <div className="flex flex-col gap-0.5">
                                            <span className="text-white text-base font-medium">{batch.name}</span>
                                            <span className="text-white/40 text-xs">
                                                {formatTime(batch.startTime)} – {formatTime(batch.endTime)}
                                            </span>
                                        </div>
                                        <span className="text-sm font-semibold px-3 py-1 rounded-full
                                                         bg-red-500/10 text-red-400 border border-red-500/20">
                                            Full
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Notice */}
                        <div className="flex items-start gap-3 p-3.5 rounded-xl bg-violet-500/5 border border-violet-500/20">
                            <span className="size-2 rounded-full bg-violet-500 shrink-0 mt-2!" />
                            <p className="text-white/60 text-base leading-relaxed">
                                We'll reach out to you via email and phone once a spot becomes available. No action needed from your end.
                            </p>
                        </div>

                        {/* Close button */}
                        <button
                            onClick={() => setShowFullDialog(false)}
                            className="w-full py-3 rounded-[8px] bg-white/5 hover:bg-white/10
                                       border border-white/10 hover:border-violet-500
                                       text-white font-semibold text-base transition-colors cursor-pointer"
                        >
                            Understood
                        </button>
                    </div>
                </DialogContent>
            </Dialog>
        </EnrollmentLayout>
    );
}

// ── BillingCard ───────────────────────────────────────────────────────────────

function BillingCard({
    selected, disabled, onClick, icon, title, subtitle,
}: {
    selected:  boolean;
    disabled:  boolean;
    onClick:   () => void;
    icon:      React.ReactNode;
    title:     string;
    subtitle:  string;
}) {
    return (
        <button
            onClick={onClick}
            disabled={disabled}
            className={`w-full flex items-center justify-between gap-4 p-4 rounded-[8px]! border
                        transition-all cursor-pointer text-left
                ${selected
                    ? "border-violet-500 bg-violet-600/20 ring-1 ring-violet-500/30"
                    : "border-white/30 bg-[#111127] hover:border-white/40"
                }`}
        >
            <div className="flex items-center gap-3">
                <div className={`size-9 rounded-[8px]! flex items-center justify-center shrink-0 ${
                    selected ? "bg-violet-500" : "bg-white/5"
                }`}>
                    {icon}
                </div>
                <div>
                    <p className="text-white font-semibold text-base">{title}</p>
                    <p className="text-white/70 text-base!">{subtitle}</p>
                </div>
            </div>
            <div className={`size-5 rounded-full border-2 shrink-0 flex items-center justify-center ${
                selected ? "border-violet-400 bg-violet-400" : "border-white/30"
            }`}>
                {selected && <span className="size-2 rounded-full bg-white" />}
            </div>
        </button>
    );
}