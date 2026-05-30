"use client";

import { useEnrollmentStore } from "@/store/enrollmentStore";
import type { EnrollStep } from "@/types/enrollment";
import { Check } from "lucide-react";

interface Props {
    currentStep: EnrollStep;
    children: React.ReactNode;
}

const OFFLINE_SUB_STEPS = [
    { key: "location" as EnrollStep, label: "Location"    },
    { key: "batch"    as EnrollStep, label: "Batch"        },
    { key: "seat"     as EnrollStep, label: "Seat"         },
    { key: "payment"  as EnrollStep, label: "Review & Pay" },
];

const OFFLINE_STEP_KEYS = new Set<EnrollStep>(["location", "batch", "seat", "payment"]);

export default function EnrollmentLayout({ currentStep, children }: Props) {
    const mode = useEnrollmentStore((s) => s.learningMode);

    const showOfflineStepper = mode === "offline" && OFFLINE_STEP_KEYS.has(currentStep);
    const currentIndex = OFFLINE_SUB_STEPS.findIndex((s) => s.key === currentStep);

    return (
        <div className="w-full flex flex-col gap-8">
            {showOfflineStepper && (
                <div className="w-full rounded-2xl border border-white/10 bg-[#111127] px-8 py-5">
                    <div className="flex items-center w-full">
                        {OFFLINE_SUB_STEPS.map((step, i) => {
                            const isDone   = i < currentIndex;
                            const isActive = i === currentIndex;

                            return (
                                <div key={step.key} className="flex items-center flex-1 last:flex-none">
                                    {/* Step node */}
                                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                                        <div className={`size-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                                            ${isDone
                                                ? "bg-violet-600 text-white"
                                                : isActive
                                                ? "bg-violet-600 text-white"
                                                : "bg-white/5 border border-white/15 text-white/25"
                                            }`}
                                        >
                                            {isDone ? <Check className="size-3.5" /> : i + 1}
                                        </div>
                                        <span className={`text-[11px] font-medium whitespace-nowrap transition-colors
                                            ${isDone || isActive ? "text-white" : "text-white/25"}`}
                                        >
                                            {step.label}
                                        </span>
                                    </div>

                                    {/* Connector line — stretch to fill */}
                                    {i < OFFLINE_SUB_STEPS.length - 1 && (
                                        <div className="flex-1 mx-3! mb-5!">
                                            <div className={`h-[2px] w-full transition-colors ${
                                                i < currentIndex ? "bg-violet-700" : "bg-white/10"
                                            }`} />
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            <div className="w-full">{children}</div>
        </div>
    );
}