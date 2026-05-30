"use client"

import { useParams, useLocation, useNavigate } from "react-router"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { attendanceService } from "@/services/attendance.service"
import { batchService } from "@/services/batch.service"
import { toast } from "sonner"
import AttendanceGrid from "@/components/attendance/AttendanceGrid"
import ConfirmEnrollDialog from "@/components/attendance/ConfirmEnrollDialog"
import { useState } from "react"
import { useLearningStore } from "@/store/useLearningStore"
import {
  CalendarDays, Clock, User, CheckCircle2, XCircle,
  BarChart3, BookOpen, Layers, ArrowRight, Loader2,
  MapPin, Armchair, Building2, MonitorPlay, ArrowLeft,
  CalendarRange, AlertCircle,
} from "lucide-react"

/* -------------------------------------------------------------------------- */
/*                                  HELPERS                                   */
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

/* -------------------------------------------------------------------------- */

export default function LearningDetails() {
  const { subcategoryId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const subscriptionId = location.state?.subscriptionId
  const selectedLearning = useLearningStore((s) => s.selectedLearning)

  const [selectedBatch, setSelectedBatch] = useState<any>(null)
  const queryClient = useQueryClient()

  const isOffline = selectedLearning?.learningMode === "OFFLINE"
  const hasBatchInStore = !!selectedLearning?.batch

  /* ── Attendance ── */
  const { data: attendanceRes, isLoading: attendanceLoading } = useQuery({
    queryKey: ["attendance", subcategoryId],
    queryFn: async () => {
      const res = await attendanceService.getBySubcategory(subcategoryId!)
      return res.data
    },
  })

  const attendance = attendanceRes?.data
  const hasAttendance =
    attendance && attendance.batchName && attendance.attendance?.length > 0

  /* ── Active Batches (only if no batch in store and no attendance) ── */
  const { data: batchRes, isLoading: batchLoading } = useQuery({
    queryKey: ["active-batches", subcategoryId],
    enabled: !hasBatchInStore && !!attendance && !hasAttendance,
    queryFn: async () => {
      const res = await batchService.getActiveBatches(subcategoryId!)
      return res.data
    },
  })

  const batches = batchRes?.data ?? []

  /* ── Enroll ── */
  const enrollMutation = useMutation({
    mutationFn: batchService.enrollInBatch,
    onSuccess: () => {
      toast.success("Batch enrolled successfully")
      setSelectedBatch(null)
      queryClient.invalidateQueries({ queryKey: ["attendance", subcategoryId] })
      queryClient.invalidateQueries({ queryKey: ["active-batches", subcategoryId] })
    },
    onError: () => {
      toast.error("Failed to enroll. Please try again or contact Support.")
    },
  })

  /* ── Loading ── */
  if (attendanceLoading) return <PageLoader message="Loading learning details…" />

  /* -------------------------------------------------------------------------- */
  /*                               SHARED HEADER                                */
  /* -------------------------------------------------------------------------- */

  const SharedHeader = () => (
    <div className="flex flex-col gap-2 mb-8!">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1.5 text-violet-400 hover:text-violet-300 text-xl font-medium transition-colors w-fit mb-2! cursor-pointer"
      >
        <ArrowLeft className="size-5" /> Back to Subscriptions
      </button>

      {/* Course info banner */}
      <div className="rounded-2xl border border-white/10 bg-[#111127] px-6 py-5 flex flex-col xl:flex-row xl:items-center gap-5">
        {/* Left: name + meta */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {/* Mode badge */}
            <span className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border shrink-0
              ${isOffline
                ? "bg-amber-500/10 border-amber-500/30 text-amber-400"
                : "bg-sky-500/10 border-sky-500/30 text-sky-400"}`}>
              {isOffline ? <Building2 className="size-3" /> : <MonitorPlay className="size-3" />}
              {isOffline ? "Offline" : "Online"}
            </span>
            {/* Status */}
            {selectedLearning && (
              <span className={`flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border shrink-0
                ${selectedLearning.status?.toLowerCase() === "expired"
                  ? "bg-red-500/10 border-red-500/30 text-red-400"
                  : "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"}`}>
                <span className={`size-1.5 rounded-full ${selectedLearning.status?.toLowerCase() === "expired" ? "bg-red-400" : "bg-emerald-400"}`} />
                {selectedLearning.status}
              </span>
            )}
            {/* Category */}
            {selectedLearning?.category && (
              <span className="text-[11px] font-medium text-white/40 bg-white/5 border border-white/10 px-2.5 py-1 rounded-full">
                {selectedLearning.category}
              </span>
            )}
          </div>

          <h1 className="text-2xl md:text-3xl font-bold text-white leading-tight">
            {selectedLearning?.subcategory ?? attendance?.batchName ?? "Learning Details"}
          </h1>

          {/* Detail chips */}
          {selectedLearning && (
            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-1">
              <Chip icon={<CalendarRange className="size-3.5 text-white/30" />}
                label={`${formatDate(selectedLearning.startDate)} – ${formatDate(selectedLearning.endDate)}`} />
              <Chip icon={<Clock className="size-3.5 text-white/30" />}
                label={`${selectedLearning.dailyHours}h / day`} />
              {isOffline && selectedLearning.batch && (
                <Chip icon={<CalendarDays className="size-3.5 text-white/30" />}
                  label={`${formatDays(selectedLearning.batch.daysOfWeek)} · ${formatTime(selectedLearning.batch.startTime)} – ${formatTime(selectedLearning.batch.endTime)}`} />
              )}
              {isOffline && selectedLearning.location && (
                <Chip icon={<MapPin className="size-3.5 text-white/30" />}
                  label={`${selectedLearning.location.name}, ${selectedLearning.location.city}`} />
              )}
              {isOffline && selectedLearning.seatNumber && (
                <Chip icon={<Armchair className="size-3.5 text-white/30" />}
                  label={`Seat ${selectedLearning.seatNumber}`} />
              )}
            </div>
          )}
        </div>

        {/* Right: pricing */}
        {/* {selectedLearning?.pricing && (
          <div className="shrink-0 flex flex-col items-end gap-1 text-right">
            <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">Total Paid</p>
            <p className="text-2xl font-bold text-white">
              ₹{selectedLearning.pricing.totalPrice.toLocaleString("en-IN")}
            </p>
            <p className="text-white/40 text-xs">incl. {selectedLearning.pricing.gstPercent}% GST</p>
          </div>
        )} */}
      </div>
    </div>
  )

  /* -------------------------------------------------------------------------- */
  /*                           HAS ATTENDANCE DATA                              */
  /* -------------------------------------------------------------------------- */

  if (hasAttendance) {
    const completion = attendance.completionPercentage
    const completionColor = completion >= 75 ? "text-emerald-400" : completion >= 50 ? "text-amber-400" : "text-red-400"
    const completionBar = completion >= 75 ? "bg-emerald-500" : completion >= 50 ? "bg-amber-500" : "bg-red-500"

    return (
      <section className="p-6 md:p-10">
        <SharedHeader />

        {/* Stat cards */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6!">
          <StatCard icon={<Layers className="size-4" />} label="Total Classes" value={attendance.totalDays} />
          <StatCard icon={<CheckCircle2 className="size-4" />} label="Attended" value={attendance.attendedDays} accent="text-emerald-400" iconColor="text-emerald-400" />
          <StatCard icon={<XCircle className="size-4" />} label="Missed" value={attendance.missedDays} accent="text-red-400" iconColor="text-red-400" />
          <StatCard
            icon={<BarChart3 className="size-4" />}
            label="Completion"
            value={`${completion}%`}
            accent={completionColor}
            iconColor={completionColor}
            extra={
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-2">
                <div className={`h-full rounded-full transition-all ${completionBar}`} style={{ width: `${completion}%` }} />
              </div>
            }
          />
        </div>

        {/* Attendance grid */}
        <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 md:p-6">
          <div className="flex items-center gap-2 mb-5!">
            <BookOpen className="size-4 text-violet-400" />
            <p className="text-white/50 text-xs font-bold uppercase tracking-widest">Class-by-class Attendance</p>
          </div>
          <AttendanceGrid attendance={attendance.attendance} />
        </div>
      </section>
    )
  }

  /* -------------------------------------------------------------------------- */
  /*                     BATCH IN STORE — show details, no attendance           */
  /* -------------------------------------------------------------------------- */

  if (hasBatchInStore) {
    const batch = selectedLearning!.batch!

    return (
      <section className="p-6 md:p-10">
        <SharedHeader />

        {/* Batch info card */}
        <div className="rounded-2xl border border-white/10 bg-[#111127] p-6 mb-6!">
          <div className="flex items-center gap-2 mb-5!">
            <CalendarDays className="size-4 text-violet-400" />
            <p className="text-xs font-bold uppercase tracking-widest text-white/50">Batch Information</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InfoTile label="Batch Name" value={batch.name} />
            <InfoTile label="Schedule" value={formatDays(batch.daysOfWeek)} />
            <InfoTile label="Timing" value={`${formatTime(batch.startTime)} – ${formatTime(batch.endTime)}`} />
          </div>
        </div>

        {/* No attendance yet */}
        <div className="rounded-2xl border border-white/10 bg-[#111127] p-10 flex flex-col items-center gap-3 text-center">
          <div className="size-14 rounded-full bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
            <AlertCircle className="size-6 text-violet-400/60" />
          </div>
          <p className="text-white font-semibold text-base">No attendance recorded yet</p>
          <p className="text-white/40 text-sm max-w-xs">
            Attendance will appear here once your classes begin. Check back after your first session.
          </p>
        </div>
      </section>
    )
  }

  /* -------------------------------------------------------------------------- */
  /*                           BATCH SELECTION                                  */
  /* -------------------------------------------------------------------------- */

  if (batchLoading) return <PageLoader message="Checking available batches…" />

  if (batches.length === 0) {
    return (
      <section className="p-6 md:p-10">
        <SharedHeader />
        <div className="max-w-md rounded-2xl border border-white/10 bg-[#111127] p-8 flex flex-col items-center gap-4 text-center">
          <div className="size-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
            <CalendarDays className="size-6 text-white/30" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white mb-1!">No active batches</h2>
            <p className="text-white/50 text-sm">We'll notify you when a batch opens up.</p>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="p-6 md:p-10">
      <SharedHeader />

      <div className="flex flex-col gap-1 mb-6!">
        <div className="flex items-center gap-2 text-violet-400 text-sm font-semibold uppercase tracking-widest mb-1!">
          <CalendarDays className="size-3.5" /> Batch Enrollment
        </div>
        <h2 className="text-2xl font-bold text-white">Choose a Batch</h2>
        <p className="text-white/50 text-sm mt-0.5">Select the schedule that works best for you.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 2xl:grid-cols-3 gap-4">
        {batches.map((batch: any) => (
          <BatchCard key={batch._id} batch={batch} onEnroll={() => setSelectedBatch(batch)} />
        ))}
      </div>

      {selectedBatch && (
        <ConfirmEnrollDialog
          open
          batch={selectedBatch}
          loading={enrollMutation.isPending}
          onCancel={() => setSelectedBatch(null)}
          onConfirm={() => enrollMutation.mutate({ subscriptionId, batchId: selectedBatch._id })}
        />
      )}
    </section>
  )
}

/* -------------------------------------------------------------------------- */
/*                              Sub-components                                 */
/* -------------------------------------------------------------------------- */

function PageLoader({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center gap-3 p-20 text-white/40">
      <Loader2 className="size-5 animate-spin" />
      <span className="text-sm">{message}</span>
    </div>
  )
}

function Chip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-white/55 text-sm">
      {icon}
      <span>{label}</span>
    </div>
  )
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-white/5 border border-white/[0.07] px-4 py-3">
      <p className="text-white/40 text-xs font-semibold uppercase tracking-wider mb-1!">{label}</p>
      <p className="text-white font-semibold text-sm">{value}</p>
    </div>
  )
}

function StatCard({
  icon, label, value, accent = "text-white", iconColor = "text-white/40", extra,
}: {
  icon: React.ReactNode; label: string; value: string | number
  accent?: string; iconColor?: string; extra?: React.ReactNode
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 flex flex-col gap-3">
      <div className={`${iconColor} flex items-center gap-1.5`}>
        {icon}
        <span className="text-xs font-bold uppercase tracking-wider text-white/40">{label}</span>
      </div>
      <p className={`text-3xl font-bold leading-none ${accent}`}>{value}</p>
      {extra}
    </div>
  )
}

function BatchCard({ batch, onEnroll }: { batch: any; onEnroll: () => void }) {
  const start = new Date(batch.startDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
  const end = new Date(batch.endDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })

  return (
    <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 flex flex-col gap-5 hover:border-violet-500/30 transition-colors">
      <p className="text-white font-bold text-lg leading-snug">{batch.name}</p>
      <div className="flex flex-col gap-2.5">
        <DetailRow icon={<CalendarDays className="size-3.5 text-white/30 shrink-0" />} label={`${start} – ${end}`} />
        <DetailRow icon={<Clock className="size-3.5 text-white/30 shrink-0" />} label={`${batch.startTime} – ${batch.endTime}`} />
        <DetailRow icon={<User className="size-3.5 text-white/30 shrink-0" />} label={batch.assignedInstructor?.name ?? "—"} />
      </div>
      <div className="h-px bg-white/[0.07]" />
      <button
        onClick={onEnroll}
        className="flex items-center justify-center gap-2 w-full py-3 rounded-[10px] bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors cursor-pointer"
      >
        Enroll Now <ArrowRight className="size-4" />
      </button>
    </div>
  )
}

function DetailRow({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-white/70 text-sm">
      {icon}{label}
    </div>
  )
}