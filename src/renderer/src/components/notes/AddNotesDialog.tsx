"use client"

import { useEffect, useState } from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select"
import { useForm } from "react-hook-form"
import { useMutation, useQuery } from "@tanstack/react-query"
import { adminBatchService } from "@/services/admin.service"
import { notesService } from "@/services/notes.service"
import { toast } from "sonner"
import { Loader } from "lucide-react"

type Props = {
  open: boolean
  onClose: () => void
  instructorId: string
}

type FormValues = {
  title: string
  dayNumber: string
  pdf: File | null
}

const inputBase =
  "w-full px-3 py-2 bg-black/40 border border-white/10 rounded-[8px] text-white focus:outline-none focus:border-violet-500/50"

export default function AddNotesDialog({
  open,
  onClose,
  instructorId,
}: Props) {
  const [selectedBatch, setSelectedBatch] = useState<string>("")
  const [selectedLiveClass, setSelectedLiveClass] =
    useState<string>("")

  /* ---------------------------- FORM ---------------------------- */

  const form = useForm<FormValues>({
    defaultValues: {
      title: "",
      dayNumber: "",
      pdf: null,
    },
  })

  /* ------------------------- GET BATCHES ------------------------ */

  const { data: batchesRes } = useQuery({
    queryKey: ["admin-batches-dropdown"],
    queryFn: async () => {
      const res = await adminBatchService.getBatches(1, 100)
      return res.data
    },
  })

  const batches = batchesRes?.data || []

  /* ---------------------- GET LIVE CLASSES ---------------------- */

  const { data: batchDetailsRes, isLoading: isClassesLoading } =
    useQuery({
      queryKey: ["admin-batch", selectedBatch],
      enabled: !!selectedBatch,
      queryFn: async () => {
        const res =
          await adminBatchService.getBatchById(
            selectedBatch
          )
        return res.data
      },
    })

  const liveClasses =
    batchDetailsRes?.data?.classes || []

  /* -------------------------- MUTATION -------------------------- */

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      const fd = new FormData()

      fd.append("liveClassId", selectedLiveClass)
      fd.append("instructorId", instructorId)
      fd.append("title", values.title)
      fd.append("dayNumber", values.dayNumber)

      if (values.pdf) {
        fd.append("pdf", values.pdf)
      }

      return notesService.createNote(fd)
    },

    onSuccess: () => {
      toast.success("Notes added successfully")
      onClose()
      form.reset()
      setSelectedBatch("")
      setSelectedLiveClass("")
    },

    onError: (err: any) => {
      toast.error(
        err?.response?.data?.message ||
          "Failed to create notes"
      )
    },
  })

  /* -------------------------------------------------------------- */

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl bg-black border border-violet-500/30 text-white">
        <DialogHeader>
          <DialogTitle className="text-2xl">
            Add Notes
          </DialogTitle>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit((v) =>
            mutation.mutate(v)
          )}
          className="space-y-4 mt-2"
        >
          {/* ----------------------- BATCH ----------------------- */}
          <div className="space-y-1">
            <label className="text-sm text-white/70">
              Batch
            </label>
            <Select
              value={selectedBatch}
              onValueChange={(v) => {
                setSelectedBatch(v)
                setSelectedLiveClass("")
              }}
            >
              <SelectTrigger className="bg-[#222020] border border-gray-700 py-5 rounded-[8px]">
                <SelectValue placeholder="Select Batch" />
              </SelectTrigger>
              <SelectContent className="bg-[#181b1d]">
                {batches.map((b: any) => (
                  <SelectItem key={b._id} value={b._id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* -------------------- LIVE CLASS --------------------- */}
          <div className="space-y-1">
            <label className="text-sm text-white/70">
              Live Class
            </label>
            <Select
              value={selectedLiveClass}
              onValueChange={setSelectedLiveClass}
              disabled={!selectedBatch || isClassesLoading}
            >
              <SelectTrigger className="bg-[#222020] border border-gray-700 py-5 rounded-[8px]">
                <SelectValue
                  placeholder={
                    isClassesLoading
                      ? "Loading classes..."
                      : "Select Live Class"
                  }
                />
              </SelectTrigger>
              <SelectContent className="bg-[#181b1d]">
                {liveClasses.map((c: any) => (
                  <SelectItem key={c._id} value={c._id}>
                    Day {c.day} –{" "}
                    {new Date(c.date).toLocaleDateString()}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* ------------------------ TITLE ------------------------ */}
          <Input
            label="Title"
            {...form.register("title", { required: true })}
          />

          {/* ---------------------- DAY NUMBER --------------------- */}
          <Input
            type="number"
            label="Day Number"
            {...form.register("dayNumber", {
              required: true,
            })}
          />

          {/* ------------------------- PDF ------------------------- */}
          <div className="space-y-1">
            <label className="text-sm text-white/70">
              PDF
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
            />
          </div>

          {/* ----------------------- ACTION ------------------------ */}
          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={
                mutation.isPending ||
                !selectedBatch ||
                !selectedLiveClass
              }
              className="btn-primary flex items-center gap-2"
            >
              {mutation.isPending && (
                <Loader className="size-5 animate-spin" />
              )}
              Create
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

/* ---------------------------------------------------------------- */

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
