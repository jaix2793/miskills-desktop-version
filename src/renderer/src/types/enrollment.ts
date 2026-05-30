// ─── All possible steps in the enrollment funnel ─────────────────────────────

export type EnrollStep =
    | "courses"
    | "course-detail"
    | "learning-mode"
    // Online path
    | "payment"
    | "success"
    // Offline path
    | "location"
    | "batch"
    | "seat"
    // payment + success shared

// ─── Step metadata for breadcrumb / progress bar ─────────────────────────────

export interface StepMeta {
    key: EnrollStep;
    label: string;
}

export const ONLINE_STEPS: StepMeta[] = [
    { key: "courses",       label: "Courses" },
    { key: "course-detail", label: "Course Detail" },
    { key: "learning-mode", label: "Learning Mode" },
    { key: "payment",       label: "Payment" },
    { key: "success",       label: "Success" },
];

export const OFFLINE_STEPS: StepMeta[] = [
    { key: "courses",       label: "Courses" },
    { key: "course-detail", label: "Course Detail" },
    { key: "learning-mode", label: "Learning Mode" },
    { key: "location",      label: "Location" },
    { key: "batch",         label: "Batch" },
    { key: "seat",          label: "Seat" },
    { key: "payment",       label: "Payment" },
    { key: "success",       label: "Success" },
];