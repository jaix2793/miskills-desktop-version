"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { userService } from "@/services/user.service";
import { GetProfileResponse } from "@/types/user";
import ProfileForm from "@/components/profile/ProfileForm";
import { MapPin, BadgeCheck, Settings, UserPlus } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const COVER_FALLBACK = "https://images.unsplash.com/photo-1517134191118-9d595e4c8c2b?w=1200&h=300&fit=crop";

export default function Profile() {
    const [editOpen, setEditOpen] = useState(false);
    const [searchParams] = useSearchParams();
    const viewingId = searchParams.get("i"); // null = self, string = other user
    const isSelf = !viewingId;

    const queryClient = useQueryClient();
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);

    // Self profile
    const selfQuery = useQuery<GetProfileResponse>({
        queryKey: ["profile"],
        queryFn: async () => (await userService.getProfile()).data,
        enabled: isSelf,
    });

    // Other user profile
    const otherQuery = useQuery({
        queryKey: ["user-profile", viewingId],
        queryFn: async () => (await userService.getUserProfile(viewingId!)).data,
        enabled: !isSelf,
    });

    const user = isSelf ? selfQuery.data?.user : otherQuery.data?.user;
    const connectionStatus = otherQuery.data?.connectionStatus?.status ?? "none"; // "none" | "connected" | "pending"

    const initials = user?.name
        ?.split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2) ?? "U";

    const location = [user?.city, user?.state].filter(Boolean).join(", ");

    const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await userService.uploadAvatar(file);
        queryClient.invalidateQueries({ queryKey: ["profile"] });
    };

    const handleCoverChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        await userService.uploadCoverImage(file);
        queryClient.invalidateQueries({ queryKey: ["profile"] });
    };

    const ConnectButton = () => {
        const map = {
            none:      { label: "Connect",   icon: <UserPlus className="size-3.5" />, cls: "border-violet-500/50 bg-violet-500/10 hover:bg-violet-500/20 text-violet-300" },
            pending:   { label: "Pending",   icon: null,                               cls: "border-white/20 bg-white/5 text-white/40 cursor-not-allowed" },
            connected: { label: "Connected", icon: <BadgeCheck className="size-3.5" />, cls: "border-emerald-500/40 bg-emerald-500/10 text-emerald-400 cursor-default" },
        };
        const cfg = map[connectionStatus as keyof typeof map] ?? map.none;
        return (
            <button
                disabled={connectionStatus === "pending" || connectionStatus === "connected"}
                className={`flex items-center gap-1.5 px-4 py-2 rounded-[8px] border text-sm font-medium transition-colors cursor-pointer ${cfg.cls}`}
            >
                {cfg.icon}
                {cfg.label}
            </button>
        );
    };

    return (
        <section className="w-full min-h-screen overflow-auto">
            {/* ── Cover ── */}
            <div className="relative h-52 w-full overflow-hidden group">
                <img
                    src={user?.coverImage ? `${import.meta.env.VITE_BACKEND_BASE_URL}${user.coverImage}` : COVER_FALLBACK}
                    alt="Cover"
                    className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a1a] via-[#0a0a1a]/40 to-transparent" />

                {isSelf && (
                    <>
                        <button
                            onClick={() => coverInputRef.current?.click()}
                            className="absolute bottom-3 right-4 flex items-center gap-1.5 px-3 py-1.5
                                       rounded-[8px] border border-white/30 bg-black/50 hover:bg-black/70
                                       text-white text-xs font-medium transition-colors cursor-pointer
                                       opacity-0 group-hover:opacity-100"
                        >
                            <Settings className="size-3" /> Change Cover
                        </button>
                        <input ref={coverInputRef} type="file" accept="image/*" className="hidden" onChange={handleCoverChange} />
                    </>
                )}
            </div>

            <div className="px-16! pb-10">
                {/* ── Avatar row ── */}
                <div className="flex items-end justify-between -mt-12! mb-4!">
                    <div className={`relative shrink-0 ${isSelf ? "group" : ""}`}>
                        {user?.avatar ? (
                            <img
                                src={`${import.meta.env.VITE_BACKEND_BASE_URL}${user.avatar}`}
                                alt={user.name}
                                className="size-28! rounded-full border-4 border-[#0a0a1a] object-cover"
                            />
                        ) : (
                            <div className="size-28! rounded-full border-4 border-[#0a0a1a] bg-violet-600/30
                                            flex items-center justify-center text-white text-2xl font-bold">
                                {initials}
                            </div>
                        )}
                        <span className="absolute bottom-1.5 right-1.5 size-3.5 rounded-full bg-emerald-400 border-2 border-[#0a0a1a]" />

                        {isSelf && (
                            <>
                                <button
                                    onClick={() => avatarInputRef.current?.click()}
                                    className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center
                                               opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer border-4 border-[#0a0a1a]"
                                >
                                    <Settings className="size-5 text-white" />
                                </button>
                                <input ref={avatarInputRef} type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                            </>
                        )}
                    </div>

                    <div className="mb-1">
                        {isSelf ? (
                            <button
                                onClick={() => setEditOpen(true)}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border border-white/30
                                           bg-black/30 hover:bg-black/50 text-white text-sm font-medium
                                           transition-colors cursor-pointer"
                            >
                                <Settings className="size-3.5" /> Edit Profile
                            </button>
                        ) : (
                            <ConnectButton />
                        )}
                    </div>
                </div>

                {/* ── Name + meta ── */}
                <div className="flex flex-col gap-2! mb-6!">
                    <div className="flex items-center gap-2! mt-2!">
                        <h1 className="text-2xl font-bold text-white">{user?.name ?? "—"}</h1>
                        {user?.isVerified && <BadgeCheck className="size-5 text-violet-400 shrink-0" />}
                    </div>

                    {user?.headline && (
                        <p className="text-violet-400 text-base font-medium">{user.headline}</p>
                    )}

                    <div className="flex items-center gap-1.5 text-white/50 text-sm mt-1!">
                        {location && (
                            <>
                                <MapPin className="size-3.5 shrink-0" />
                                <span>{location}</span>
                                {user?.college && <span className="mx-1 text-white/20">·</span>}
                            </>
                        )}
                        {user?.college && <span>{user.college}</span>}
                    </div>
                </div>

                {/* ── Overview cards ── */}
                <div className="flex flex-col gap-5 max-w-full">
                    <Card title="About">
                        {user?.bio
                            ? <p className="text-white/70 text-base leading-relaxed">{user.bio}</p>
                            : <p className="text-white/30 text-sm italic">No bio added yet.</p>
                        }
                        {(user?.bioTags?.length ?? 0) > 0 && (
                            <div className="flex flex-wrap gap-2 mt-4!">
                                {user!.bioTags.map((tag) => (
                                    <span key={tag} className="px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30 text-violet-300 text-sm font-medium">
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </Card>

                    {/* Account card — only for self */}
                    {isSelf && (
                        <Card title="Account">
                            <div className="flex flex-col divide-y divide-white/[0.07]">
                                {[
                                    { label: "Student ID", value: user?.studentId ?? "—" },
                                    { label: "Email",      value: user?.email ?? "—" },
                                    { label: "Phone",      value: user?.phoneNumber ?? "—" },
                                    {
                                        label: "Date of Birth",
                                        value: user?.dob
                                            ? new Date(user.dob).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                                            : "—",
                                    },
                                ].map(({ label, value }) => (
                                    <div key={label} className="flex justify-between items-center py-3 gap-4">
                                        <span className="text-white/50 text-sm shrink-0">{label}</span>
                                        <span className="text-white text-sm font-medium text-right">{value}</span>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    )}
                </div>
            </div>

            {/* ── Edit Profile Modal ── */}
            {isSelf && (
                <Dialog open={editOpen} onOpenChange={setEditOpen}>
                    <DialogContent className="w-[700px] max-w-6xl! max-h-[90vh] overflow-y-auto
                                              bg-[#111127] border border-white/30 text-white">
                        <DialogHeader>
                            <DialogTitle className="text-white text-xl font-bold">Edit Profile</DialogTitle>
                        </DialogHeader>
                        <ProfileForm onSuccess={() => setEditOpen(false)} />
                    </DialogContent>
                </Dialog>
            )}
        </section>
    );
}

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="rounded-2xl border border-white/10 bg-[#111127] overflow-hidden">
        <div className="px-5 py-4 border-b border-white/[0.07]">
            <p className="text-white font-semibold text-base">{title}</p>
        </div>
        <div className="px-5 py-4">{children}</div>
    </div>
);