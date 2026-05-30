"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { categoryService } from "@/services/category.service";
import { toast } from "sonner";
import {
    ArrowLeft, Calendar, Clock, Star, Radio,
    ChevronDown, ChevronUp, Users, Sparkles, GraduationCap,
    ArrowRight,
} from "lucide-react";
import { useEnrollmentStore, type Subcategory } from "@/store/enrollmentStore";
import EnrollmentLayout from "@/components/course/enrollment-layout";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Props {
    slug: string;
    onBack: () => void;
    onChooseLearningMode: () => void;
    onDirectOnlinePayment: () => void;
}

const TAG_STYLES: Record<string, string> = {
    HOT: "bg-orange-500/20 text-orange-400 border border-orange-500/30",
    POPULAR: "bg-violet-700/40 text-violet-100 border border-violet-600/50",
    NEW: "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30",
    DEFAULT: "bg-white/10 text-white/80 border border-white/20",
};

function getHeroGradient(id: string) {
    const g = ["from-blue-900 via-indigo-900 to-purple-900", "from-indigo-900 via-violet-900 to-purple-900"];
    return g[id.charCodeAt(id.length - 1) % g.length];
}

// ─── Curriculum Accordion ─────────────────────────────────────────────────────

const ModuleItem = ({ module }: { module: Subcategory["curriculum"][0] }) => {
    const [open, setOpen] = useState(false);
    return (
        <div className="border border-white/30 text-white rounded-[8px]! overflow-hidden">
            <button
                onClick={() => setOpen((p) => !p)}
                className="w-full flex items-center justify-between px-5 py-4 bg-[#111127]/80 hover:bg-[#111127] transition-colors text-left cursor-pointer"
            >
                <div>
                    <p className="text-white font-medium text-base">{module.moduleName}</p>
                    <p className="text-white/80 text-base! mt-0.5">{module.duration} · {module.topics.length} topics</p>
                </div>
                {open ? <ChevronUp className="size-6 text-white/80 shrink-0" /> : <ChevronDown className="size-6 text-white/80 shrink-0" />}
            </button>
            {open && (
                <ul className="px-5 py-3 flex flex-col gap-2 bg-[#111127]/70">
                    {module.topics.map((topic, i) => (
                        <li key={i} className="flex items-center gap-2 text-base text-white">
                            <span className="p-2 rounded-full flex justify-center items-center bg-violet-500/20 border border-violet-500/50 shrink-0">
                                <span className="size-2 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                            </span>
                            {topic}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function CourseDetail({ slug, onBack, onChooseLearningMode, onDirectOnlinePayment }: Props) {
    const { selectedCourse, setSelectedCourse, setLoadingCourse, setCourseError, resetFunnel, setLearningMode } =
        useEnrollmentStore();

    const { data, error, isLoading } = useQuery<Subcategory, AxiosError>({
        queryKey: ["subcategory", slug],
        queryFn: async () => {
            const res = await categoryService.getSubcategoryBySlug(slug);
            return res.data.subcategory;
        },
    });

    useEffect(() => { setLoadingCourse(isLoading); }, [isLoading]);

    useEffect(() => {
        if (error) {
            const msg = (error as AxiosError<any>).response?.data?.message ?? "Failed to load course details.";
            setCourseError(msg);
            toast.error(msg);
        }
    }, [error]);

    useEffect(() => {
        if (data) {
            // New course selected — reset any previous funnel state
            if (selectedCourse?._id !== data._id) resetFunnel();
            setSelectedCourse(data);
        }
    }, [data]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-96 text-white/80 text-sm">Loading...</div>
        );
    }

    const course = data ?? selectedCourse;
    if (!course) return null;

    const tag = course.tag === "DEFAULT" ? null : course.tag;
    const prices = [course.plans.online, course.plans.offline].filter((p) => p.isActive).map((p) => p.monthlyPrice);
    const minPrice = Math.min(...prices);
    // const maxPrice = Math.max(...prices);
    // const priceLabel = `₹${minPrice.toLocaleString()}`



    function handleDirectOnlinePayment() {
        setLearningMode("online")
        onDirectOnlinePayment();
    }


    return (
        <EnrollmentLayout currentStep="course-detail">
            <div className="flex flex-col xl:flex-row gap-6 w-full">

                {/* ── Left ── */}
                <div className="flex-1 min-w-0 flex flex-col gap-6">

                    {/* Hero */}
                    <div className={`relative rounded-2xl overflow-hidden border border-white/10 bg-gradient-to-br ${getHeroGradient(course._id)} p-8 min-h-[220px] flex flex-col justify-between`}>
                        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-violet-500/10 rounded-full blur-2xl pointer-events-none" />
                        <button onClick={onBack} className="flex items-center gap-1.5 text-white/80 hover:text-white text-lg transition-colors w-fit cursor-pointer mb-2!">
                            <ArrowLeft className="size-5" /> Back to Courses
                        </button>
                        <div className="flex flex-col gap-3 mt-6">
                            {tag && (
                                <span className={`text-sm font-semibold px-3 py-1 rounded-full w-fit ${TAG_STYLES[tag]}`}>
                                    {tag.charAt(0) + tag.slice(1).toLowerCase()}
                                </span>
                            )}
                            <h1 className="text-4xl font-bold text-white leading-tight">{course.name}</h1>
                            <p className="text-white/80 text-base max-w-xl">{course.description}</p>
                        </div>
                    </div>

                    {/* Stats */}
                    {course.durationMonths > 0 && (
                        <div className="flex flex-wrap items-center gap-3">
                            <StatBadge icon={<Calendar className="size-3.5" />} label={`${course.durationMonths} Month${course.durationMonths > 1 ? "s" : ""}`} />
                            <StatBadge icon={<Clock className="size-3.5" />} label={`${course.dailyHours} hr / day`} />
                            <StatBadge icon={<Star className="size-3.5 fill-yellow-400 text-yellow-400" />} label={`${course.rating.value} (${(course.rating.count / 1000).toFixed(1)}K reviews)`} />
                            <StatBadge icon={<Radio className="size-3.5 text-red-400" />} label="All Live · No Recordings" accent />
                            <StatBadge icon={<Users className="size-3.5" />} label={`${course.enrolledCount.toLocaleString()} enrolled`} />
                        </div>
                    )}

                    {/* What You'll Learn */}
                    <Section title={course.durationMonths > 0 ? "What You'll Learn" : "What You'll Get"}>
                        <ul className="flex flex-col gap-2.5">
                            {course.whatYouWillLearn.map((point, i) => (
                                <li key={i} className="flex items-center gap-3 text-lg text-white">
                                    <span className="p-2 rounded-full flex justify-center items-center bg-violet-500/20 border border-violet-500/50 shrink-0">
                                        <span className="size-2 rounded-full bg-violet-500 mt-1.5 shrink-0" />
                                    </span>
                                    {point}
                                </li>
                            ))}
                        </ul>
                    </Section>

                    {/* Tools */}
                    {course.toolsAndPlatforms.length > 0 && (
                        <Section title="Tools & Platforms">
                            <div className="flex flex-wrap gap-2">
                                {course.toolsAndPlatforms.map((tool) => (
                                    <div key={tool._id} className="flex items-center gap-2 px-3 py-1.5 rounded-full! border border-white/30 bg-[#111127]/80 text-white text-sm">
                                        <img src={tool.icon} alt={tool.name} className="size-4 object-contain rounded-sm" onError={(e) => (e.currentTarget.style.display = "none")} />
                                        {tool.name}
                                    </div>
                                ))}
                            </div>
                        </Section>
                    )}

                    {/* Curriculum */}
                    {course.curriculum.length > 0 && (
                        <Section title="Curriculum">
                            <div className="flex flex-col gap-2">
                                {course.curriculum.map((mod) => <ModuleItem key={mod._id} module={mod} />)}
                            </div>
                        </Section>
                    )}
                </div>

                {/* ── Right Sidebar ── */}
                <div className="xl:w-[380px]! shrink-0">
                    <div className={`sticky top-0 rounded-2xl border border-white/10 bg-gradient-to-br ${getHeroGradient(course._id)} overflow-hidden`}>

                        {
                            course.durationMonths > 0 ? (
                                <div className="p-6 flex flex-col gap-5">
                                    <div>
                                        <p className="text-white/80 text-base uppercase tracking-wider mb-1!">Starting from</p>
                                        <div className="flex items-end gap-1">
                                            <span className="text-5xl! font-semibold! text-white">₹{minPrice.toLocaleString("en-IN")}</span>
                                            <span className="text-white text-xl mb-1!">/Month + GST</span>
                                        </div>
                                        <p className="text-white/80 text-base mt-1!">{course.durationMonths} months · Online & Offline available</p>
                                        <div className="flex items-center gap-1.5 mt-2!">
                                            <span className="size-2 rounded-full bg-red-400" />
                                            <span className="text-red-400 text-sm font-medium">All Live Classes</span>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2">
                                        <p className="text-white text-base! uppercase tracking-wider">Available Modes:</p>
                                        {course.plans.offline.isActive && (
                                            <div className="flex items-start gap-3 p-3 rounded-[8px] bg-black/30 border border-white/50">
                                                <div className="size-8 rounded-lg bg-orange-500/20 flex items-center justify-center shrink-0">
                                                    <GraduationCap className="size-4 text-orange-400" />
                                                </div>
                                                <div>
                                                    <p className="text-white text-base font-medium">Offline {course?.plans?.offline?.monthlyPrice && `• ₹${course.plans.offline.monthlyPrice.toLocaleString("en-IN")}/Month + GST`} </p>
                                                    <p className="text-white/80 text-sm mt-0.5!">In-person classes at out institutes</p>
                                                </div>
                                            </div>
                                        )}
                                        {course.plans.online.isActive && (
                                            <div className="flex items-start gap-3 p-3 rounded-[8px] bg-black/30 border border-white/50">
                                                <div className="size-8 rounded-lg bg-violet-500/20 flex items-center justify-center shrink-0">
                                                    <Sparkles className="size-4 text-violet-400" />
                                                </div>
                                                <div>
                                                    <p className="text-white text-base font-medium">Online {course?.plans?.online?.monthlyPrice && `• ₹${course.plans.online.monthlyPrice.toLocaleString("en-IN")}/Month + GST`}</p>
                                                    <p className="text-white/80 text-sm mt-0.5!">Live webinar style classes</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={onChooseLearningMode}
                                        className="w-full py-3 rounded-[8px]! bg-violet-600 hover:bg-violet-500 border border-violet-200 text-white font-semibold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <Sparkles className="size-4" />
                                        Choose Learning Mode
                                        <ArrowRight className="size-4" />
                                    </button>
                                </div>
                            ) : (
                                <div className="p-6 flex flex-col gap-5">
                                    <div>
                                        <p className="text-white/80 text-base uppercase tracking-wider mb-1!">One Time Payment</p>
                                        <div className="flex items-end gap-1">
                                            <span className="text-5xl! font-semibold! text-white">₹{course.plans.online.totalPrice.toLocaleString("en-IN")}</span>
                                            <span className="text-white text-xl mb-1!"> + GST</span>
                                        </div>
                                        <div className="border-t border-white/30 pt-2 mt-2!">
                                            <p className="text-white/80 text-base! uppercase tracking-wider mb-3!">
                                                What You Get
                                            </p>
                                            <ul className="flex flex-col gap-2.5">
                                                {course.plans.online.features.map((f, i) => (
                                                    <li key={i} className="flex items-center gap-3 text-base text-white">
                                                        <span className="p-1.5 rounded-full flex justify-center items-center bg-violet-500/20 border border-violet-500/50 shrink-0">
                                                            <span className="size-1.5 rounded-full bg-violet-500 shrink-0" />
                                                        </span>
                                                        {f}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>

                                    </div>


                                    <button
                                        onClick={handleDirectOnlinePayment}
                                        className="w-full py-3 rounded-[8px]! bg-violet-600 hover:bg-violet-500 border border-violet-200 text-white font-semibold text-base transition-colors flex items-center justify-center gap-2 cursor-pointer"
                                    >   
                                        Review & Pay
                                        <ArrowRight className="size-4" />
                                    </button>
                                </div>

                            )
                        }


                    </div>
                </div>
            </div>
        </EnrollmentLayout>
    );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const StatBadge = ({ icon, label, accent }: { icon: React.ReactNode; label: string; accent?: boolean }) => (
    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm border ${accent ? "bg-red-900/60 border-red-800/40 text-white" : "border-white/30 bg-[#111127]/80 text-white"}`}>
        {icon}{label}
    </div>
);

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div className="flex flex-col gap-4">
        <h2 className="text-white font-semibold text-xl border-b border-white/10 pb-2">{title}</h2>
        {children}
    </div>
);