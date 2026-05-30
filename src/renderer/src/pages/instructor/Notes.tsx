"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { notesService } from "@/services/notes.service"

import { NotesListResponse } from "@/types/notes"
import NotesDialog from "@/components/notes/NotesDialog"

type Props = {
  liveClassId: string
  instructorId: string
}

const Notes = ({ liveClassId, instructorId }: Props) => {
  const [page, setPage] = useState(1)
  const [dialog, setDialog] = useState<{
    type: "add" | "edit"
    note?: any
  } | null>(null)

  /* --------------------------- GET NOTES --------------------------- */

  const { data, isLoading } = useQuery<NotesListResponse>({
    queryKey: ["notes", liveClassId, page],
    queryFn: async () => {
      const res = await notesService.getNotes(
        liveClassId,
        page,
        10
      )
      return res.data
    },
    enabled: !!liveClassId,
  })

  const notes = data?.data || []

  /* ---------------------------------------------------------------- */

  return (
    <section className="p-6 space-y-6">
      <div className="flex justify-between">
        <h1 className="text-3xl font-semibold">Notes</h1>

        <button
          className="btn-primary"
          onClick={() => setDialog({ type: "add" })}
        >
          + Add Notes
        </button>
      </div>

      <div className="border border-white/10 rounded-[8px] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/5">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Day</th>
              <th className="px-4 py-3">Instructor</th>
              <th className="px-4 py-3">PDF</th>
              <th className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {notes.map((n) => (
              <tr
                key={n._id}
                className="border-t border-white/5 hover:bg-white/5"
              >
                <td className="px-4 py-3 font-medium">
                  {n.title}
                </td>

                <td className="px-4 py-3 text-white/70">
                  Day {n.dayNumber}
                </td>

                <td className="px-4 py-3 text-white/70">
                  {n.instructorId?.name}
                </td>

                <td className="px-4 py-3">
                  {n.pdfUrl && (
                    <a
                      href={n.pdfUrl}
                      target="_blank"
                      className="text-violet-400 hover:underline"
                    >
                      {n.pdfName || "View PDF"}
                    </a>
                  )}
                </td>

                <td className="px-4 py-3 text-right space-x-3">
                  <button
                    className="text-blue-400 hover:underline"
                    onClick={() =>
                      setDialog({
                        type: "edit",
                        note: n,
                      })
                    }
                  >
                    Edit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {isLoading && (
          <div className="p-4 text-center text-white/60">
            Loading notes...
          </div>
        )}
      </div>

      {/* ------------------------ DIALOG ------------------------ */}

      {dialog && (
        <NotesDialog
          open
          mode={dialog.type}
          note={dialog.note}
          liveClassId={liveClassId}
          instructorId={instructorId}
          onClose={() => setDialog(null)}
        />
      )}
    </section>
  )
}

export default Notes
