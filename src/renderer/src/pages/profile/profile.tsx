"use client";

import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useSearchParams } from "react-router";
import { userService } from "@/services/user.service";

import { GetProfileResponse } from "@/types/user";
import ProfileForm from "@/components/profile/ProfileForm";
import { MapPin, BadgeCheck, Settings, UserPlus, UserMinus, Clock, Loader2, Lock } from "lucide-react";
import { toast } from "sonner";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { CONNECTION_KEYS } from "@/lib/queryKeys";
import { connectionService } from "@/services/connection";

const COVER_FALLBACK = "https://images.unsplash.com/photo-1517134191118-9d595e4c8c2b?w=1200&h=300&fit=crop";

export default function Profile() {
    const [editOpen, setEditOpen] = useState(false);
    const [searchParams] = useSearchParams();
    const viewingId = searchParams.get("i");
    const isSelf = !viewingId;

    const queryClient = useQueryClient();
    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef  = useRef<HTMLInputElement>(null);

    // ── Queries ───────────────────────────────────────────────────────────────

    const selfQuery = useQuery<GetProfileResponse>({
        queryKey: ["profile"],
        queryFn:  async () => (await userService.getProfile()).data,
        enabled:  isSelf,
    });

    const otherQuery = useQuery({
        queryKey: ["user-profile", viewingId],
        queryFn:  async () => (await userService.getUserProfile(viewingId!)).data,
        enabled:  !isSelf,
    });

    const user             = isSelf ? selfQuery.data?.user : otherQuery.data?.user;
    const connectionStatus = otherQuery.data?.connectionStatus?.status ?? "none";
    const connectionId     = otherQuery.data?.connectionStatus?._id    ?? null;
    const isPrivate        = !isSelf && (user?.isPrivate ?? false);
    const isConnected      = connectionStatus === "connected";

    const initials = user?.name
        ?.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) ?? "U";
    const location = [user?.city, user?.state].filter(Boolean).join(", ");

    // ── Image handlers ────────────────────────────────────────────────────────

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

    // ── Connection mutations ──────────────────────────────────────────────────

    const invalidateProfile = () => {
        queryClient.invalidateQueries({ queryKey: ["user-profile", viewingId] });
        queryClient.invalidateQueries({ queryKey: CONNECTION_KEYS.all });
    };

    const sendMutation = useMutation({
        mutationFn: () => connectionService.sendRequest(viewingId!),
        onSuccess:  () => { toast.success("Connection request sent"); invalidateProfile(); },
        onError:    () => toast.error("Failed to send request"),
    });

    const withdrawMutation = useMutation({
        mutationFn: () => connectionService.withdrawRequest(connectionId!),
        onSuccess:  () => { toast.success("Request withdrawn"); invalidateProfile(); },
        onError:    () => toast.error("Failed to withdraw request"),
    });

    const removeMutation = useMutation({
        mutationFn: () => connectionService.removeConnection(viewingId!),
        onSuccess:  () => { toast.success("Connection removed"); invalidateProfile(); },
        onError:    () => toast.error("Failed to remove connection"),
    });

    const isConnectionPending =
        sendMutation.isPending ||
        withdrawMutation.isPending ||
        removeMutation.isPending;

    // ── Connect button ────────────────────────────────────────────────────────

    function ConnectButton() {
        if (connectionStatus === "none") {
            return (
                <button
                    onClick={() => sendMutation.mutate()}
                    disabled={isConnectionPending}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border
                               border-violet-500/50 bg-violet-500/10 hover:bg-violet-500/20
                               text-violet-300 text-sm font-medium transition-colors cursor-pointer
                               disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {sendMutation.isPending
                        ? <Loader2 className="size-3.5 animate-spin" />
                        : <UserPlus className="size-3.5" />
                    }
                    Connect
                </button>
            );
        }

        if (connectionStatus === "pending") {
            return (
                <button
                    onClick={() => withdrawMutation.mutate()}
                    disabled={isConnectionPending}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border
                               border-yellow-500/30 bg-yellow-500/10 hover:bg-red-500/10
                               hover:border-red-500/30 hover:text-red-400
                               text-yellow-400/80 text-sm font-medium transition-all cursor-pointer
                               disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                    {withdrawMutation.isPending
                        ? <Loader2 className="size-3.5 animate-spin" />
                        : (
                            <>
                                <Clock className="size-3.5 group-hover:hidden" />
                                <UserMinus className="size-3.5 hidden group-hover:block" />
                            </>
                        )
                    }
                    <span className="group-hover:hidden">Pending</span>
                    <span className="hidden group-hover:inline">Withdraw</span>
                </button>
            );
        }

        if (connectionStatus === "connected") {
            return (
                <button
                    onClick={() => removeMutation.mutate()}
                    disabled={isConnectionPending}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-[8px] border
                               border-emerald-500/30 bg-emerald-500/10 hover:bg-red-500/10
                               hover:border-red-500/30 hover:text-red-400
                               text-emerald-400 text-sm font-medium transition-all cursor-pointer
                               disabled:opacity-50 disabled:cursor-not-allowed group"
                >
                    {removeMutation.isPending
                        ? <Loader2 className="size-3.5 animate-spin" />
                        : (
                            <>
                                <BadgeCheck className="size-3.5 group-hover:hidden" />
                                <UserMinus  className="size-3.5 hidden group-hover:block" />
                            </>
                        )
                    }
                    <span className="group-hover:hidden">Connected</span>
                    <span className="hidden group-hover:inline">Remove</span>
                </button>
            );
        }

        return null;
    }

    // ── Private profile wall ──────────────────────────────────────────────────

    function PrivateProfileWall() {
        return (
            <div className="flex flex-col items-center justify-center py-16 px-6 text-center">
                <div className="size-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4!">
                    <Lock className="size-7 text-white/30" />
                </div>
                <h3 className="text-white font-semibold text-2xl mb-1!">This account is private</h3>
                <p className="text-white/70 text-lg max-w-xs">
                    Connect with {user?.name?.split(" ")[0] ?? "this user"} to see their full profile, bio, and more.
                </p>
                {/* <div className="mt-5">
                    <ConnectButton />
                </div> */}
            </div>
        );
    }

    // ── Render ────────────────────────────────────────────────────────────────

    const showFullProfile = isSelf || !isPrivate || isConnected;

    return (
        <section className="w-full min-h-screen overflow-auto">

            {/* Cover */}
            <div className="relative h-52 w-full overflow-hidden group">
                <img
                    src={user?.coverImage
                        ? `${import.meta.env.VITE_BACKEND_BASE_URL}${user.coverImage}`
                        : COVER_FALLBACK}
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

                {/* Avatar row */}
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

                        {isSelf && (
                            <>
                                <button
                                    onClick={() => avatarInputRef.current?.click()}
                                    className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center
                                               opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer
                                               border-4 border-[#0a0a1a]"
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

                {/* Name + meta — always visible */}
                <div className="flex flex-col gap-2! mb-6!">
                    <div className="flex items-center gap-2! mt-2!">
                        <h1 className="text-2xl font-bold text-white">{user?.name ?? "—"}</h1>
                        {user?.isVerified && <BadgeCheck className="size-5 text-violet-400 shrink-0" />}
                        {isPrivate && !isConnected && (
                            <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/5
                                             border border-white/10 text-white/40 text-xs">
                                <Lock className="size-3" /> Private
                            </span>
                        )}
                    </div>

                    {user?.headline && (
                        <p className="text-violet-400 text-sm font-medium">{user.headline}</p>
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

                {/* Cards — gated on private */}
                {showFullProfile ? (
                    <div className="flex flex-col gap-5 max-w-full">
                        <Card title="About">
                            {user?.bio
                                ? <p className="text-white/70 text-base leading-relaxed">{user.bio}</p>
                                : <p className="text-white/30 text-sm italic">No bio added yet.</p>
                            }
                            {(user?.bioTags?.length ?? 0) > 0 && (
                                <div className="flex flex-wrap gap-2 mt-4!">
                                    {user!.bioTags.map((tag) => (
                                        <span key={tag}
                                            className="px-3 py-1 rounded-full bg-violet-500/15 border border-violet-500/30
                                                       text-violet-300 text-sm font-medium">
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </Card>

                        {isSelf && (
                            <Card title="Account">
                                <div className="flex flex-col divide-y divide-white/[0.07]">
                                    {[
                                        { label: "Student ID",    value: user?.studentId    ?? "—" },
                                        { label: "Email",         value: user?.email        ?? "—" },
                                        { label: "Phone",         value: user?.phoneNumber  ?? "—" },
                                        {
                                            label: "Date of Birth",
                                            value: user?.dob
                                                ? new Date(user.dob).toLocaleDateString("en-IN", {
                                                    day: "numeric", month: "long", year: "numeric",
                                                  })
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
                ) : (
                    <PrivateProfileWall />
                )}
            </div>

            {/* Edit modal */}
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