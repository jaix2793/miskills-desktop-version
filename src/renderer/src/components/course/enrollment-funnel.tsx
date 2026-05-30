"use client";

import { useState } from "react";

import { useEnrollmentStore } from "@/store/enrollmentStore";
import type { EnrollStep } from "@/types/enrollment";
import CourseDetail from "./course-details";
import LearningMode from "./learning-mode";
import LocationSelection from "./offline/location-selection";
import BatchSelection from "./offline/batch-selection";
import SeatSelection from "./offline/seat-selection";
import Payment from "./payment";
import PaymentSuccess from "./payment-success";

interface Props {
    initialSlug: string;      // passed from the courses listing page
    onExitToHome: () => void;
    onExitToCourses: () => void;
}

export default function EnrollmentFunnel({ initialSlug, onExitToHome, onExitToCourses }: Props) {
    const [step, setStep] = useState<EnrollStep>("course-detail");
    const [slug] = useState(initialSlug);
    const learningMode = useEnrollmentStore((s) => s.learningMode);

    function go(next: EnrollStep) { setStep(next); }

    switch (step) {
        case "course-detail":
            return (
                <CourseDetail
                    slug={slug}
                    onBack={onExitToCourses}
                    onChooseLearningMode={() => go("learning-mode")}
                    onDirectOnlinePayment={() => go("payment")}
                />
            );

        case "learning-mode":
            return (
                <LearningMode
                    onBack={() => go("course-detail")}
                    onSelectOnline={() => go("payment")}
                    onSelectOffline={() => go("location")}
                />
            );

        // ── Offline path ──────────────────────────────────────────────────────

        case "location":
            return (
                <LocationSelection
                    onBack={() => go("learning-mode")}
                    onNext={() => go("batch")}
                />
            );

        case "batch":
            return (
                <BatchSelection
                    onBack={() => go("location")}
                    onNext={() => go("seat")}
                />
            );

        case "seat":
            return (
                <SeatSelection
                    onBack={() => go("batch")}
                    onNext={() => go("payment")}
                />
            );

        // ── Shared ────────────────────────────────────────────────────────────

        case "payment":
            return (
                <Payment
                    onBack={() => go(learningMode === "offline" ? "seat" : "learning-mode")}
                    onSuccess={() => go("success")}
                />
            );

        case "success":
            return (
                <PaymentSuccess
                    onGoHome={onExitToHome}
                    onViewCourses={onExitToCourses}
                />
            );

        default:
            return null;
    }
}