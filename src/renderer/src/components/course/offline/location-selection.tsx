"use client";

import { ArrowLeft, MapPin, Loader2, AlertCircle, Map } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useEnrollmentStore, type Location } from "@/store/enrollmentStore";
import { categoryService } from "@/services/category.service";
import EnrollmentLayout from "@/components/course/enrollment-layout";

// City emoji map — fallback to 🏢
const CITY_EMOJI: Record<string, string> = {
    bangalore: "🏙️",
    bengaluru: "🏙️",
    hyderabad: "🏛️",
    mumbai: "🌊",
    delhi: "🗼",
    pune: "🏯",
    chennai: "🌴",
    kolkata: "🎭",
};

const STATIC_MAPS_LINK = "https://maps.app.goo.gl/dKA2ExhcjMZEi6gp6";

function cityEmoji(city: string) {
    return CITY_EMOJI[city.toLowerCase()] ?? "🏢";
}

function openMapsLink(e: React.MouseEvent, mapLink) {
    e.stopPropagation();
    if (typeof window !== "undefined" && (window as any).api?.openExternal) {
        (window as any).api.openExternal(mapLink ?? STATIC_MAPS_LINK);
    } else {
        window.open(mapLink ?? STATIC_MAPS_LINK, "_blank", "noopener,noreferrer");
    }
}

interface Props {
    onBack: () => void;
    onNext: () => void;
}

export default function LocationSelection({ onBack, onNext }: Props) {
    const { selectedCourse, selectedLocation, setSelectedLocation } = useEnrollmentStore();

    const { data, isLoading, isError } = useQuery({
        queryKey: ["locations", selectedCourse?._id],
        queryFn: async () => {
            const res = await categoryService.getLocationsBySubcategory(selectedCourse!._id);
            return res.data.locations;
        },
        enabled: !!selectedCourse?._id,
        staleTime: 60_000,
    });

    const list: Location[] = data ?? [];
    const selected = list.find((l) => l._id === selectedLocation?._id) ?? null;

    return (
        <EnrollmentLayout currentStep="location">
            <div className="flex flex-col gap-7 w-full">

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
                    <h1 className="text-4xl! font-bold text-white mt-2!">Offline Enrollment</h1>
                    <p className="text-white/80 text-base mt-0.5!">
                        {selectedCourse?.name} · Reserve your seat at a campus near you
                    </p>
                </div>

                {/* Section label */}
                <div className="flex items-center gap-2">
                    <MapPin className="size-3.5 text-red-400" />
                    <p className="text-white text-base! font-bold uppercase tracking-wider">Select Your City</p>
                </div>

                {/* Loading */}
                {isLoading && (
                    <div className="flex items-center justify-center py-16 gap-3 text-white/40">
                        <Loader2 className="size-5 animate-spin" />
                        <span className="text-sm">Fetching locations…</span>
                    </div>
                )}

                {/* Error */}
                {isError && (
                    <div className="flex items-center justify-center py-16 gap-3 text-red-400">
                        <AlertCircle className="size-5" />
                        <span className="text-sm">Failed to load locations. Please go back and try again.</span>
                    </div>
                )}

                {/* City cards */}
                {!isLoading && !isError && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {list.map((loc) => {
                            const isSelected = selectedLocation?._id === loc._id;
                            return (
                                <button
                                    key={loc._id}
                                    onClick={() => setSelectedLocation(loc)}
                                    className={`relative text-left rounded-2xl border p-5 flex flex-col gap-3 transition-all cursor-pointer ${isSelected
                                            ? "border-violet-500 bg-violet-500/60 ring-1 ring-violet-500/30"
                                            : "border-white/10 bg-[#111127] hover:border-white/20"
                                        }`}
                                >
                                    {/* Checkmark */}
                                    {isSelected && (
                                        <div className="absolute top-3 right-3 size-5 rounded-full bg-violet-600 flex items-center justify-center">
                                            <svg className="size-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                            </svg>
                                        </div>
                                    )}

                                    {/* Emoji */}
                                    <div className="size-10 rounded-[8px]! bg-white/5 border border-white/10 flex items-center justify-center text-xl">
                                        {cityEmoji(loc.city)}
                                    </div>

                                    {/* Name */}
                                    <div className="flex-1">
                                        <p className="text-white font-bold text-lg">{loc.city}</p>
                                        <p className="text-white/90 font-light! text-base! mt-0.5! line-clamp-1">{loc.name}</p>
                                        <p className="text-white/90 font-light! text-base! mt-0.5! line-clamp-1">{loc.landmark}</p>
                                    </div>

                                    {/* Google Maps icon */}
                                    <button
                                        onClick={e => openMapsLink(e, loc.mapLink)}
                                        title="Open in Google Maps"
                                        className="flex items-center gap-1.5 text-green-400 hover:text-green-500 transition-colors w-fit cursor-pointer"
                                    >
                                        <Map className="size-5" />
                                        <span className="text-sm">View on Google Maps</span>
                                    </button>
                                </button>
                            );
                        })}

                        {list.length === 0 && (
                            <p className="col-span-full text-white/30 text-sm text-center py-10">
                                No locations available for this course.
                            </p>
                        )}
                    </div>
                )}

                {/* Institute details */}
                {selected && (
                    <div className="flex flex-col gap-3">
                        <div className="flex items-center gap-2">
                            <span className="text-base">🏢</span>
                            <p className="text-white text-base! font-bold uppercase tracking-wider">Institute Details</p>
                        </div>
                        <div className="rounded-2xl border border-white/30 bg-[#111127] overflow-hidden">
                            <table className="w-full text-sm">
                                <tbody>
                                    {[
                                        { label: "Centre Name", value: selected.name },
                                        { label: "City", value: selected.city },
                                        { label: "Address", value: selected.address },
                                        ...(selected.landmark
                                            ? [{ label: "Landmark", value: selected.landmark }]
                                            : []),
                                    ].map(({ label, value }) => (
                                        <tr key={label} className="border-b border-white/[0.07] last:border-0">
                                            <td className="px-5 py-4 text-white/50 w-48 shrink-0 text-base">{label}</td>
                                            <td className="px-5 py-4 text-white text-base text-right">{value}</td>
                                        </tr>
                                    ))}

                                    {/* Google Maps row */}
                                    <tr className="border-b border-white/[0.07] last:border-0">
                                        <td className="px-5 py-4 text-white/50 w-36 shrink-0 text-base">Location</td>
                                        <td className="px-5 py-4 text-right">
                                            <button
                                                onClick={e => openMapsLink(e, selected.mapLink)}
                                                title="Open in Google Maps"
                                                className="inline-flex items-center gap-2 text-green-400 hover:text-green-300 transition-colors cursor-pointer font-medium text-base"
                                            >
                                                <Map className="size-4" />
                                                View on Google Maps
                                            </button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* CTA */}
                <div className="flex justify-end pt-2">
                    <button
                        onClick={onNext}
                        disabled={!selectedLocation}
                        className="px-10 py-3.5 rounded-[8px]! bg-violet-600 hover:bg-violet-500
                                   disabled:opacity-30 disabled:cursor-not-allowed
                                   text-white font-semibold text-base transition-colors cursor-pointer"
                    >
                        Continue → Choose Batch
                    </button>
                </div>
            </div>
        </EnrollmentLayout>
    );
}