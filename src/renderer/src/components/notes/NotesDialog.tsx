"use client"

import { useEffect } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useForm } from "react-hook-form"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { notesService } from "@/services/notes.service"
import { toast } from "sonner"
import { Loader } from "lucide-react"

type Mode = "add" | "edit"

type Props = {
  open: boolean
  onClose: () => void
  mode: Mode
  liveClassId: string
  instructorId: string
  note?: any
}

type FormValues = {
  title: string
  dayNumber: string
  pdf: File | null
}

const inputBase =
  "w-full px-3 py-2 bg-black/40 border border-white/10 rounded-[8px] text-white placeholder:text-white/40 focus:outline-none focus:border-violet-500/50 focus:ring-1 focus:ring-violet-500/30"

export default function NotesDialog({
  open,
  onClose,
  mode,
  liveClassId,
  instructorId,
  note,
}: Props) {
  const isEdit = mode === "edit"
  const queryClient = useQueryClient()

  /* ---------------------------- FORM ---------------------------- */

  const form = useForm<FormValues>({
    defaultValues: {
      title: "",
      dayNumber: "",
      pdf: null,
    },
  })

  /* ------------------------ PREFILL EDIT ------------------------ */

  useEffect(() => {
    if (isEdit && note) {
      form.reset({
        title: note.title,
        dayNumber: String(note.dayNumber),
        pdf: null,
      })
    }
  }, [isEdit, note, form])

  /* -------------------------- MUTATION -------------------------- */

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const fd = new FormData()

      fd.append("title", values.title)
      fd.append("dayNumber", values.dayNumber)

      if (!isEdit) {
        fd.append("liveClassId", liveClassId)
        fd.append("instructorId", instructorId)
      }

      if (values.pdf) {
        fd.append("pdf", values.pdf)
      }

      return isEdit
        ? notesService.updateNote(note._id, fd)
        : notesService.createNote(fd)
    },

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["notes", liveClassId],
      })

      toast.success(
        `Notes ${isEdit ? "updated" : "created"} successfully`
      )
      onClose()
    },

    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          "Something went wrong, please try again"
      )
    },
  })

  /* -------------------------------------------------------------- */

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-[8px] bg-black border border-violet-500/30 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            {isEdit ? "Edit Notes" : "Add Notes"}
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((v) =>
            mutation.mutate(v)
          )}
          className="space-y-4 mt-2"
        >
          {/* --------------------------- TITLE --------------------------- */}
          <Input
            label="Title"
            {...form.register("title", {
              required: "Title is required",
            })}
          />

          {/* ------------------------ DAY NUMBER ------------------------ */}
          <Input
            type="number"
            label="Day Number"
            {...form.register("dayNumber", {
              required: "Day number is required",
            })}
          />

          {/* ----------------------------- PDF ----------------------------- */}
          <div className="space-y-1">
            <label className="text-sm text-white/70">
              PDF {isEdit && "(optional)"}
            </label>
            <input
              type="file"
              accept="application/pdf"
              onChange={(e) =>
                form.setValue(
                  "pdf",
                  e.target.files?.[0] || null
                )
              }
              className="w-full text-sm text-white/80"
            />
            {isEdit && note?.pdfName && (
              <p className="text-xs text-white/50">
                Current file: {note.pdfName}
              </p>
            )}
          </div>

          {/* --------------------------- ACTION --------------------------- */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={mutation.isPending}
              className="btn-primary flex items-center gap-2"
            >
              {mutation.isPending && (
                <Loader className="size-5 animate-spin" />
              )}
              {isEdit ? "Update" : "Create"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* -------------------------------------------------------------------------- */

function Input({ label, type = "text", ...props }: any) {
  return (
    <div className="space-y-1">
      <label className="text-sm text-white/70">
        {label}
      </label>
      <input
        type={type}
        {...props}
        className={inputBase}
      />
    </div>
  )
}
