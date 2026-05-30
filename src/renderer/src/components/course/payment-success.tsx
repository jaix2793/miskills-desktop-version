"use client";

import { CheckCircle2, Home, BookOpen, Calendar, MapPin, Armchair, CreditCard, Users, Sparkles } from "lucide-react";
import { useEnrollmentStore } from "@/store/enrollmentStore";
import EnrollmentLayout from "@/components/course/enrollment-layout";

interface Props {
    onGoHome: () => void;
    onViewCourses: () => void;
}

function formatTime(t: string) {
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    const hour = h % 12 || 12;
    return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
}

function formatDate(d: string) {
    return new Date(d).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
    });
}

export default function PaymentSuccess({ onGoHome, onViewCourses }: Props) {
    const {
        selectedCourse, learningMode,
        selectedLocation, selectedBatch, selectedSeat,
        billingCycle, resetAll,
    } = useEnrollmentStore();

    const isOffline  = learningMode === "offline";
    const isService  = (selectedCourse?.durationMonths ?? 0) === 0;
    const plan       = selectedCourse
        ? isOffline ? selectedCourse.plans.offline : selectedCourse.plans.online
        : null;

    const batchTime = selectedBatch
        ? `${formatTime(selectedBatch.startTime)} – ${formatTime(selectedBatch.endTime)}`
        : null;

    function handleGoHome() {
        resetAll();
        onGoHome();
    }

    // ── Dynamic heading ───────────────────────────────────────────────────────
    const heading = isService
        ? "Purchase Confirmed! 🎉"
        : "You're Enrolled! 🎉";

    const subheading = isService
        ? <>Payment received for <span className="text-white font-semibold">{selectedCourse?.name}</span></>
        : isOffline
        ? <>Your seat is confirmed for <span className="text-white font-semibold">{selectedCourse?.name}</span></>
        : <>You're now enrolled in <span className="text-white font-semibold">{selectedCourse?.name}</span></>;

    const cardTitle = isService ? "Purchase Summary" : "Enrollment Summary";
    const cardEmoji = isService ? "🛠️" : "📋";

    const confirmationNote = isService
        ? "Your access has been activated. A receipt has been sent to your registered email."
        : "A confirmation email has been sent to your registered email address.";

    // ── Summary rows — built dynamically based on context ─────────────────────
    const summaryRows: { icon: React.ReactNode; label: string; value: string; accent?: boolean }[] = [
        {
            icon:   isService
                        ? <Sparkles  className="size-3.5 text-violet-400" />
                        : <BookOpen  className="size-3.5 text-violet-400" />,
            label:  isService ? "Service" : "Course",
            value:  selectedCourse?.name ?? "—",
            accent: true,
        },
        ...(!isService ? [{
            icon:   isOffline
                        ? <MapPin  className="size-3.5 text-orange-400" />
                        : <Users   className="size-3.5 text-violet-400" />,
            label:  "Mode",
            value:  isOffline
                        ? "🏫 Offline — In-person"
                        : "💻 Online — Live",
        }] : []),
        ...(isOffline && selectedLocation ? [{
            icon:  <MapPin   className="size-3.5 text-white/40" />,
            label: "Location",
            value: selectedLocation.name,
        }] : []),
        ...(isOffline && selectedBatch ? [{
            icon:  <Calendar className="size-3.5 text-white/40" />,
            label: isService ? "Session" : "Batch",
            value: selectedBatch.name,
        }] : []),
        ...(isOffline && selectedBatch ? [{
            icon:  <Calendar className="size-3.5 text-white/40" />,
            label: isService ? "Time" : "Schedule",
            value: batchTime ?? "—",
        }] : []),
        ...(isOffline && selectedBatch ? [{
            icon:  <Calendar className="size-3.5 text-white/40" />,
            label: isService ? "Date" : "Start Date",
            value: formatDate(selectedBatch.startDate),
        }] : []),
        ...(isOffline && selectedSeat ? [{
            icon:   <Armchair className="size-3.5 text-violet-400" />,
            label:  "Seat",
            value:  selectedSeat.seatId,
            accent: true,
        }] : []),
        ...(!isService && selectedCourse ? [{
            icon:  <Calendar  className="size-3.5 text-white/40" />,
            label: "Duration",
            value: `${selectedCourse.durationMonths} month${selectedCourse.durationMonths !== 1 ? "s" : ""}`,
        }] : []),
        {
            icon:  <CreditCard className="size-3.5 text-white/40" />,
            label: "Payment",
            value: isService
                ? `₹${plan?.totalPrice.toLocaleString()} (one-time)`
                : billingCycle === "monthly"
                ? `₹${plan?.monthlyPrice.toLocaleString()}/mo`
                : `₹${plan?.totalPrice.toLocaleString()} (full)`,
        },
    ];

    return (
        <EnrollmentLayout currentStep="success">
            <div className="flex flex-col items-center gap-6 w-full max-w-xl mx-auto! py-8">

                {/* Success icon */}
                <div className="relative flex items-center justify-center">
                    <div className="absolute size-32 rounded-full bg-emerald-500/10 blur-2xl" />
                    <div className="relative size-24 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                        <CheckCircle2 className="size-12 text-emerald-400" />
                    </div>
                </div>

                {/* Title */}
                <div className="flex flex-col items-center gap-2 text-center">
                    <h1 className="text-4xl! font-bold text-white">{heading}</h1>
                    <p className="text-white/80 text-base">{subheading}</p>
                </div>

                {/* Summary card */}
                <div className="w-full rounded-2xl border border-white/30 bg-[#111127] overflow-hidden">
                    <div className="flex items-center gap-2 px-5 py-3.5 border-b border-white/10 bg-white/[0.02]">
                        <span className="text-base">{cardEmoji}</span>
                        <p className="text-white/80 text-xs font-bold uppercase tracking-wider">{cardTitle}</p>
                    </div>

                    <div className="flex flex-col divide-y divide-white/[0.07]">
                        {summaryRows.map(({ icon, label, value, accent }) => (
                            <div key={label} className="flex items-center justify-between px-5 py-3.5 gap-4">
                                <div className="flex items-center gap-2 text-white/50 text-base shrink-0">
                                    {icon}
                                    {label}
                                </div>
                                <span className={`text-base font-medium text-right ${accent ? "text-violet-400" : "text-white"}`}>
                                    {value}
                                </span>
                            </div>
                        ))}
                    </div>

                    {/* Confirmation note */}
                    <div className="px-5 py-3.5 border-t border-white/10 bg-emerald-500/5">
                        <div className="flex items-center gap-2">
                            <span className="size-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <p className="text-white/50 text-sm!">{confirmationNote}</p>
                        </div>
                    </div>
                </div>

                {/* CTAs */}
                <div className="flex gap-3 w-full">
                    <button
                        onClick={handleGoHome}
                        className="flex-1 py-3 rounded-[8px]! border border-white/30 bg-black/30
                                   hover:bg-black/50 text-white text-base font-medium
                                   transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <Home className="size-4" /> Home
                    </button>
                    <button
                        onClick={onViewCourses}
                        className="flex-1 py-3 rounded-[8px]! bg-violet-600 hover:bg-violet-500
                                   text-white text-base font-semibold
                                   transition-colors flex items-center justify-center gap-2 cursor-pointer"
                    >
                        <BookOpen className="size-4" /> Browse More
                    </button>
                </div>
            </div>
        </EnrollmentLayout>
    );
}