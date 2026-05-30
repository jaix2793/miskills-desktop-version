import api from "../lib/axios"

export const notesService = {
  /** Get all notes (Instructor / Admin) */
  getNotes: (
    liveClassId: string,
    page = 1,
    limit = 10
  ) => {
    return api.get("/api/notes", {
      params: { liveClassId, page, limit },
    })
  },

  /** Create note */
  createNote: (payload: FormData) => {
    return api.post("/api/notes", payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
  },

  /** Update note */
  updateNote: (noteId: string, payload: FormData) => {
    return api.patch(`/api/notes/${noteId}`, payload, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
  },
  
}
