"use client";

import { ArrowLeft, Calendar, Clock, Users, Loader2, AlertCircle, Calendar1, Calendar1Icon, CalendarCheck } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEnrollmentStore, type BatchSlot } from "@/store/enrollmentStore";
import { categoryService } from "@/services/category.service";
import EnrollmentLayout from "@/components/course/enrollment-layout";

interface Props {
    onBack: () => void;
    onNext: () => void;
}

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString("en-IN", {
        day: "numeric", month: "short", year: "numeric",
    });
}

function formatTime(t: string) {
    // "14:30" → "2:30 PM"
    const [h, m] = t.split(":").map(Number);
    const ampm = h >= 12 ? "PM" : "AM";
    const hour = h % 12 || 12;
    return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`;
}

function formatDays(days: string[]) {
    const short: Record<string, string> = {
        monday: "Mon", tuesday: "Tue", wednesday: "Wed",
        thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun",
    };
    return days.map((d) => short[d] ?? d).join(" / ");
}

function seatColor(available: number, total: number) {
    if (available === 0) return "text-red-400";
    if (available / total < 0.2) return "text-orange-400";
    return "text-emerald-400";
}

function seatBarColor(available: number, total: number) {
    if (available === 0) return "bg-red-500";
    if (available / total < 0.2) return "bg-orange-500";
    return "bg-emerald-500";
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function BatchSelection({ onBack, onNext }: Props) {
    const {
        selectedCourse, selectedLocation,
        selectedBatch, setSelectedBatch,
    } = useEnrollmentStore();

    const { data, isLoading, isError } = useQuery({
        queryKey: ["batches", selectedCourse?._id, selectedLocation?._id],
        queryFn: async () => {
            const res = await categoryService.getBatchesByLocation(
                selectedCourse!._id,
                selectedLocation!._id,
            );
            return res.data.batches;
        },
        enabled: !!selectedCourse?._id && !!selectedLocation?._id,
        staleTime: 30_000,
    });

    const list: BatchSlot[] = data ?? [];

    return (
        <EnrollmentLayout currentStep="batch">
            <div className="flex flex-col gap-6 w-full">

                {/* Header */}
                <div className="flex flex-col gap-1">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-1.5 border border-white/30 bg-black/30 text-white
                                   text-lg! font-medium rounded-[8px]! px-3 py-1.5
                                   hover:bg-black/50 transition-colors cursor-pointer w-fit"
                    >
                        <ArrowLeft className="size-4" /> Back
                    </button>
                    <h1 className="text-4xl! font-bold text-white mt-2!">Select a Batch</h1>
                    <p className="text-white/80 text-base mt-0.5!">
                        {selectedLocation?.name} · <span className="text-white">{selectedCourse?.name}</span>
                    </p>
                </div>

                {/* Loading */}
                {isLoading && (
                    <div className="flex items-center justify-center py-16 gap-3 text-white/40">
                        <Loader2 className="size-5 animate-spin" />
                        <span className="text-sm">Fetching batches…</span>
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex items-center justify-center py-16 gap-3 text-red-400">
                        <AlertCircle className="size-5" />
                        <span className="text-sm">Failed to load batches. Please go back and try again.</span>
                    </div>
                )}

                {/* Batch cards */}
                {!isLoading && !isError && (
                    <>
                        {list.length === 0 ? (
                            <p className="text-white/30 text-sm text-center py-16">
                                No batches available for this location.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {list.map((batch) => {
                                    const isSelected = selectedBatch?._id === batch._id;
                                    const isFull = batch.availableSeats === 0;
                                    const timeLabel = `${formatTime(batch.startTime)} – ${formatTime(batch.endTime)}`;
                                    const daysLabel = formatDays(batch.daysOfWeek);
                                    const fillPct = ((batch.totalSeats - batch.availableSeats) / batch.totalSeats) * 100;

                                    return (
                                        <button
                                            key={batch._id}
                                            disabled={isFull}
                                            onClick={() => setSelectedBatch(batch)}
                                            className={`text-left rounded-2xl border p-5 flex flex-col gap-4 transition-all cursor-pointer ${isFull
                                                    ? "border-white/5 bg-white/[0.02] opacity-40 cursor-not-allowed"
                                                    : isSelected
                                                        ? "border-violet-500 bg-violet-500/60 ring-1 ring-violet-500/30"
                                                        : "border-white/30 bg-[#111127] hover:border-white/40"
                                                }`}
                                        >
                                            {/* Batch name + full badge */}
                                            <div className="flex items-start justify-between gap-2">
                                                <p className="text-white font-semibold text-xl leading-snug">
                                                    {batch.name}
                                                </p>
                                                {isFull && (
                                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30 shrink-0">
                                                        FULL
                                                    </span>
                                                )}
                                            </div>

                                            {/* Details */}
                                            <div className="flex flex-col gap-2">
                                                <div className="flex items-center gap-2 text-white/90 text-lg! font-light!">
                                                    <CalendarCheck className="size-5 shrink-0 text-white/70" />
                                                    {daysLabel}
                                                </div>
                                                <div className="flex items-center gap-2 text-white/90 text-lg! font-light!">
                                                    <Clock className="size-5 shrink-0 text-white/70" />
                                                    {timeLabel}
                                                </div>
                                                <div className="flex items-center gap-2 text-white/90 text-lg! font-light!">
                                                    <Calendar className="size-5 shrink-0 text-white/70" />
                                                    Starts {formatDate(batch.startDate)}
                                                </div>
                                                {/* <div className={`flex items-center gap-2 text-sm! ${seatColor(batch.availableSeats, batch.totalSeats)}`}>
                                                    <Users className="size-3.5 shrink-0" />
                                                    {batch.availableSeats === 0
                                                        ? "No seats available"
                                                        : `${batch.availableSeats} of ${batch.totalSeats} seats left`}
                                                </div> */}
                                            </div>

                                            {/* Seat fill bar */}
                                            {/* <div className="w-full h-1 rounded-full bg-white/10 overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full transition-all ${seatBarColor(batch.availableSeats, batch.totalSeats)}`}
                                                    style={{ width: `${fillPct}%` }}
                                                />
                                            </div> */}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </>
                )}

                {/* CTA */}
                <div className="flex justify-end">
                    <button
                        onClick={onNext}
                        disabled={!selectedBatch}
                        className="px-8 py-3.5 rounded-[8px]! bg-violet-600 hover:bg-violet-500
                                   disabled:opacity-30 disabled:cursor-not-allowed
                                   text-white font-semibold text-base transition-colors cursor-pointer"
                    >
                        Select Seat →
                    </button>
                </div>
            </div>
        </EnrollmentLayout>
    );
}