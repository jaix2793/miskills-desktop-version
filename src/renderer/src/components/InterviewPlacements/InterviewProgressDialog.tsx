"use client"

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Check, Building2 } from "lucide-react"

export default function InterviewProgressDialog({ open, onClose, interview }: any) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="rounded-2xl! max-w-md! bg-[#0d0d1a]! border border-white/10! p-0! overflow-hidden!">

        {/* Header */}
        <DialogHeader className="px-6! pt-6! pb-4! border-b border-white/[0.07]!">
          <div className="flex items-center gap-3!">
            <div className="size-10! rounded-xl! bg-violet-600/20! border border-violet-500/30! flex items-center justify-center! shrink-0!">
              <Building2 className="size-5! text-violet-400!" />
            </div>
            <div>
              <p className="text-white/40 text-xs! font-bold uppercase tracking-widest mb-0.5!">Interview Progress</p>
              <DialogTitle className="text-white font-bold text-lg! leading-tight">
                {interview.company}
              </DialogTitle>
            </div>
          </div>
        </DialogHeader>

        {/* Timeline */}
        <div className="px-6! py-5! space-y-0!">
          <p className="text-white/30 text-xs! font-bold uppercase tracking-wider mb-4!">Stages</p>

          {interview.stages?.map((stage: any, index: number) => {
            const completed = stage.status === "completed"
            const active    = stage.status === "active"
            const isLast    = index === interview.stages.length - 1

            return (
              <div key={stage.step ?? index} className="flex gap-4!">
                {/* Timeline spine */}
                <div className="flex flex-col items-center!">
                  {/* Node */}
                  <div className={`
                    flex items-center justify-center size-7! rounded-full! border-2! shrink-0! transition-all
                    ${completed
                      ? "bg-violet-600! border-violet-500!"
                      : active
                      ? "bg-violet-500/15! border-violet-500!"
                      : "bg-white/5! border-white/20!"
                    }
                  `}>
                    {completed && <Check className="size-3.5! text-white!" />}
                    {active && !completed && <div className="size-2! rounded-full! bg-violet-400!" />}
                  </div>

                  {/* Connector */}
                  {!isLast && (
                    <div className={`w-px! flex-1! mt-1! mb-1! min-h-[20px]! ${completed ? "bg-violet-500/50!" : "bg-white/10!"}`} />
                  )}
                </div>

                {/* Content */}
                <div className={`pb-5! flex-1! ${isLast ? "pb-0!" : ""}`}>
                  <div className="flex items-center justify-between gap-2!">
                    <p className={`text-sm! font-semibold tracking-wide ${completed || active ? "text-white!" : "text-white/40!"}`}>
                      {stage.title}
                    </p>
                    <span className={`text-xs! px-2! py-0.5! rounded-full! border font-semibold capitalize shrink-0!
                      ${completed
                        ? "bg-emerald-500/10! border-emerald-500/30! text-emerald-400!"
                        : active
                        ? "bg-violet-500/10! border-violet-500/30! text-violet-400!"
                        : "bg-white/5! border-white/10! text-white/30!"
                      }`}>
                      {stage.status}
                    </span>
                  </div>
                  {stage.note && (
                    <p className="text-white/35 text-xs! mt-1!">{stage.note}</p>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </DialogContent>
    </Dialog>
  )
}