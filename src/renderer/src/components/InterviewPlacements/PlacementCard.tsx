"use client"

import { MapPin, Briefcase, BadgeCheck } from "lucide-react"

export default function PlacementCard({ data }: any) {
  return (
    <div className="rounded-2xl! border border-white/10! bg-[#111127]! p-5! space-y-4! hover:border-emerald-500/30! transition-all duration-200!">

      {/* Top: company + verified badge */}
      <div className="flex items-start justify-between gap-3!">
        <div className="flex-1 min-w-0!">
          <p className="text-white/40 text-xs! font-bold uppercase tracking-widest mb-1!">Company</p>
          <h3 className="text-white font-bold text-lg! leading-snug">{data.company}</h3>
        </div>
        <div className="flex items-center gap-1.5! text-emerald-400 text-xs! font-bold uppercase tracking-wider px-2.5! py-1! rounded-full! border border-emerald-500/30! bg-emerald-500/10! shrink-0!">
          <BadgeCheck className="size-3.5!" />
          Placed
        </div>
      </div>

      <div className="h-px! bg-white/[0.06]!" />

      {/* Role + location */}
      <div className="flex flex-wrap gap-3!">
        <div className="flex items-center gap-1.5! text-white/60 text-sm!">
          <Briefcase className="size-3.5! text-white/30!" />
          <span>{data.role || "Role not specified"}</span>
        </div>
        {data.location && (
          <div className="flex items-center gap-1.5! text-white/60 text-sm!">
            <MapPin className="size-3.5! text-white/30!" />
            <span>{data.location}</span>
          </div>
        )}
      </div>

      {/* Package */}
      {data.package && (
        <div className="rounded-xl! border border-emerald-500/20! bg-emerald-500/8! px-4! py-3!">
          <p className="text-white/40 text-xs! font-semibold uppercase tracking-wider mb-0.5!">Package</p>
          <p className="text-emerald-400 font-bold text-xl! leading-none">{data.package}</p>
        </div>
      )}
    </div>
  )
}