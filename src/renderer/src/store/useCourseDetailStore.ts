import { create } from "zustand";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Plan {
    price: number;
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
    metrics?: {
        enrollments: { month: string; count: number; _id: string }[];
        placementRate: { month: string; rate: number; _id: string }[];
    };
    careerSupportCapability?: {
        enabled: boolean;
        totalInterviews: number;
        coolDownDays: number;
    };
    businessFundingCapability?: {
        enabled: boolean;
        totalMeetings: number;
        coolDownDays: number;
    };
}

interface CourseDetailStore {
    // Data
    selectedCourse: Subcategory | null;

    // UI State
    activeLearningMode: "online" | "offline";
    isLoadingCourse: boolean;
    courseError: string | null;

    // Actions
    setSelectedCourse: (course: Subcategory) => void;
    clearSelectedCourse: () => void;
    setActiveLearningMode: (mode: "online" | "offline") => void;
    setLoadingCourse: (loading: boolean) => void;
    setCourseError: (error: string | null) => void;
    reset: () => void;
}

const initialState = {
    selectedCourse: null,
    activeLearningMode: "offline" as const,
    isLoadingCourse: false,
    courseError: null,
};

export const useCourseDetailStore = create<CourseDetailStore>((set) => ({
    ...initialState,

    setSelectedCourse: (course) =>
        set({ selectedCourse: course, courseError: null }),

    clearSelectedCourse: () =>
        set({ selectedCourse: null }),

    setActiveLearningMode: (mode) =>
        set({ activeLearningMode: mode }),

    setLoadingCourse: (loading) =>
        set({ isLoadingCourse: loading }),

    setCourseError: (error) =>
        set({ courseError: error }),

    reset: () => set(initialState),
}));