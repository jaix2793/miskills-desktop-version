"use client"

// import { useState } from "react"
import {
  Calendar,
  Clock,
  MapPin,
  MonitorPlay,
  Building2,
  Download,
  ArrowRight,
  Armchair,
  BookOpen,
  Loader2,
  AlertCircle,
  CalendarRange,
} from "lucide-react"
import { Link, useNavigate } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { studentService } from "@/services/student.service"
import { useLearningStore } from "@/store/useLearningStore"

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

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

type LearningsResponse = {
  success: boolean
  message: string
  data: Learning[]
  pagination: {
    page: number
    limit: number
    totalPages: number
    totalItems: number
  }
}

/* -------------------------------------------------------------------------- */
/*                               HELPER UTILS                                 */
/* -------------------------------------------------------------------------- */

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  })

const formatTime = (t: string) => {
  const [h, m] = t.split(":").map(Number)
  const ampm = h >= 12 ? "PM" : "AM"
  const hour = h % 12 || 12
  return `${hour}:${m.toString().padStart(2, "0")} ${ampm}`
}

const formatDays = (days: string[]) => {
  const short: Record<string, string> = {
    monday: "Mon", tuesday: "Tue", wednesday: "Wed",
    thursday: "Thu", friday: "Fri", saturday: "Sat", sunday: "Sun",
  }
  return days.map((d) => short[d] ?? d).join(" · ")
}

const isExpiredFn = (learning: Learning) =>
  learning.status?.toLowerCase().trim() === "expired"

/* -------------------------------------------------------------------------- */
/*                                 COMPONENT                                  */
/* -------------------------------------------------------------------------- */

const Learning = () => {
  // const [selectedLearning, setSelectedLearning] = useState<Learning | null>(null)
  const navigate = useNavigate()

  const setSelectedLearning = useLearningStore((s) => s.setSelectedLearning)

  const page = 1
  const limit = 25

  const { data, isLoading, isError } = useQuery<LearningsResponse>({
    queryKey: ["student-learnings", page, limit],
    queryFn: async () => {
      const res = await studentService.getLearnings(page, limit)
      return res.data
    },
    staleTime: 1000 * 60 * 5,
  })

  /* ── Loading ── */
  if (isLoading) {
    return (
      <section className="w-full min-h-screen p-10 flex items-center justify-center">
        <div className="flex items-center gap-3 text-white/40">
          <Loader2 className="size-5 animate-spin" />
          <span className="text-sm">Loading your subscriptions…</span>
        </div>
      </section>
    )
  }

  /* ── Error ── */
  if (isError || !data?.success) {
    return (
      <section className="w-full min-h-screen p-10 flex items-center justify-center">
        <div className="flex items-center gap-3 text-red-400">
          <AlertCircle className="size-5" />
          <span className="text-sm">Failed to load subscriptions. Please try again.</span>
        </div>
      </section>
    )
  }

  const learnings = data.data

  /* -------------------------------------------------------------------------- */
  /*                                   RENDER                                   */
  /* -------------------------------------------------------------------------- */

  return (
    <section className="w-full min-h-screen overflow-auto p-10 space-y-6!">
      <div>
        <h1 className="text-5xl leading-tight">My Subscriptions</h1>
        <h3 className="text-xl font-light! pl-0.5">Track your learning progress</h3>
      </div>

      <div className="mt-8!">
        <div className="grid grid-cols-4 gap-3">

          {/* ── LEFT: Cards ── */}
          <div className="col-span-4 2xl:col-span-3! flex flex-col gap-4">

            {learnings.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#111127] p-10 flex flex-col items-center gap-3 text-center">
                <div className="size-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <BookOpen className="size-6 text-white/20" />
                </div>
                <p className="text-white/40 text-xl">
                  You don't have any active subscriptions yet.
                </p>
              </div>
            )}

            {learnings.map((learning) => {
              const isExpired = isExpiredFn(learning)
              const isOffline = learning.learningMode === "OFFLINE"

              return (
                <LearningCard
                  key={learning.id}
                  learning={learning}
                  isExpired={isExpired}
                  isOffline={isOffline}
                  onDownload={() => learning?.courseDocument && window.api?.downloadFile(learning.courseDocument)}
                  onViewDetails={() => {
                    setSelectedLearning(learning)
                    navigate(`/student/learning/${learning.subcategoryId}`, {
                      state: { subscriptionId: learning.id },
                    })
                  }}

                />
              )
            })}

            <div className="flex justify-center pt-2">
              <p className="text-lg font-light! text-white/50">
                Want to explore more courses?{" "}
                <Link
                  to="/student/courses"
                  className="text-violet-400 hover:text-violet-300 underline underline-offset-4 transition"
                >
                  Browse our courses and enroll
                </Link>
              </p>
            </div>
          </div>

          {/* ── RIGHT: Ads — untouched ── */}
          <div className={"rounded-[8px]! col-span-4 2xl:col-span-1 row-start-auto flex flex-col gap-4!"}>
            <div className="flex flex-col text-center justify-center items-center rounded-[8px] border border-white/50 w-full! h-[200px]!">
              <h2 className="text-lg!">Contact for Video Advertisement</h2>
              <br />
              <span className="text-lg!">
                E-Mail:{" "}
                <a href="mailto:contact@miskills.in" className="text-violet-400">
                  contact@miskills.in
                </a>
              </span>
            </div>

            <div className={"rounded-[8px]!"}>
              <div className="flex flex-col text-center justify-center items-center rounded-[8px] border border-white/50 w-full! h-[400px]!">
                <h2 className="text-lg!">Contact for Advertisement</h2>
                <br />
                <span className="text-lg!">
                  E-Mail:{" "}
                  <a href="mailto:contact@miskills.in" className="text-violet-400">
                    contact@miskills.in
                  </a>
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </section>
  )
}

export default Learning

/* -------------------------------------------------------------------------- */
/*                              LearningCard                                  */
/* -------------------------------------------------------------------------- */

function LearningCard({
  learning,
  isExpired,
  isOffline,
  onDownload,
  onViewDetails,
}: {
  learning: Learning
  isExpired: boolean
  isOffline: boolean
  onDownload: () => void
  onViewDetails: () => void
}) {
  const { batch, location, seatNumber, startDate, endDate, dailyHours } = learning

  return (
    <div
      className={`rounded-2xl border bg-[#111127] overflow-hidden transition-colors
        ${isExpired ? "border-white/10 opacity-70" : "border-white/20 hover:border-violet-500"}`}
    >
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-4 px-6 pt-5 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3 min-w-0">
          {/* Mode badge */}
          <span
            className={`flex items-center gap-1.5 text-base font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border shrink-0
              ${isOffline
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : "bg-sky-500/10 border-sky-500/30 text-sky-400"
              }`}
          >
            {isOffline
              ? <Building2 className="size-4" />
              : <MonitorPlay className="size-4" />
            }
            {isOffline ? "Offline" : "Online"}
          </span>

          {/* Category pill */}
          <span className="text-base font-medium text-white/40 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full truncate">
            {learning.category}
          </span>
        </div>

        {/* Status badge */}
        <span
          className={`flex items-center gap-1.5 text-base font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border shrink-0
            ${isExpired
              ? "bg-red-500/10 border-red-500/30 text-red-400"
              : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
            }`}
        >
          <span className={`size-1.5 rounded-full ${isExpired ? "bg-red-400" : "bg-emerald-400"}`} />
          {isExpired ? "Expired" : "Active"}
        </span>
      </div>

      {/* ── Body ── */}
      <div className="px-6 py-5 flex flex-col xl:flex-row xl:items-end gap-5">

        {/* Course name + details */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div>
            <p className="text-white/70 text-base font-semibold uppercase tracking-widest mb-1!">
              Course
            </p>
            <h2 className="text-xl font-bold text-white leading-snug">
              {learning.subcategory}
            </h2>
          </div>

          {/* Detail rows */}
          <div className="flex flex-wrap gap-x-6 gap-y-2.5">
            {/* Date range — always shown */}
            <DetailChip
              icon={<CalendarRange className="size-4.5 text-white/60 shrink-0" />}
              label={`${formatDate(startDate)} – ${formatDate(endDate)}`}
            />

            {/* Daily hours — always shown */}
            <DetailChip
              icon={<Clock className="size-4.5 text-white/60 shrink-0" />}
              label={`${dailyHours}h / day`}
            />

            {/* OFFLINE-only: batch schedule */}
            {isOffline && batch && (
              <DetailChip
                icon={<Calendar className="size-4.5 text-white/60 shrink-0" />}
                label={`${formatDays(batch.daysOfWeek)}  ·  ${formatTime(batch.startTime)} – ${formatTime(batch.endTime)}`}
              />
            )}

            {/* OFFLINE-only: location */}
            {isOffline && location && (
              <DetailChip
                icon={<MapPin className="size-4.5 text-white/60 shrink-0" />}
                label={`${location.name}, ${location.city}`}
              />
            )}

            {/* OFFLINE-only: seat */}
            {isOffline && seatNumber && (
              <DetailChip
                icon={<Armchair className="size-4.5 text-white/60 shrink-0" />}
                label={`Seat ${seatNumber}`}
              />
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 shrink-0">
          {learning.courseDocument && (
            <button
              onClick={onDownload}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] border border-white/20
                         bg-white/5 hover:bg-white/10 text-white/80 hover:text-white
                         text-sm font-medium transition-colors cursor-pointer"
            >
              <Download className="size-4.5" />
              Syllabus
            </button>
          )}

          <button
            onClick={onViewDetails}
            className="flex items-center gap-1.5 px-5 py-2.5 rounded-[10px]
                       bg-violet-600 hover:bg-violet-500
                       text-white text-base font-semibold transition-colors cursor-pointer"
          >
            View Details
            <ArrowRight className="size-5" />
          </button>
        </div>
      </div>
    </div>
  )
}

/* ── Tiny detail chip ── */

function DetailChip({
  icon,
  label,
}: {
  icon: React.ReactNode
  label: string
}) {
  return (
    <div className="flex items-center gap-1.5 text-white/80 text-base">
      {icon}
      <span>{label}</span>
    </div>
  )
}