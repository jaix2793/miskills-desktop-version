export type Instructor = {
  _id: string
  name: string
  email: string
}

export type Note = {
  _id: string
  liveClassId: string
  instructorId: Instructor
  dayNumber: number
  title: string
  pdfUrl?: string
  pdfName?: string
  pdfSize?: number
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export type NotesListResponse = {
  message: string
  currentPage: number
  totalPages: number
  totalItems: number
  pageSize: number
  data: Note[]
}
