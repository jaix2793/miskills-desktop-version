import { UpdateProfilePayload } from "@/types/user";
import api from "../lib/axios"

export type onboardPayload = {
  college: string;
  phoneNumber: string;
  avatar?: string;
  name: string;
  email: string,
  dob: string;
  city: string;
  state: string,
  otp?: string
}

export const userService = {
  getProfile: () => {
    return api.get("/api/user/profile");
  },

  getUserProfile: (userId: string) =>
    api.get(`/api/user/profile/${userId}`),

  setCollege: (payload: onboardPayload) => {
    return api.post("/api/user/set-college", payload);
  },

  updateProfile: (payload: UpdateProfilePayload) =>
    api.patch("/api/user/profile", payload),

  searchUsers: (query: string) => {
    return api.get(`api/user/search?q=${query}`)
  },

  uploadAvatar: (file: File) => {
    const form = new FormData()
    form.append("avatar", file)
    return api.post("/api/uploads/profile?uploadType=profile", form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  },

  uploadCoverImage: (file: File) => {
    const form = new FormData()
    form.append("coverImage", file)
    return api.post("/api/uploads/coverImage?uploadType=profile", form, {
      headers: { "Content-Type": "multipart/form-data" },
    })
  },

  
}
