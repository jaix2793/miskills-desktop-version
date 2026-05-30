"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
    Users, UserCheck, UserPlus, Clock,
    Check, X, UserMinus, RotateCcw,
    Search, Loader2, AlertCircle,
} from "lucide-react";

import type {
    MyConnection,
    PendingRequestsResponse,
    SentRequestsResponse,
    MyConnectionsResponse,
} from "@/types/connection";
import { CONNECTION_KEYS } from "@/lib/queryKeys";
import { connectionService } from "@/services/connection";
import { Link } from "react-router";

import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";

// ── Types ─────────────────────────────────────────────────────────────────────

type Tab = "connections" | "received" | "sent";

// ── Helpers ───────────────────────────────────────────────────────────────────


function EmptyState({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
    return (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
            <div className="size-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-white/20">
                {icon}
            </div>
            <div>
                <p className="text-white font-semibold text-lg">{title}</p>
                <p className="text-white/60 text-base mt-1!">{subtitle}</p>
            </div>
        </div>
    );
}

function ErrorState() {
    return (
        <div className="flex items-center justify-center py-16 gap-3 text-red-400">
            <AlertCircle className="size-5" />
            <span className="text-sm">Failed to load. Please try again.</span>
        </div>
    );
}

function LoadingRows() {
    return (
        <div className="flex flex-col divide-y divide-white/[0.07]">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
                    <div className="size-11 rounded-full bg-white/10 shrink-0" />
                    <div className="flex-1 flex flex-col gap-2">
                        <div className="h-3.5 w-40 bg-white/10 rounded-full" />
                        <div className="h-3 w-64 bg-white/5 rounded-full" />
                    </div>
                    <div className="h-8 w-20 bg-white/10 rounded-[8px]" />
                </div>
            ))}
        </div>
    );
}

// ── Tab: My Connections ───────────────────────────────────────────────────────

function MyConnectionsTab({ search }: { search: string }) {
    const qc = useQueryClient();

    const { data, isLoading, isError } = useQuery<MyConnectionsResponse>({
        queryKey: CONNECTION_KEYS.my,
        queryFn: async () => {
            const res = await connectionService.getMyConnections({ limit: 100 });
            return res.data;
        },
    });

    const removeMutation = useMutation({
        mutationFn: (userId: string) => connectionService.removeConnection(userId),
        onSuccess: () => {
            toast.success("Connection removed");
            qc.invalidateQueries({ queryKey: CONNECTION_KEYS.all });
        },
        onError: () => toast.error("Failed to remove connection"),
    });

    if (isLoading) return <LoadingRows />;
    if (isError) return <ErrorState />;

    const filtered = (data?.data ?? []).filter((c) =>
        c.user.name.toLowerCase().includes(search.toLowerCase()) ||
        c.user.email.toLowerCase().includes(search.toLowerCase())
    );

    if (filtered.length === 0) {
        return (
            <EmptyState
                icon={<Users className="size-7" />}
                title={search ? "No results found" : "No connections yet"}
                subtitle={search ? "Try a different name" : "People you connect with will appear here"}
            />
        );
    }

    return (
        <div className="flex flex-col divide-y divide-white/[0.07]">
            {filtered.map((conn) => (
                <div key={conn._id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                    <Avatar className="h-8 w-8 rounded-lg">
                        <AvatarImage src={conn?.user?.avatar ? `${import.meta.env.VITE_BACKEND_BASE_URL}${conn.user.avatar}` : undefined} alt={conn?.user?.name} className="rounded-full" />
                        <AvatarFallback className="rounded-full text-xl">{conn?.user?.name?.slice(0, 1).toUpperCase()}</AvatarFallback>
                    </Avatar>
                    <Link to={`/student/profile?i=${conn.user._id}`} className="flex-1 min-w-0 flex items-center gap-2">
                        <div className="flex-1 min-w-0">
                            <p className="text-white font-semibold text-base truncate">{conn.user.name}</p>
                            {conn?.user?.headline && (
                                <p className="text-white/40 text-sm truncate">{conn.user.headline}</p>
                            )}
                        </div>
                    </Link>
                    <div className="flex items-center gap-2 shrink-0">
                        {/* <span className="hidden sm:flex items-center gap-1.5 text-emerald-400 text-xs font-medium">
                            <span className="size-1.5 rounded-full bg-emerald-400" />
                            Connected
                        </span> */}
                        <button
                            onClick={() => removeMutation.mutate(conn.user._id)}
                            disabled={removeMutation.isPending}
                            title="Remove connection"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-white/20
                                       bg-white/5 hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400
                                       text-white/50 text-sm transition-all cursor-pointer
                                       disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            {removeMutation.isPending
                                ? <Loader2 className="size-3.5 animate-spin" />
                                : <UserMinus className="size-3.5" />
                            }
                            <span className="hidden sm:inline">Remove</span>
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

// ── Tab: Received Requests ────────────────────────────────────────────────────

function ReceivedTab({ search }: { search: string }) {
    const qc = useQueryClient();
    const [actingOn, setActingOn] = useState<string | null>(null);

    const { data, isLoading, isError } = useQuery<PendingRequestsResponse>({
        queryKey: CONNECTION_KEYS.pending,
        queryFn: async () => {
            const res = await connectionService.getPendingRequests({ limit: 100 });
            return res.data;
        },
    });

    const respondMutation = useMutation({
        mutationFn: ({ id, action }: { id: string; action: "accepted" | "rejected" }) =>
            connectionService.respondRequest(id, action),
        onMutate: ({ id }) => setActingOn(id),
        onSuccess: (_, { action }) => {
            toast.success(action === "accepted" ? "Connection accepted!" : "Request declined");
            qc.invalidateQueries({ queryKey: CONNECTION_KEYS.all });
        },
        onError: () => toast.error("Action failed. Please try again."),
        onSettled: () => setActingOn(null),
    });

    if (isLoading) return <LoadingRows />;
    if (isError) return <ErrorState />;

    const filtered = (data?.data ?? []).filter((c) =>
        c.requester.name.toLowerCase().includes(search.toLowerCase()) ||
        c.requester.email.toLowerCase().includes(search.toLowerCase())
    );

    if (filtered.length === 0) {
        return (
            <EmptyState
                icon={<UserPlus className="size-7" />}
                title={search ? "No results found" : "No pending requests"}
                subtitle={search ? "Try a different name" : "Connection requests from others will appear here"}
            />
        );
    }

    return (
        <div className="flex flex-col divide-y divide-white/[0.07]">
            {filtered.map((conn) => {
                const isActing = actingOn === conn._id;
                return (
                    <div key={conn._id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">

                        <Avatar className="h-8 w-8 rounded-lg">
                            <AvatarImage src={conn?.requester?.avatar ? `${import.meta.env.VITE_BACKEND_BASE_URL}${conn.requester.avatar}` : undefined} alt={conn?.requester?.name} className="rounded-full" />
                            <AvatarFallback className="rounded-full text-xl">{conn?.requester?.name?.slice(0, 1).toUpperCase()}</AvatarFallback>
                        </Avatar>

                        <Link to={`/student/profile?i=${conn.requester._id}`} className="flex-1 min-w-0 flex items-center gap-2">
                            <div className="flex-1 min-w-0">
                                <p className="text-white font-semibold text-base truncate">{conn.requester.name}</p>
                                {conn.requester.headline && (
                                    <p className="text-white/40 text-sm truncate">{conn.requester.headline}</p>
                                )}
                            </div>
                        </Link>
                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                onClick={() => respondMutation.mutate({ id: conn._id, action: "accepted" })}
                                disabled={isActing}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px]
                                           bg-violet-600 hover:bg-violet-500 text-white text-sm font-medium
                                           transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isActing
                                    ? <Loader2 className="size-3.5 animate-spin" />
                                    : <Check className="size-3.5" />
                                }
                                <span className="hidden sm:inline">Accept</span>
                            </button>
                            <button
                                onClick={() => respondMutation.mutate({ id: conn._id, action: "rejected" })}
                                disabled={isActing}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px]
                                           border border-white/20 bg-white/5 hover:bg-white/10
                                           text-white/60 hover:text-white text-sm
                                           transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isActing
                                    ? <Loader2 className="size-3.5 animate-spin" />
                                    : <X className="size-3.5" />
                                }
                                <span className="hidden sm:inline">Decline</span>
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// ── Tab: Sent Requests ────────────────────────────────────────────────────────

function SentTab({ search }: { search: string }) {
    const qc = useQueryClient();
    const [withdrawingId, setWithdrawingId] = useState<string | null>(null);

    const { data, isLoading, isError } = useQuery<SentRequestsResponse>({
        queryKey: CONNECTION_KEYS.sent,
        queryFn: async () => {
            const res = await connectionService.getSentRequests({ limit: 100 });
            return res.data;
        },
    });

    const withdrawMutation = useMutation({
        mutationFn: (connectionId: string) => connectionService.withdrawRequest(connectionId),
        onMutate: (id) => setWithdrawingId(id),
        onSuccess: () => {
            toast.success("Request withdrawn");
            qc.invalidateQueries({ queryKey: CONNECTION_KEYS.all });
        },
        onError: () => toast.error("Failed to withdraw request"),
        onSettled: () => setWithdrawingId(null),
    });

    if (isLoading) return <LoadingRows />;
    if (isError) return <ErrorState />;

    const filtered = (data?.data ?? []).filter((c) =>
        c.recipient.name.toLowerCase().includes(search.toLowerCase()) ||
        c.recipient.email.toLowerCase().includes(search.toLowerCase())
    );

    if (filtered.length === 0) {
        return (
            <EmptyState
                icon={<Clock className="size-7" />}
                title={search ? "No results found" : "No sent requests"}
                subtitle={search ? "Try a different name" : "Requests you send will appear here"}
            />
        );
    }

    return (
        <div className="flex flex-col divide-y divide-white/[0.07]">
            {filtered.map((conn) => {
                const isWithdrawing = withdrawingId === conn._id;
                return (
                    <div key={conn._id} className="flex items-center gap-4 px-5 py-4 hover:bg-white/[0.02] transition-colors">
                        <Avatar className="h-8 w-8 rounded-lg">
                            <AvatarImage src={conn?.recipient?.avatar ? `${import.meta.env.VITE_BACKEND_BASE_URL}${conn.recipient.avatar}` : undefined} alt={conn?.recipient?.name} className="rounded-full" />
                            <AvatarFallback className="rounded-full text-xl">{conn?.recipient?.name?.slice(0, 1).toUpperCase()}</AvatarFallback>
                        </Avatar>
                        <Link to={`/student/profile?i=${conn.recipient._id}`} className="flex-1 min-w-0 flex items-center gap-2">
                            <div className="flex-1 min-w-0">
                                <p className="text-white font-semibold text-base truncate">{conn.recipient.name}</p>
                                {conn.recipient.headline && (
                                    <p className="text-white/40 text-sm truncate">{conn.recipient.headline}</p>
                                )}
                            </div>
                        </Link>
                        <div className="flex items-center gap-3 shrink-0">
                            <span className="hidden sm:flex items-center gap-1.5 text-yellow-400/80 text-xs font-medium">
                                <Clock className="size-3.5" />
                                Pending
                            </span>
                            <button
                                onClick={() => withdrawMutation.mutate(conn._id)}
                                disabled={isWithdrawing}
                                className="flex items-center gap-1.5 px-3 py-1.5 rounded-[8px]
                                           border border-white/20 bg-white/5
                                           hover:bg-red-500/10 hover:border-red-500/30 hover:text-red-400
                                           text-white/50 text-sm transition-all cursor-pointer
                                           disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                                {isWithdrawing
                                    ? <Loader2 className="size-3.5 animate-spin" />
                                    : <RotateCcw className="size-3.5" />
                                }
                                <span className="hidden sm:inline">Withdraw</span>
                            </button>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function Connections() {
    const [activeTab, setActiveTab] = useState<Tab>("connections");
    const [search, setSearch] = useState("");

    // Prefetch counts for tab badges
    const { data: myData } = useQuery<MyConnectionsResponse>({
        queryKey: CONNECTION_KEYS.my,
        queryFn: async () => (await connectionService.getMyConnections({ limit: 100 })).data,
    });
    const { data: pendingData } = useQuery<PendingRequestsResponse>({
        queryKey: CONNECTION_KEYS.pending,
        queryFn: async () => (await connectionService.getPendingRequests({ limit: 100 })).data,
    });
    const { data: sentData } = useQuery<SentRequestsResponse>({
        queryKey: CONNECTION_KEYS.sent,
        queryFn: async () => (await connectionService.getSentRequests({ limit: 100 })).data,
    });

    const tabs: { key: Tab; label: string; icon: React.ReactNode; count?: number }[] = [
        {
            key: "connections",
            label: "My Connections",
            icon: <UserCheck className="size-4" />,
            count: myData?.meta.total,
        },
        {
            key: "received",
            label: "Requests Received",
            icon: <UserPlus className="size-4" />,
            count: pendingData?.meta.total,
        },
        {
            key: "sent",
            label: "Requests Sent",
            icon: <Clock className="size-4" />,
            count: sentData?.meta.total,
        },
    ];

    return (
        <section className="w-full min-h-screen overflow-auto p-10">

            {/* Header */}
            <div className="mb-8!">
                <h1 className="text-5xl font-bold text-white leading-tight">Network</h1>
                <p className="text-white/60 mt-1! text-base">
                    Manage your connections and requests
                </p>
            </div>

            {/* Card */}
            <div className="rounded-2xl border border-white/10 bg-[#111127] overflow-hidden">

                {/* Tab bar + search */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3
                                px-5 pt-4 pb-0 border-b border-white/10">

                    {/* Tabs */}
                    <div className="flex items-center gap-0">
                        {tabs.map((tab) => (
                            <button
                                key={tab.key}
                                onClick={() => { setActiveTab(tab.key); setSearch(""); }}
                                className={`flex items-center gap-2 px-4 py-3 text-base font-medium
                                            border-b-2 transition-all cursor-pointer whitespace-nowrap
                                            ${activeTab === tab.key
                                        ? "border-violet-500 text-white"
                                        : "border-transparent text-white/60 hover:text-white"
                                    }`}
                            >
                                {tab.icon}
                                {tab.label}
                                {tab.count !== undefined && tab.count > 0 && (
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full
                                        ${activeTab === tab.key
                                            ? "bg-violet-500/30 text-violet-300"
                                            : "bg-white/10 text-white/40"
                                        }`}
                                    >
                                        {tab.count}
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Search */}
                    <div className="relative pb-3 sm:pb-0 sm:mb-3!">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-4.5 text-white/30" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name…"
                            className="h-9 pl-8 pr-3 rounded-[8px] bg-white/5 border border-white/30
                                       text-white text-base outline-none focus:border-violet-500/60
                                       transition placeholder:text-white/25 w-52"
                        />
                    </div>
                </div>

                {/* Tab content */}
                {activeTab === "connections" && <MyConnectionsTab search={search} />}
                {activeTab === "received" && <ReceivedTab search={search} />}
                {activeTab === "sent" && <SentTab search={search} />}
            </div>

        </section>
    );
}