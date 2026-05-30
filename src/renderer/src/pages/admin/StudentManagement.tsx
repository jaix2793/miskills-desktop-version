"use client"

import { useState } from "react"
import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query"
import { studentService } from "@/services/student.service"
import { StudentListResponse, Student } from "@/types/student"
import StudentTable from "@/components/admin/students/StudentTable"
import EditStudentDialog from "@/components/admin/students/EditStudentDialog"
import ConfirmDeleteAlert from "@/components/common/ConfirmDeleteAlert"
import ViewStudentDialog from "@/components/admin/students/ViewStudentDialog"
import z from "zod"
import { format, isBefore, parseISO, subYears } from "date-fns"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"

const formSchema = z
  .object({
    fromDate: z.string().min(1, "From date is required"),
    toDate: z.string().min(1, "To date is required"),
  })
  .refine(
    (data) => parseISO(data.fromDate) <= parseISO(data.toDate),
    {
      message: "From Date must be before or equal to To Date",
      path: ["toDate"],
    }
  )

type FormData = z.infer<typeof formSchema>;


export default function StudentManagement() {


  const exportMutation = useMutation({
    mutationFn: ({ fromDate, toDate }: { fromDate: string; toDate: string }) =>
      studentService.exportStudents(fromDate, toDate),

    onSuccess: (res, variables) => {
      const { fromDate, toDate } = variables

      const blob = new Blob([res.data], {
        type:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })

      const url = window.URL.createObjectURL(blob)

      const a = document.createElement("a")
      a.href = url
      a.download = `students_${fromDate}_${toDate}.xlsx`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    },
  })



  const [page, setPage] = useState(1)
  const limit = 15

  const [selectedStudent, setSelectedStudent] = useState<string | null>(null)
  const [editStudent, setEditStudent] = useState<Student | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)

  const qc = useQueryClient()

  const { data, isLoading } = useQuery<StudentListResponse>({
    queryKey: ["students", page, limit],
    queryFn: async () => {
      const res = await studentService.getAll(page, limit)
      return res.data
    },
    placeholderData: keepPreviousData
  })

  const deleteMutation = useMutation({
    mutationFn: (id: string) => studentService.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["students"] })
      setDeleteId(null)
    },
  })


  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fromDate: "",
      toDate: "",
    },
  })


  const onExport = (data: FormData) => {
    exportMutation.mutate({
      fromDate: data.fromDate, // YYYY-MM-DD
      toDate: data.toDate,     // YYYY-MM-DD
    })
  }



  if (isLoading) {
    return (
      <section className="p-6">
        <div className="h-64 bg-white/10 rounded-[8px]" />
      </section>
    )
  }


  const students = data?.data.students ?? []
  const pagination = data?.data.pagination

  const totalPages =
    pagination?.total ??
    Math.ceil((pagination?.total ?? 0) / limit)


  return (
    <section className="p-6 space-y-6!">
      <div className="border border-white/10 rounded-[8px] px-4 pt-4 pb-10 space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-semibold tracking-tight">
            Student Management
          </h1>

          <form
            id="export-form"
            onSubmit={handleSubmit(onExport)}
            className="flex items-end gap-4"
          >
            {/* From Date */}
            <div className="relative flex flex-col gap-1">
              <label className="text-sm text-white/70">
                From date
              </label>
              <input
                type="date"
                {...register("fromDate")}
                className="
                  h-10 px-3 rounded-lg
                  bg-slate-700 border border-white/15
                  focus:outline-none focus:ring-2 focus:ring-violet-500
                "
              />
              {errors.fromDate && (
                <span className="absolute top-full left-0 mt-1! text-xs text-red-400">
                  {errors.fromDate.message}
                </span>
              )}
            </div>

            {/* To Date */}
            <div className="relative flex flex-col gap-1">
              <label className="text-sm text-white/70">
                To date
              </label>
              <input
                type="date"
                {...register("toDate")}
                className="
                  h-10 px-3 rounded-lg
                  bg-slate-700 border border-white/15
                  focus:outline-none focus:ring-2 focus:ring-violet-500
                "
              />
              {errors.toDate && (
                <span className="absolute top-full left-0 mt-1! text-xs text-red-400">
                  {errors.toDate.message}
                </span>
              )}
            </div>

            <button
              type="submit"
              form="export-form"
              disabled={exportMutation.isPending}
              className="
              items-center gap-2
              bg-violet-600 hover:bg-violet-500
              text-white text-sm font-medium
              px-4 py-2.5 rounded-[8px]
              disabled:opacity-50
            "
            >
              {exportMutation.isPending ? "Exporting…" : "Export"}
            </button>
          </form>

        </div>


      </div>


      <StudentTable
        page={page}
        limit={limit}
        students={students}
        onView={(id) => setSelectedStudent(id)}
        onEdit={(s) => setEditStudent(s)}
        onDelete={(id) => setDeleteId(id)}
      />

      {/* --------------------------- PAGINATION --------------------------- */}
      {totalPages > 1 && (
        <div className="flex justify-end items-center gap-3">
          <button
            className="px-3 py-1 border border-white/10 rounded-[8px]
                       disabled:opacity-40"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Prev
          </button>

          <span className="text-sm text-white/60">
            Page {page} of {totalPages}
          </span>

          <button
            className="px-3 py-1 border border-white/10 rounded-[8px]
                       disabled:opacity-40"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}

      {/* --------------------------- DIALOGS --------------------------- */}

      <ViewStudentDialog
        open={!!selectedStudent}
        studentId={selectedStudent}
        onClose={() => setSelectedStudent(null)}
      />


      <EditStudentDialog
        open={!!editStudent}
        student={editStudent}
        onClose={() => setEditStudent(null)}
      />

      <ConfirmDeleteAlert
        open={!!deleteId}
        onCancel={() => setDeleteId(null)}
        onConfirm={() =>
          deleteId && deleteMutation.mutate(deleteId)
        }
        title="Disable the student?"
        description="This action soft deletes the student."
      />
    </section>
  )
}
