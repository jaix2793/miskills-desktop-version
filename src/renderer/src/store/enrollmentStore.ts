import { create } from "zustand";

export interface Plan {
    monthlyPrice: number;
    totalPrice: number;
    features: string[];
    isActive: boolean;
}

export interface ToolOrPlatform {
    _id: string;
    name: string;
    icon: string;
}

export interface CurriculumModule {
    _id: string;
    moduleName: string;
    duration: string;
    topics: string[];
}

export interface Subcategory {
    _id: string;
    name: string;
    slug: string;
    description: string;
    tag: "HOT" | "POPULAR" | "NEW" | "DEFAULT";
    enrolledCount: number;
    durationMonths: number;
    dailyHours: number;
    monthlyPrice: number | null;
    totalPrice: number;
    billingType: string;
    rating: { value: number; count: number };
    plans: { online: Plan; offline: Plan };
    whatYouWillLearn: string[];
    toolsAndPlatforms: ToolOrPlatform[];
    curriculum: CurriculumModule[];
    categoryId: string;
    type?: string;
    isActive?: boolean;
    document?: string;
    featureImage?: string;
    featureImageURL?: string;
    metrics?: {
        enrollments: { month: string; count: number; _id: string }[];
        placementRate: { month: string; rate: number; _id: string }[];
    };
}

// ── Offline funnel ────────────────────────────────────────────────────────────

export interface Location {
    _id: string;
    name: string;
    city: string;
    address: string;
    mapLink: string;
    landmark?: string;
    isActive: boolean;
}

export interface BatchSlot {
    _id: string;
    name: string;
    /** Human-readable label, e.g. "Morning Batch (Mon / Wed / Fri)" */
    label: string;
    startDate: string;
    endDate: string;
    startTime: string;       // "14:30"
    endTime: string;         // "17:30"
    /** Human-readable time range, e.g. "2:30 PM – 5:30 PM" */
    time: string;
    daysOfWeek: string[];    // ["monday", "wednesday", "friday"]
    totalSeats: number;
    availableSeats: number;
}

export interface Seat {
    _id: string;
    seatId: string;
    status: "available" | "booked" | "locked";
    lockedBy: string | null;
}

export type BillingCycle = "monthly" | "full";

// ── Store ─────────────────────────────────────────────────────────────────────

export interface EnrollmentStore {
    selectedCourse: Subcategory | null;
    isLoadingCourse: boolean;
    courseError: string | null;

    learningMode: "online" | "offline" | null;
    selectedLocation: Location | null;
    selectedBatch: BatchSlot | null;
    selectedSeat: Seat | null;
    billingCycle: BillingCycle;

    setSelectedCourse: (course: Subcategory) => void;
    clearSelectedCourse: () => void;
    setLoadingCourse: (v: boolean) => void;
    setCourseError: (v: string | null) => void;
    setLearningMode: (mode: "online" | "offline") => void;
    setSelectedLocation: (loc: Location) => void;
    setSelectedBatch: (batch: BatchSlot) => void;
    setSelectedSeat: (seat: Seat) => void;
    setBillingCycle: (cycle: BillingCycle) => void;

    resetFunnel: () => void;
    resetAll: () => void;
}

const funnelDefaults = {
    learningMode: null,
    selectedLocation: null,
    selectedBatch: null,
    selectedSeat: null,
    billingCycle: "monthly" as BillingCycle,
};

export const useEnrollmentStore = create<EnrollmentStore>((set) => ({
    selectedCourse: null,
    isLoadingCourse: false,
    courseError: null,
    ...funnelDefaults,

    setSelectedCourse: (course) => set({ selectedCourse: course, courseError: null }),
    clearSelectedCourse: () => set({ selectedCourse: null }),
    setLoadingCourse: (v) => set({ isLoadingCourse: v }),
    setCourseError: (v) => set({ courseError: v }),
    setLearningMode: (mode) => set({ learningMode: mode }),
    setSelectedLocation: (loc) => set({ selectedLocation: loc }),
    setSelectedBatch: (batch) => set({ selectedBatch: batch }),
    setSelectedSeat: (seat) => set({ selectedSeat: seat }),
    setBillingCycle: (cycle) => set({ billingCycle: cycle }),

    resetFunnel: () => set(funnelDefaults),
    resetAll: () => set({ selectedCourse: null, courseError: null, isLoadingCourse: false, ...funnelDefaults }),
}));