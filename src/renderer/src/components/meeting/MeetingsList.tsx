"use client"

import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"
import { videoCallingService } from "@/services/videoCalling.service"
import { useAuth } from "@/store/auth/useAuthStore"
import { useNavigate } from "react-router"
import { attendanceService } from "@/services/attendance.service"
import {
  Video, Clock, CalendarDays, Users, ArrowRight,
  AlertCircle, Radio, CalendarClock, History,
} from "lucide-react"

/* -------------------------------------------------------------------------- */
/*                               HELPERS                                      */
/* -------------------------------------------------------------------------- */

const formatDate = (d: Date) =>
  d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })

const formatTime = (d: Date) =>
  d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true })

const statusConfig: Record<string, { label: string; dot: string; badge: string }> = {
  live:      { label: "Live",      dot: "bg-green-400",  badge: "bg-green-500/10 border-green-500/30 text-green-400" },
  scheduled: { label: "Scheduled", dot: "bg-amber-400",  badge: "bg-amber-500/10 border-amber-500/30 text-amber-400" },
  ended:     { label: "Ended",     dot: "bg-white/30",   badge: "bg-white/5 border-white/10 text-white/40" },
}

/* -------------------------------------------------------------------------- */
/*                            MEETING CARD                                    */
/* -------------------------------------------------------------------------- */

function MeetingCard({ meet, userRole }: { meet: any; userRole?: string }) {
  const navigate = useNavigate()
  const now = new Date()
  const start = new Date(meet.startDateTime)
  const end   = new Date(meet.endDateTime)
  const isJoinable = ["live", "scheduled"].includes(meet.status) && start <= now && end >= now

  const cfg = statusConfig[meet.status] ?? statusConfig.ended

  const handleJoin = () => {
    try {
      if (userRole === "instructor") {
        attendanceService.scheduleJob({
          scheduleId: meet.scheduleId,
          occurrenceId: meet._id,
          groupId: meet.groupId,
          endDateTime: meet.endDateTime,
        })
      }
      navigate(`/meetings/room?scheduleId=${meet.scheduleId}&occurrenceId=${meet._id}`)
    } catch {
      toast.error("Failed to join meeting")
    }
  }

  return (
    <div className={`rounded-2xl! border bg-[#111127]! p-5! flex flex-col gap-4! transition-all duration-200!
      ${isJoinable ? "border-green-500/30! hover:border-green-500/50!" : "border-white/10! hover:border-white/20!"}`}
    >
      {/* Top: title + status */}
      <div className="flex items-start justify-between gap-3!">
        <div className="flex-1 min-w-0!">
          <h4 className="text-white font-bold text-base! leading-snug truncate">{meet.title}</h4>
          {meet.group && (
            <div className="flex items-center gap-1.5! mt-1! text-white/40 text-xs!">
              <Users className="size-3!" />
              <span>{meet.group}</span>
            </div>
          )}
        </div>

        <span className={`flex items-center gap-1.5! text-xs! font-bold uppercase tracking-wider px-2.5! py-1! rounded-full! border shrink-0! ${cfg.badge}`}>
          <span className={`size-1.5! rounded-full! ${cfg.dot} ${meet.status === "live" ? "animate-pulse!" : ""}`} />
          {cfg.label}
        </span>
      </div>

      {/* Divider */}
      <div className="h-px! bg-white/[0.06]!" />

      {/* Date + time chips */}
      <div className="flex flex-wrap gap-2!">
        <Chip icon={<CalendarDays className="size-3.5!" />} label={formatDate(start)} />
        <Chip icon={<Clock className="size-3.5!" />} label={`${formatTime(start)} – ${formatTime(end)}`} />
      </div>

      {/* Join button */}
      {isJoinable && (userRole === "instructor" || userRole === "student") && (
        <button
          onClick={handleJoin}
          className="mt-auto! flex items-center justify-center gap-2! w-full! py-2.5! rounded-xl! bg-green-600! hover:bg-green-500! text-white! text-base! font-semibold! transition-colors! cursor-pointer!"
        >
          <Video className="size-4!" />
          Join Now
          <ArrowRight className="size-3.5!" />
        </button>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                               SECTION                                      */
/* -------------------------------------------------------------------------- */

function Section({
  icon, title, accent, meetings, userRole, emptyMsg,
}: {
  icon: React.ReactNode
  title: string
  accent: string
  meetings: any[]
  userRole?: string
  emptyMsg: string
}) {
  return (
    <div className="space-y-4! mb-4!">
      <div className={`flex items-center gap-2! text-base! font-bold uppercase tracking-widest ${accent}`}>
        {icon}
        {title}
        {meetings.length > 0 && (
          <span className="ml-1! px-1.5! py-0.5! rounded-full! bg-white/10! text-white/40! text-xs! font-bold">
            {meetings.length}
          </span>
        )}
      </div>

      {meetings.length === 0 ? (
        <div className="rounded-2xl! border border-white/10! bg-[#111127]! px-5! py-8! flex items-center justify-center!">
          <p className="text-white/60 text-base!">{emptyMsg}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1! 2xl:grid-cols-2! gap-4!">
          {meetings.map((meet: any) => (
            <MeetingCard key={meet._id} meet={meet} userRole={userRole} />
          ))}
        </div>
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                             MEETINGS LIST                                  */
/* -------------------------------------------------------------------------- */

const MeetingsList = () => {
  const { user } = useAuth()
  const participantId = user?._id
  const userRole = user?.role

  const { data = [], isLoading, isError, error } = useQuery({
    queryKey: ["participant-meetings", participantId],
    queryFn: async () => {
      const res = await videoCallingService.getParticipantMeetings(participantId as string)
      return res.data.data
    },
    enabled: !!participantId,
    staleTime: 2 * 60 * 1000,
  })

  if (isLoading) {
    return (
      <section className="w-full min-h-screen p-10! flex items-center gap-3! text-white/40">
        <div className="size-4! rounded-full! border-2! border-violet-500! border-t-transparent! animate-spin!" />
        <span className="text-base!">Loading meetings…</span>
      </section>
    )
  }

  if (isError) {
    return (
      <section className="w-full min-h-screen p-10! flex items-center gap-2! text-red-400">
        <AlertCircle className="size-4!" />
        <span className="text-base!">{(error as Error).message}</span>
      </section>
    )
  }

  const now = new Date()

  const classified = (data as any[]).reduce(
    (acc, meet) => {
      const start = new Date(meet.startDateTime)
      const end   = new Date(meet.endDateTime)
      if (["scheduled", "live"].includes(meet.status) && start <= now && end >= now) {
        acc.active.push(meet)
      } else if (meet.status === "scheduled" && start > now) {
        acc.upcoming.push(meet)
      } else {
        acc.past.push(meet)
      }
      return acc
    },
    { active: [] as any[], upcoming: [] as any[], past: [] as any[] }
  )

  return (
    <section className="w-full min-h-screen overflow-auto">

      {/* Header */}
      <div className="mb-4!">
        <p className="text-violet-400 text-lg! font-bold uppercase tracking-widest mb-2!">Virtual Classroom</p>
        <p className="text-white/80 text-xl! mt-1! font-light">Join live sessions and review past classes</p>
      </div>

      {/* Sections */}
      <Section
        icon={<Radio className="size-3.5!" />}
        title="Active Now"
        accent="text-green-400"
        meetings={classified.active}
        userRole={userRole}
        emptyMsg="No meetings are live right now"
      />

      <Section
        icon={<CalendarClock className="size-3.5!" />}
        title="Upcoming"
        accent="text-amber-400"
        meetings={classified.upcoming}
        userRole={userRole}
        emptyMsg="No upcoming meetings scheduled"
      />

      <Section
        icon={<History className="size-3.5!" />}
        title="Past"
        accent="text-white/40"
        meetings={classified.past}
        userRole={userRole}
        emptyMsg="No past meetings yet"
      />
    </section>
  )
}

export default MeetingsList

/* -------------------------------------------------------------------------- */
/*                                 Chip                                       */
/* -------------------------------------------------------------------------- */

function Chip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5! text-white/50 text-xs! px-2.5! py-1! rounded-full! border border-white/10! bg-white/5!">
      {icon}
      <span>{label}</span>
    </div>
  )
}