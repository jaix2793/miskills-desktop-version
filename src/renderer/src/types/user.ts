// types/user.ts

export interface UserProfile {
    _id: string;
    name: string;
    email: string;
    phoneNumber: string;
    role: string;
    avatar: string | null;
    coverImage: string | null;
    bio: string;
    bioTags: string[];
    headline: string;
    dob: string;
    state: string;
    city: string;
    college: string;
    studentId: string;
    address: string;
    isPrivate: boolean;
    isVerified: boolean;
}

export interface GetProfileResponse {
    success: boolean;
    user: UserProfile;
}

export interface UpdateProfilePayload {
    name?: string;
    phone?: string;
    bio?: string;
    bioTags?: string[];
    headline?: string;
    address?: string;
    college?: string;
    city?: string;
    state?: string;
    isPrivate?: boolean;
}