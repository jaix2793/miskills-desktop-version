"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { careerService } from "@/services/career.service"
import InterviewCard from "@/components/InterviewPlacements/InterviewCard"
import PlacementCard from "@/components/InterviewPlacements/PlacementCard"
import { Briefcase, CalendarDays, AlertCircle } from "lucide-react"

export default function Career() {
  const [tab, setTab] = useState<"interviews" | "placements">("interviews")

  const interviews = useQuery({
    queryKey: ["student-interviews"],
    queryFn: () => careerService.getInterviews().then(res => res.data),
  })

  const placements = useQuery({
    queryKey: ["student-placements"],
    queryFn: () => careerService.getPlacements().then(res => res.data),
  })

  const isLoading = tab === "interviews" ? interviews.isLoading : placements.isLoading
  const isError   = tab === "interviews" ? interviews.isError   : placements.isError

  const interviewList = interviews.data?.data
  const placementList = placements.data?.data

  return (
    <div className="w-full min-h-screen overflow-auto p-8! md:p-10! space-y-8!">

      {/* Header */}
      <div>
        <p className="text-violet-400 text-xs font-bold uppercase tracking-widest mb-1!">Career</p>
        <h1 className="text-3xl md:text-4xl! font-bold text-white leading-tight">
          Interviews & Placements
        </h1>
        <p className="text-white/40 text-sm! mt-1! font-light">
          Track your interview pipeline and placement history
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2!">
        {(["interviews", "placements"] as const).map(t => {
          const active = tab === t
          return (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex items-center gap-2! px-5! py-2! rounded-[8px]! text-xl! font-semibold transition-all cursor-pointer border
                ${active
                  ? "bg-violet-600 border-violet-500 text-white shadow-lg shadow-violet-900/30"
                  : "bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80"
                }`}
            >
              {t === "interviews"
                ? <CalendarDays className="size-3.5!" />
                : <Briefcase className="size-3.5!" />
              }
              {t === "interviews" ? "Interviews" : "Placements"}
              {/* count pill */}
              {t === "interviews" && Array.isArray(interviewList) && interviewList.length > 0 && (
                <span className={`text-xs! px-1.5! py-0.5! rounded-full! font-bold ${active ? "bg-white/20 text-white" : "bg-white/10 text-white/40"}`}>
                  {interviewList.length}
                </span>
              )}
              {t === "placements" && Array.isArray(placementList) && placementList.length > 0 && (
                <span className={`text-xs! px-1.5! py-0.5! rounded-full! font-bold ${active ? "bg-white/20 text-white" : "bg-white/10 text-white/40"}`}>
                  {placementList.length}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Content */}
      {isLoading && (
        <div className="flex items-center gap-3! text-white/40 py-10!">
          <div className="size-4! rounded-full! border-2! border-violet-500! border-t-transparent! animate-spin!" />
          <span className="text-sm!">Loading {tab}…</span>
        </div>
      )}

      {isError && !isLoading && (
        <div className="flex items-center gap-2! text-red-400 text-sm!">
          <AlertCircle className="size-4!" /> Failed to load {tab}. Please try again.
        </div>
      )}

      {!isLoading && !isError && tab === "interviews" && (
        Array.isArray(interviewList) && interviewList.length > 0 ? (
          <div className="grid grid-cols-1! 2xl:grid-cols-2! gap-4!">
            {interviewList.map((i: any, idx: number) => (
              <InterviewCard key={idx} data={i} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<CalendarDays className="size-6! text-white/20!" />}
            message="No interviews scheduled yet."
            sub="Your upcoming interviews will appear here once assigned."
          />
        )
      )}

      {!isLoading && !isError && tab === "placements" && (
        Array.isArray(placementList) && placementList.length > 0 ? (
          <div className="grid grid-cols-1! 2xl:grid-cols-2! gap-4!">
            {placementList.map((p: any, idx: number) => (
              <PlacementCard key={idx} data={p} />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={<Briefcase className="size-6! text-white/20!" />}
            message="No placements recorded yet."
            sub="Confirmed placements will show up here."
          />
        )
      )}
    </div>
  )
}

function EmptyState({ icon, message, sub }: { icon: React.ReactNode; message: string; sub: string }) {
  return (
    <div className="rounded-2xl! border border-white/10! bg-[#111127]! p-12! flex flex-col items-center gap-3! text-center">
      <div className="size-14! rounded-full! bg-white/5! border border-white/10! flex items-center justify-center!">
        {icon}
      </div>
      <p className="text-white font-semibold text-base!">{message}</p>
      <p className="text-white/35 text-sm! max-w-xs!">{sub}</p>
    </div>
  )
}