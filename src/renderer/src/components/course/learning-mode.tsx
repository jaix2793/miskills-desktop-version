"use client";

import {
    AreaChart, Area, BarChart, Bar,
    XAxis, YAxis, Tooltip, ResponsiveContainer,
    Cell,
} from "recharts";
import {
    ArrowLeft, GraduationCap, Sparkles, Star,
    TrendingUp, Radio, CheckCircle2, ArrowRight,
    Calendar,
} from "lucide-react";
import { useEnrollmentStore } from "@/store/enrollmentStore";
import EnrollmentLayout from "@/components/course/enrollment-layout";
import { useState } from "react";
import { Dialog, DialogContent } from "../ui/dialog";

interface Props {
    onBack: () => void;
    onSelectOnline: () => void;
    onSelectOffline: () => void;
}

const INSTITUTE_IMAGES = [
    "https://images.unsplash.com/photo-1562774053-701939374585?w=800&h=500&fit=crop",
    "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?w=800&h=500&fit=crop",
];

const ChartTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const isRate = payload[0].name === "rate";
    return (
        <div className="bg-[#0d0d1a] border border-white/30 rounded-[8px] px-3 py-2 text-xs shadow-xl">
            <p className="text-white/60 mb-0.5">{label}</p>
            <p className="text-white font-semibold">
                {payload[0].value}{isRate ? "%" : " students"}
            </p>
        </div>
    );
};

export default function LearningMode({ onBack, onSelectOnline, onSelectOffline }: Props) {
    const { selectedCourse, learningMode, setLearningMode } = useEnrollmentStore();
    // inside the component, after other state/vars
    const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

    if (!selectedCourse) {
        return (
            <div className="flex flex-col items-center justify-center h-96 gap-4">
                <p className="text-white/80 text-base">No course selected.</p>
                <button onClick={onBack} className="text-violet-400 text-lg! hover:underline cursor-pointer">
                    Go back
                </button>
            </div>
        );
    }

    const activeTab = learningMode ?? "offline";
    const isOffline = activeTab === "offline";
    const plan = isOffline ? selectedCourse.plans.offline : selectedCourse.plans.online;
    const totalEst = plan.totalPrice;
    const enrollData = (selectedCourse.metrics?.enrollments ?? []).map((e) => ({ month: e.month, count: e.count }));
    const placementData = (selectedCourse.metrics?.placementRate ?? []).map((p) => ({ month: p.month, rate: p.rate }));
    const latestRate = placementData.length ? placementData[placementData.length - 1].rate : null;

    function handleEnroll() {
        if (isOffline) { setLearningMode("offline"); onSelectOffline(); }
        else { setLearningMode("online"); onSelectOnline(); }
    }

    return (
        <EnrollmentLayout currentStep="learning-mode">
            <div className="w-full flex flex-col gap-6">

                {/* ── Header ── */}
                <div className="flex flex-col gap-2">
                    <button
                        onClick={onBack}
                        className="flex items-center gap-1.5 border border-white/30 bg-black/30 text-white
                                   text-lg! font-medium rounded-[8px]! px-3 py-1.5
                                   hover:bg-black/50 transition-colors cursor-pointer w-fit"
                    >
                        <ArrowLeft className="size-4" /> Back
                    </button>

                    <div className="flex flex-wrap items-center gap-3 mt-1">
                        <h1 className="text-4xl! font-bold text-white">Choose How You Learn</h1>
                        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-900/60 border border-red-800/40">
                            <Radio className="size-3 text-red-400" />
                            <span className="text-white text-xs font-medium">100% Live — No Recorded Lectures</span>
                        </div>
                    </div>
                    <p className="text-white/80 text-base">
                        {selectedCourse.name} · {selectedCourse.durationMonths} months · {selectedCourse.dailyHours} hr/day
                    </p>
                </div>

                {/* ── Tab Toggle ── */}
                <div className="flex items-center gap-1 border border-white/30 bg-[#111127]/80 rounded-full p-1 w-fit">
                    {(["offline", "online"] as const).map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setLearningMode(tab)}
                            className={`px-10 py-2.5 rounded-full text-lg! uppercase font-semibold capitalize transition-all cursor-pointer ${activeTab === tab
                                ? "bg-violet-600 text-white shadow-lg! shadow-violet-900/40"
                                : "text-white hover:bg-[#111127]"
                                }`}
                        >
                            {tab} MODE
                        </button>
                    ))}
                </div>

                {/* ── Content ── */}
                <div className="flex flex-col xl:flex-row gap-5">

                    {/* Left card */}
                    <div className="flex-1 min-w-0 rounded-2xl border border-white/30 bg-[#111127] p-6 flex flex-col gap-7">

                        {/* Recommended / Online badge */}
                        <div className="flex items-center gap-1.5 rounded-full px-3 py-1 w-fit
                                        bg-yellow-500/10 border border-yellow-500/20">
                            <Star className="size-3 fill-yellow-400 text-yellow-400" />
                            <span className="text-yellow-400 text-sm! font-bold tracking-wide">
                                {isOffline ? "RECOMMENDED" : "ONLINE"}
                            </span>
                        </div>

                        {/* Mode title */}
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4">
                                <div className="size-12 rounded-[8px] bg-violet-500/20 border border-violet-500/50 flex items-center justify-center shrink-0">
                                    {isOffline
                                        ? <GraduationCap className="size-6 text-violet-400" />
                                        : <Sparkles className="size-6 text-violet-400" />}
                                </div>
                                <div>
                                    <h2 className="text-white font-semibold! text-3xl">
                                        {isOffline ? "Learn Offline" : "Learn Online"}
                                    </h2>
                                    <p className="text-white/80 text-lg">
                                        {isOffline ? "Attend classes in-person" : "Live classes from anywhere"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <StatCard value={selectedCourse.enrolledCount.toLocaleString()} label="Students Enrolled" />
                                {latestRate !== null && <StatCard value={`${latestRate}%`} label="Placement Rate" />}
                                <StatCard
                                    value={
                                        <span className="flex items-center justify-center gap-1">
                                            {selectedCourse.rating.value}
                                            <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                                        </span>
                                    }
                                    label="Avg. Rating"
                                />
                            </div>
                        </div>

                        {/* Features + stat cards */}
                        <div className="flex flex-col md:flex-row gap-6">
                            <ul className="flex-1 flex flex-col gap-3 pl-2!">
                                {plan.features.map((f, i) => (
                                    <li key={i} className="flex items-center gap-3 text-lg! text-white">
                                        <span className="p-2 rounded-full flex justify-center items-center bg-violet-500/20 border border-violet-500/50 shrink-0">
                                            <span className="size-2 rounded-full bg-violet-500 shrink-0" />
                                        </span>
                                        {f}
                                    </li>
                                ))}
                            </ul>


                        </div>

                        {/* ── Charts Row ── */}
                        {(enrollData.length > 0 || placementData.length > 0) && (
                            <div className="flex flex-col md:flex-row gap-4">

                                {/* Enrollment Bar Chart */}
                                {enrollData.length > 0 && (
                                    <div className="flex-1 min-w-0 bg-white/[0.03] border border-white/30 rounded-[8px]! p-4">
                                        <div className="flex items-center justify-between mb-4!">
                                            <div className="flex items-center gap-2">
                                                <Calendar className="size-3.5 text-white/80" />
                                                <p className="text-white/80 text-sm! font-semibold uppercase tracking-wider">Monthly Enrollments</p>

                                            </div>
                                        </div>
                                        <ResponsiveContainer width="100%" height={130}>
                                            <BarChart data={enrollData} barSize={22}>
                                                <XAxis dataKey="month" tick={{ fill: "#ffffff80", fontSize: 14 }} axisLine={false} tickLine={false} />
                                                <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
                                                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                                                    {enrollData.map((_, i) => (
                                                        <Cell key={i} fill={i === enrollData.length - 1 ? "#7c3aed" : "#3b3b5c"} />
                                                    ))}
                                                </Bar>
                                            </BarChart>
                                        </ResponsiveContainer>
                                        <div className="flex justify-around mt-1">
                                            {enrollData.map((d) => (
                                                <p key={d.month} className="text-white/60 text-sm text-center">{d.count}</p>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Placement Rate Area Chart */}
                                {placementData.length > 0 && (
                                    <div className="flex-1 min-w-0 bg-white/[0.03] border border-white/30 rounded-[8px]! p-4">
                                        <div className="flex items-center justify-between mb-4!">
                                            <div className="flex items-center gap-2">
                                                <TrendingUp className="size-3.5 text-white/80" />
                                                <p className="text-white/80 text-sm! font-semibold uppercase tracking-wider">Placement Rate</p>
                                            </div>
                                            {latestRate !== null && (
                                                <span className="text-violet-400 text-sm font-bold bg-violet-500/10 border border-violet-500/30 px-2 py-0.5 rounded-full">
                                                    ↑ {latestRate}%
                                                </span>
                                            )}
                                        </div>
                                        <ResponsiveContainer width="100%" height={130}>
                                            <AreaChart
                                                data={placementData}
                                                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                                            >
                                                <defs>
                                                    <linearGradient id="pgGrad" x1="0" y1="0" x2="0" y2="1">
                                                        <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.35} />
                                                        <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                                                    </linearGradient>
                                                </defs>
                                                <XAxis
                                                    dataKey="month"
                                                    tick={{ fill: "#ffffff80", fontSize: 14 }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                />
                                                <YAxis
                                                    domain={[
                                                        (dataMin: number) => Math.max(0, Math.floor(dataMin * 0.9)),
                                                        100,
                                                    ]}
                                                    tick={{ fill: "#ffffff60", fontSize: 11 }}
                                                    axisLine={false}
                                                    tickLine={false}
                                                    width={42}
                                                    tickFormatter={(v) => `${v}%`}
                                                    tickCount={4}
                                                />
                                                <Tooltip content={<ChartTooltip />} />
                                                <Area
                                                    type="monotone"
                                                    dataKey="rate"
                                                    stroke="#7c3aed"
                                                    strokeWidth={2.5}
                                                    fill="url(#pgGrad)"
                                                    dot={{ r: 3, fill: "#7c3aed", strokeWidth: 0 }}
                                                    activeDot={{ r: 5, fill: "#7c3aed", strokeWidth: 2, stroke: "#c4b5fd" }}
                                                />
                                            </AreaChart>
                                        </ResponsiveContainer>
                                    </div>
                                )}

                            </div>
                        )}

                        {/* ── Institute images — offline only ── */}
                        {isOffline && (
                            <div>
                                <p className="text-white text-lg! font-medium mb-3!">
                                    Attend classes in our institutes
                                </p>
                                <div className="flex gap-3 overflow-x-auto pb-1">
                                    {INSTITUTE_IMAGES.map((src, i) => (
                                        <button
                                            key={i}
                                            onClick={() => setLightboxSrc(src)}
                                            className="shrink-0 cursor-pointer group relative rounded-[8px] overflow-hidden"
                                        >
                                            <img
                                                src={src}
                                                alt={`Institute ${i + 1}`}
                                                className="h-40 w-64 object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-200"
                                            />
                                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                                                <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 px-2 py-1 rounded-full">
                                                    View
                                                </span>
                                            </div>
                                        </button>
                                    ))}
                                </div>

                                {/* Lightbox */}
                                <Dialog open={!!lightboxSrc} onOpenChange={() => setLightboxSrc(null)}>
                                    <DialogContent className="max-w-3xl p-0 bg-transparent border-none shadow-none">
                                        <img
                                            src={lightboxSrc ?? ""}
                                            alt="Institute"
                                            className="w-full h-auto rounded-[8px] object-contain"
                                        />
                                    </DialogContent>
                                </Dialog>
                            </div>
                        )}
                    </div>

                    {/* ── Right Sidebar ── */}
                    <div className="xl:w-[380px] shrink-0">
                        <div className="sticky top-0 rounded-2xl border border-white/30 bg-[#111127] p-6 flex flex-col gap-5">
                            <div>
                                <p className="text-white text-lg! uppercase tracking-wider mb-1!">
                                    {isOffline ? "Offline" : "Online"} Monthly Payment
                                </p>
                                <div className="flex items-end gap-1">
                                    <span className="text-5xl! font-semibold! font-black text-white">₹{plan.monthlyPrice.toLocaleString()}</span>
                                    <span className="text-white text-xl mb-1!">/Month</span>
                                </div>
                                <p className="text-white text-lg! mt-1!">
                                    {selectedCourse.durationMonths} months · ~₹{totalEst.toLocaleString()} total + GST
                                </p>
                            </div>

                            <div className="border-t border-white/30 pt-4">
                                <p className="text-white/80 text-base! uppercase tracking-wider mb-3!">
                                    {isOffline ? "Why Offline?" : "What You Get"}
                                </p>
                                <ul className="flex flex-col gap-2.5">
                                    {plan.features.map((f, i) => (
                                        <li key={i} className="flex items-center gap-3 text-base text-white">
                                            <span className="p-1.5 rounded-full flex justify-center items-center bg-violet-500/20 border border-violet-500/50 shrink-0">
                                                <span className="size-1.5 rounded-full bg-violet-500 shrink-0" />
                                            </span>
                                            {f}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <button
                                onClick={handleEnroll}
                                className="w-full py-3 rounded-[8px]! bg-violet-600 hover:bg-violet-500
                                           text-white font-semibold text-base transition-colors
                                           flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {isOffline ? "Enroll Offline" : "Enroll Online"}
                                <ArrowRight className="size-4" />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </EnrollmentLayout>
    );
}

const StatCard = ({ value, label }: { value: React.ReactNode; label: string }) => (
    <div className="flex-1 md:flex-none bg-[#0d0d20] border border-white/30 rounded-[8px]! p-4 text-center">
        <p className="text-white font-black text-2xl flex items-center justify-center gap-1">{value}</p>
        <p className="text-white/80 text-xs mt-1 leading-tight">{label}</p>
    </div>
);