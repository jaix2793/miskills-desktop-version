"use client"

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog"
import { useForm } from "react-hook-form"
import { useMutation } from "@tanstack/react-query"
import { adminBatchService } from "@/services/admin.service"
import { Loader } from "lucide-react"
import { toast } from "sonner"
import { AxiosError } from "axios"
import { formatTimeFromUTCDate } from "@/utils/time"

type Props = {
    open: boolean
    liveClass: any
    onClose: () => void
}

export default function ScheduleMeetingDialog({
    open,
    liveClass,
    onClose,
}: Props) {
    const form = useForm({
        defaultValues: { topic: "" },
    })

    const mutation = useMutation({
        mutationFn: (payload: {
            liveClassId: string
            topic: string
        }) => adminBatchService.scheduleMeeting(payload),

        onSuccess: (res: any) => {
            toast.success(
                res?.data?.message || "Meeting scheduled successfully"
            )
            onClose()
        },

        onError: (error) => {
            const err = error as AxiosError<any>

            toast.error(
                err.response?.data?.message ||
                "Failed to schedule meeting. Please try again."
            )
        },
    })
    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-w-md bg-black border border-violet-500/30">
                <DialogHeader>
                    <DialogTitle className="flex flex-col gap-2">
                        <div className="font-semibold! text-xl!">
                            Schedule Meeting
                        </div>
                        <div className="text-lg!">
                            <strong className="font-semibold!">Day: </strong> {liveClass?.day} | <strong className="font-semibold!">Date: </strong>{liveClass?.date}
                        </div>
                        <div className="text-lg!">
                            <strong className="font-semibold!">Timings: </strong>
                            {formatTimeFromUTCDate(
                                liveClass.startDateTime
                            )}
                            {" - "}
                            
                            {formatTimeFromUTCDate(
                                liveClass.endDateTime
                            )}
                        </div>
                        <div className="text-lg!">
                            <strong className="font-semibold!">Instructor: </strong> {liveClass?.conductedByInstructor?.name}
                        </div>
                    </DialogTitle>
                </DialogHeader>

                <form
                    onSubmit={form.handleSubmit((v) =>
                        mutation.mutate({
                            liveClassId: liveClass._id,
                            topic: v.topic,
                        })
                    )}
                    className="space-y-4!"
                >
                    <input
                        {...form.register("topic", {
                            required: true,
                        })}
                        placeholder="Meeting topic"
                        className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded text-white"
                    />

                    <button
                        type="submit"
                        disabled={mutation.isPending}
                    >
                        <span className="btn-primary flex items-center gap-2">
                            <span>
                                {mutation.isPending ? (
                                    <Loader className={"size-6 animate-spin"} />
                                ) : "Schedule"}
                            </span>
                        </span>
                    </button>
                </form>
            </DialogContent>
        </Dialog>
    )
}
