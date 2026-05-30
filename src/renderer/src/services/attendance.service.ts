import api from "@/lib/axios"

export const attendanceService = {
  getBySubcategory: (subcategoryId: string) =>
    api.get(`/api/attendance/subscription?subcategoryId=${subcategoryId}`),

  scheduleJob: (payload : {scheduleId: string, occurrenceId: string, groupId: string, endDateTime: string}) => {
    return api.post("/api/attendance/schedule-job", payload)
  }
}
