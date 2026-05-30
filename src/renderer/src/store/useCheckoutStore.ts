import { create } from "zustand"

type Mode = "online" | "offline"

interface CheckoutState {
  course: any | null
  mode: Mode | null

  city?: string
  batch?: any
  seat?: string

  setCourse: (course: any) => void
  setMode: (mode: Mode) => void

  setCity: (city: string) => void
  setBatch: (batch: any) => void
  setSeat: (seat: string) => void

  reset: () => void
}

export const useCheckoutStore = create<CheckoutState>((set) => ({
  course: null,
  mode: null,

  setCourse: (course) => set({ course }),
  setMode: (mode) => set({ mode }),

  setCity: (city) => set({ city }),
  setBatch: (batch) => set({ batch }),
  setSeat: (seat) => set({ seat }),

  reset: () =>
    set({
      course: null,
      mode: null,
      city: undefined,
      batch: undefined,
      seat: undefined,
    }),
}))