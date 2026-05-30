"use client"

import { useState } from "react"
import InterviewProgressDialog from "./InterviewProgressDialog"
import { MapPin, Calendar, Clock, Mail, Phone, User } from "lucide-react"

const statusStyles: Record<string, string> = {
  scheduled:  "bg-sky-500/10 border-sky-500/30 text-sky-300",
  pending:    "bg-amber-500/10 border-amber-500/30 text-amber-300",
  completed:  "bg-emerald-500/10 border-emerald-500/30 text-emerald-300",
  rejected:   "bg-red-500/10 border-red-500/30 text-red-300",
  selected:   "bg-violet-500/10 border-violet-500/30 text-violet-300",
}

const statusDot: Record<string, string> = {
  scheduled: "bg-sky-400",
  pending:   "bg-amber-400",
  completed: "bg-emerald-400",
  rejected:  "bg-red-400",
  selected:  "bg-violet-400",
}

export default function InterviewCard({ data }: any) {
  const [open, setOpen] = useState(false)

  const statusKey = (data.interviewStatus ?? "").toLowerCase()
  const badgeClass = statusStyles[statusKey] ?? "bg-white/10 border-white/20 text-white/60"
  const dotClass   = statusDot[statusKey]   ?? "bg-white/40"

  return (
    <>
      <div
        onClick={() => setOpen(true)}
        className="group cursor-pointer rounded-2xl! border border-white/10! hover:border-violet-500/40! bg-[#111127]! p-5! transition-all duration-200! space-y-4!"
      >
        {/* Top row: company + status */}
        <div className="flex items-start justify-between gap-3!">
          <div className="flex-1 min-w-0!">
            <p className="text-white/40 text-xs! font-bold uppercase tracking-widest mb-1!">Company</p>
            <h3 className="text-white font-bold text-lg! leading-snug truncate">{data.company}</h3>
          </div>
          <span className={`flex items-center gap-1.5! text-xs! font-bold uppercase tracking-wider px-2.5! py-1! rounded-full! border shrink-0! ${badgeClass}`}>
            <span className={`size-1.5! rounded-full! ${dotClass}`} />
            {data.interviewStatus}
          </span>
        </div>

        {/* Divider */}
        <div className="h-px! bg-white/[0.06]!" />

        {/* Candidate info */}
        <div className="grid grid-cols-1! md:grid-cols-3! gap-2!">
          <InfoRow icon={<User className="size-3.5! text-white/30!" />} label={data.studentName} />
          <InfoRow icon={<Phone className="size-3.5! text-white/30!" />} label={data.phone} />
          <InfoRow icon={<Mail className="size-3.5! text-white/30!" />} label={data.email} />
        </div>

        {/* Date + location */}
        <div className="flex flex-wrap gap-3!">
          <Chip icon={<Calendar className="size-3.5!" />} label={data.interviewDate} />
          <Chip icon={<Clock className="size-3.5!" />} label={data.interviewTime} />
          {data.location && (
            <Chip icon={<MapPin className="size-3.5!" />} label={data.location} />
          )}
        </div>

        {/* View progress hint */}
        <p className="text-violet-400/60 text-xs! group-hover:text-violet-400! transition-colors">
          Click to view interview progress →
        </p>
      </div>

      <InterviewProgressDialog
        open={open}
        onClose={() => setOpen(false)}
        interview={data}
      />
    </>
  )
}

function InfoRow({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5! text-white/60 text-sm! min-w-0!">
      {icon}
      <span className="truncate">{label ?? "—"}</span>
    </div>
  )
}

function Chip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5! text-white/55 text-xs! px-2.5! py-1! rounded-full! border border-white/10! bg-white/5!">
      {icon}
      <span>{label}</span>
    </div>
  )
}