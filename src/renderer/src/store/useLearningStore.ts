import { create } from "zustand"

type Pricing = {
  totalPrice: number
  gstPercent: number
  currency: string
  monthlyPrice: number | null
}

type BatchInfo = {
  _id: string
  name: string
  daysOfWeek: string[]
  startTime: string
  endTime: string
}

type LocationInfo = {
  _id: string
  name: string
  city: string
  address: string
  mapLink?: string
}

type Learning = {
  id: string
  category: string
  subcategory: string
  subcategoryId: string
  startDate: string
  endDate: string
  status: "Active" | "Expired" | "active" | "expired"
  isActive: boolean
  pricing: Pricing
  dailyHours: number
  renewalCount: number
  courseDocument: string | null
  learningMode?: "ONLINE" | "OFFLINE"
  location?: LocationInfo
  batch?: BatchInfo
  seatNumber?: string
}

type LearningStore = {
  selectedLearning: Learning | null
  setSelectedLearning: (learning: Learning) => void
  clearSelectedLearning: () => void
}

export const useLearningStore = create<LearningStore>((set) => ({
  selectedLearning: null,
  setSelectedLearning: (learning) => set({ selectedLearning: learning }),
  clearSelectedLearning: () => set({ selectedLearning: null }),
}))