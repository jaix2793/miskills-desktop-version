"use client";

import { ArrowLeft, Loader2, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEnrollmentStore, type Seat } from "@/store/enrollmentStore";
import { categoryService } from "@/services/category.service";
import EnrollmentLayout from "@/components/course/enrollment-layout";

interface Props {
    onBack: () => void;
    onNext: () => void;
}

// function parseRow(seatId: string): string { return seatId[0]; }
// function parseCol(seatId: string): number { return parseInt(seatId.slice(1), 10); }
function isAvailable(seat: Seat): boolean { return seat.status === "available"; }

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

// function sectionOf(col: number) {
//     if (col <= 2) return "Left Wing";
//     if (col <= 4) return "Centre-Left";
//     if (col <= 6) return "Centre-Right";
//     return "Right Wing";
// }

// Group flat seat list into pods of 4: [s0,s1] | table | [s2,s3]
function buildPods(seats: Seat[]): (Seat | null)[][] {
    const pods: (Seat | null)[][] = [];
    for (let i = 0; i < seats.length; i += 4) {
        pods.push([
            seats[i] ?? null,
            seats[i + 1] ?? null,
            seats[i + 2] ?? null,
            seats[i + 3] ?? null,
        ]);
    }
    return pods;
}

export default function SeatSelection({ onBack, onNext }: Props) {
    const {
        selectedCourse, selectedBatch, selectedLocation,
        selectedSeat, setSelectedSeat,
    } = useEnrollmentStore();

    const { data, isLoading, isError } = useQuery({
        queryKey: ["seats", selectedBatch?._id],
        queryFn: async () => {
            const res = await categoryService.getSeatsByBatch(selectedBatch!._id);
            return res.data.seats.grid;
        },
        enabled: !!selectedBatch?._id,
        staleTime: 30_000,
        retry: 2,
    });

    const list: Seat[] = data ?? [];
    const pods = buildPods(list);

    const batchTimeLabel = selectedBatch
        ? `${formatTime(selectedBatch.startTime)} – ${formatTime(selectedBatch.endTime)}`
        : "—";

    const detailRows = [
        { label: "Location", value: selectedLocation?.name ?? "—" },
        { label: "Batch", value: selectedBatch?.name ?? "—" },
        { label: "Start Date", value: selectedBatch ? formatDate(selectedBatch.startDate) : "—" },
        { label: "Time", value: batchTimeLabel },
        ...(selectedSeat ? [{
            label: "Seat",
            value: `${selectedSeat.seatId}`,
            accent: true,
        }] : []),
    ];

    return (
        <EnrollmentLayout currentStep="seat">
            <div className="flex flex-col gap-5 w-full">

                {/* Header */}
                <div className="flex flex-col gap-2">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-1.5 border border-white/30 bg-black/30 text-white
                                   text-lg! font-medium rounded-[8px]! px-3 py-1.5
                                   hover:bg-black/50 transition-colors cursor-pointer w-fit"
                    >
                        <ArrowLeft className="size-4" /> Back
                    </button>
                    <h1 className="text-4xl! font-bold text-white mt-2!">Pick Your Seat</h1>
                    <p className="text-white/80 text-base">
                        {selectedBatch?.name} · <span className="text-white">{selectedCourse?.name}</span>
                    </p>
                </div>

                {/* Main layout */}
                <div className="flex flex-col xl:flex-row gap-5 items-start">

                    {/* Seat map */}
                    <div className="flex-1 min-w-0 rounded-2xl border border-white/30 bg-[#111127] py-6 px-8 flex flex-col gap-6">

                        {/* Map header */}
                        <div className="flex items-center justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-2">
                                <span>🪑</span>
                                <p className="text-white/80 text-xs font-bold uppercase tracking-wider">Pick Your Seat</p>
                            </div>
                            <div className="flex items-center gap-5">
                                <LegendItem color="bg-[#6294bb] border-white/20" label="Available" />
                                
                                <LegendItem color="bg-white/[0.03] border-white/5 opacity-40" label="Taken" />
                            </div>
                        </div>

                        {/* Whiteboard */}
                        <div className="w-full rounded-[8px]! border border-violet-600/40 bg-violet-600/10 py-2.5 text-center">
                            <span className="text-white/60 text-xs font-bold tracking-widest uppercase">
                                🖥️ Whiteboard · Instructor Position
                            </span>
                        </div>

                        {/* States */}
                        {isLoading && (
                            <div className="flex items-center justify-center py-16 gap-3 text-white/40">
                                <Loader2 className="size-5 animate-spin" />
                                <span className="text-sm">Loading seats…</span>
                            </div>
                        )}

                        {isError && (
                            <div className="flex items-center justify-center py-16 gap-3 text-red-400">
                                <AlertCircle className="size-5" />
                                <span className="text-sm">Failed to load seats. Please go back and try again.</span>
                            </div>
                        )}

                        {/* Pod grid — wraps automatically */}
                        {!isLoading && !isError && pods.length > 0 && (
                            <div className="grid grid-cols-4 2xl:grid-cols-5 gap-x-5 gap-y-8">
                                {pods.map((pod, pi) => {
                                    const [s0, s1, s2, s3] = pod;
                                    return (
                                        <div key={pi} className="flex items-center gap-1">

                                            {/* Left pair — face right toward table */}
                                            <div className="flex flex-col gap-1">
                                                <SeatSlot
                                                    seat={s0}
                                                    selected={!!s0 && selectedSeat?._id === s0._id}
                                                    onSelect={setSelectedSeat}
                                                    direction="right"
                                                />
                                                <SeatSlot
                                                    seat={s1}
                                                    selected={!!s1 && selectedSeat?._id === s1._id}
                                                    onSelect={setSelectedSeat}
                                                    direction="right"
                                                />
                                            </div>

                                            {/* Central table */}
                                            <div className="w-10 h-[148px] rounded-[6px] bg-[#16163a] border border-white/15 shrink-0 relative overflow-hidden mx-1">
                                                {/* Vertical stripe */}
                                                <div className="absolute left-1/2 -translate-x-1/2 w-px h-full bg-white/30" />
                                                {/* Horizontal midline */}
                                                <div className="absolute top-1/2 -translate-y-1/2 h-px w-full bg-white/[0.07]" />
                                                {/* Top gloss */}
                                                <div className="absolute inset-x-2 top-0 h-px bg-white/15 rounded-full" />
                                                {/* Bottom gloss */}
                                                <div className="absolute inset-x-2 bottom-0 h-px bg-white/10 rounded-full" />
                                            </div>

                                            {/* Right pair — face left toward table */}
                                            <div className="flex flex-col gap-1">
                                                <SeatSlot
                                                    seat={s2}
                                                    selected={!!s2 && selectedSeat?._id === s2._id}
                                                    onSelect={setSelectedSeat}
                                                    direction="left"
                                                />
                                                <SeatSlot
                                                    seat={s3}
                                                    selected={!!s3 && selectedSeat?._id === s3._id}
                                                    onSelect={setSelectedSeat}
                                                    direction="left"
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Stats */}
                        {/* {!isLoading && !isError && list.length > 0 && (
                            <div className="flex items-center gap-4 pt-2 border-t border-white/10 text-xs text-white/30">
                                <span>{list.filter(isAvailable).length} available</span>
                                <span>·</span>
                                <span>{list.filter((s) => !isAvailable(s)).length} taken</span>
                                <span>·</span>
                                <span>{list.length} total</span>
                            </div>
                        )} */}
                    </div>

                    {/* Selection sidebar */}
                    <div className="xl:w-[440px] shrink-0">
                        <div className="rounded-2xl border border-white/30 bg-[#111127] p-5 flex flex-col gap-5">
                            <p className="text-white font-bold text-lg">Your Selection</p>

                            {selectedSeat ? (
                                <>
                                    <div className="flex flex-col items-center gap-1.5 py-5 border-y border-white/10">
                                        <span className="text-violet-400 font-black text-7xl tracking-tight leading-none">
                                            {selectedSeat.seatId}
                                        </span>
                                        {/* <span className="text-white/50 text-sm">
                                            Row {parseRow(selectedSeat.seatId)} · {sectionOf(parseCol(selectedSeat.seatId))}
                                        </span> */}
                                    </div>
                                    <div className="flex flex-col divide-y divide-white/[0.07]">
                                        {detailRows.map(({ label, value, accent }) => (
                                            <div key={label} className="flex justify-between items-center py-2.5 gap-2">
                                                <span className="text-white/50 text-sm shrink-0">{label}</span>
                                                <span className={`text-sm font-medium text-right ${accent ? "text-violet-400" : "text-white"}`}>
                                                    {value}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <div className="flex flex-col items-center gap-3 py-10 text-center">
                                    <div className="size-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                                        <img src="/seat.png" alt="" className="w-8 h-8 opacity-20" />
                                    </div>
                                    <p className="text-white/30 text-sm">Click a seat to select it</p>
                                </div>
                            )}

                            <button
                                onClick={onNext}
                                disabled={!selectedSeat}
                                className="px-8 py-3 rounded-[8px]! bg-violet-600 hover:bg-violet-500
                                   disabled:opacity-30 disabled:cursor-not-allowed
                                   text-white font-semibold text-base transition-colors cursor-pointer"
                            >
                                Confirm Seat → Review & Pay
                            </button>
                        </div>
                    </div>
                </div>

            </div>
        </EnrollmentLayout>
    );
}

// ── SeatSlot ─────────────────────────────────────────────────────────────────
// Renders either a clickable seat or an invisible placeholder

function SeatSlot({
    seat, selected, onSelect, direction,
}: {
    seat: Seat | null;
    selected: boolean;
    onSelect: (s: Seat) => void;
    direction: "left" | "right";
}) {
    if (!seat) {
        return <div className="w-16 h-[68px]" />;
    }

    const available = isAvailable(seat);
    const rotate = direction === "right" ? "rotate(-90deg)" : "rotate(90deg)";

    return (
        <button
            disabled={!available}
            onClick={() => available && onSelect(seat)}
            title={!available ? `${seat.seatId} — ${seat.status}` : seat.seatId}
            className={`relative flex flex-col items-center gap-0.5 w-16 transition-all duration-150 group
                ${!available ? "opacity-25 cursor-not-allowed" : "cursor-pointer"}`}
        >
            {/* Seat label — above the image */}
            <span className={`text-[10px] font-bold tracking-wide leading-none mb-0.5
                ${selected ? "text-violet-400" : available ? "text-white/50 group-hover:text-white/80" : "text-white/20"}`}
            >
                {seat.seatId}
            </span>

            {/* Seat image */}
            <div className={`relative rounded-[8px] p-1 transition-all duration-150
                ${selected
                    ? "bg-violet-500/20 ring-1 ring-violet-500/60"
                    : available
                        ? "hover:bg-white/5"
                        : ""
                }`}
            >
                <img
                    src="/seat.png"
                    alt={seat.seatId}
                    style={{ transform: rotate }}
                    className={`w-12 h-12 object-contain pointer-events-none transition-all duration-150 hue-rotate-[180deg]
                        ${!available ? "grayscale" : ""}
                        ${selected ? "hue-rotate-[160deg] brightness-170" : "opacity-70 group-hover:opacity-100"}
                    `}
                />
            </div>
        </button>
    );
}

// ── Legend ────────────────────────────────────────────────────────────────────

const LegendItem = ({ color, label }: { color: string; label: string }) => (
    <div className="flex items-center gap-2">
        <div className={`w-5 h-5 rounded-[4px] border ${color}`} />
        <span className="text-white/50 text-xs">{label}</span>
    </div>
);