"use client"

import { useAuth } from "@/store/auth/useAuthStore"
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { studentService } from "@/services/student.service"
import { StudentDashboardResponse } from "@/types/student.dashboard"
import {
  Video, Briefcase, RefreshCcw, MapPin, TrendingUp,
  CalendarDays, Clock, CheckCircle2, ArrowRight,
  BarChart3, Sparkles, Building2, ChevronRight,
  AlertCircle, Star,
} from "lucide-react"
import { useNavigate } from "react-router"
import { useState } from "react"
import { toast } from "sonner"
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, AreaChart, Area,
} from "recharts"

/* -------------------------------------------------------------------------- */
/*                              STATIC CHART DATA                             */
/* -------------------------------------------------------------------------- */

const jobOpeningsData = [
  { city: "Bangalore", openings: 1240 },
  { city: "Hyderabad", openings: 890 },
  { city: "Pune", openings: 720 },
  { city: "Mumbai", openings: 640 },
  { city: "Delhi", openings: 580 },
  { city: "Chennai", openings: 430 },
]

const salaryData = [
  { experience: "Fresher", min: 420000, avg: 580000, max: 780000 },
  { experience: "1 yr", min: 600000, avg: 820000, max: 1100000 },
  { experience: "2 yrs", min: 900000, avg: 1200000, max: 1600000 },
  { experience: "3 yrs", min: 1200000, avg: 1600000, max: 2200000 },
  { experience: "5 yrs", min: 1800000, avg: 2400000, max: 3500000 },
]

const upcomingOpeningsData = [
  { month: "Jun", openings: 320 },
  { month: "Jul", openings: 480 },
  { month: "Aug", openings: 560 },
  { month: "Sep", openings: 710 },
  { month: "Oct", openings: 640 },
  { month: "Nov", openings: 890 },
  { month: "Dec", openings: 1020 },
]

/* Static mock interview — replace with real API when available */
const MOCK_INTERVIEW = {
  company: "TechCorp Solutions",
  role: "Full Stack Developer",
  date: "2026-05-22",
  time: "11:00 AM",
  mode: "Video Call",
  status: "confirmed" as "confirmed" | "pending" | "completed",
  link: "https://meet.google.com/abc-defg-hij",
  updates: [
    { label: "Slot confirmed", time: "2 days ago", done: true },
    { label: "Resume reviewed", time: "1 day ago", done: true },
    { label: "Interview scheduled", time: "Today", done: true },
    { label: "Result announced", time: "Pending", done: false },
  ],
}

/* -------------------------------------------------------------------------- */
/*                              CUSTOM TOOLTIP                                */
/* -------------------------------------------------------------------------- */

const ChartTooltip = ({ active, payload, label, formatter }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div style={{
      background: "#111127",
      border: "1px solid rgba(139,107,228,0.30)",
      borderRadius: 10,
      padding: "10px 14px",
      fontSize: 12,
      color: "#fff",
    }}>
      <p style={{ color: "rgba(176,143,240,0.7)", marginBottom: 4, fontWeight: 600 }}>{label}</p>
      {payload.map((p: any) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {formatter ? formatter(p.value) : p.value}
        </p>
      ))}
    </div>
  )
}

/* -------------------------------------------------------------------------- */
/*                                 QUERIES                                    */
/* -------------------------------------------------------------------------- */

const useStudentDashboard = () =>
  useQuery<StudentDashboardResponse>({
    queryKey: ["student-dashboard"],
    queryFn: async () => {
      const res = await studentService.getDashboard()
      return res.data
    },
    staleTime: 1000 * 60 * 2,
  })

const useCareerSupportApplication = () =>
  useQuery({
    queryKey: ["career-support-application"],
    queryFn: async () => {
      const res = await studentService.getCareerSupportApplications(1, 10, null)
      return res.data
    },
  })

/* -------------------------------------------------------------------------- */
/*                                 DASHBOARD                                  */
/* -------------------------------------------------------------------------- */

const Dashboard = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useStudentDashboard()
  const { data: careerAppData, isLoading: isCareerAppLoading } = useCareerSupportApplication()

  const [openDialog, setOpenDialog] = useState(false)

  const careerSupportMutation = useMutation({
    mutationFn: async (formData: FormData) => studentService.submitCareerSupportProfile(formData),
    onSuccess: () => {
      setOpenDialog(false)
      queryClient.invalidateQueries({ queryKey: ["student-dashboard"] })
      toast.success("Career support profile submitted successfully")
    },
  })

  if (isLoading) {
    return (
      <section className="w-full p-10">
        <div className="flex items-center gap-3 text-white/40">
          <div className="size-4 rounded-full border-2 border-violet-500 border-t-transparent animate-spin" />
          <span className="text-sm">Loading dashboard…</span>
        </div>
      </section>
    )
  }

  if (isError || !data?.success) {
    return (
      <section className="w-full p-10">
        <div className="flex items-center gap-3 text-red-400">
          <AlertCircle className="size-5" />
          <span className="text-sm">Failed to load dashboard. Please refresh.</span>
        </div>
      </section>
    )
  }

  const { summary, subscriptions } = data.data
  const careerSupport = summary?.careerSupport
  const hasCareerSupport = careerSupport?.enabled === true
  const isProfileSubmitted = careerSupport?.isProfileSubmitted
  const applications = careerAppData?.data ?? []
  const existingApplication = applications.length > 0 ? applications[0] : null

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    careerSupportMutation.mutate(new FormData(e.currentTarget))
  }

  /* ── has scheduled interview (static for now) ── */
  const hasInterview = true // swap with real API flag

  return (
    <section className="w-full min-h-screen overflow-auto p-8 md:p-10 space-y-10!">

      {/* ── HEADER ── */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-violet-400 text-xl font-bold uppercase tracking-widest mb-1!">Student Dashboard</p>
          <h1 className="text-3xl md:text-4xl font-bold text-white leading-tight">
            Welcome back, {user?.name?.split(" ")[0] ?? "there"} 👋
          </h1>
          <p className="text-white/40 text-sm mt-1 font-light">Continue your learning journey</p>
        </div>
        <button
          onClick={() => window.api.reloadApp()}
          className="flex items-center gap-1.5 px-3 py-2 rounded-[8px] border border-white/10 hover:border-violet-500/40 bg-white/5 hover:bg-violet-500/10 text-white/80 hover:text-violet-300 transition-all text-base font-medium cursor-pointer"
        >
          <RefreshCcw className="size-5" /> Refresh Data
        </button>
      </div>

      {/* ── STAT CARDS ── */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { label: "Active Subscriptions", value: summary.totalSubscriptions, color: "text-violet-400", bg: "bg-violet-500/10", border: "border-violet-500/20" },
          { label: "Average Progress", value: `${summary.avgProgress}%`, color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20" },
          { label: "Days Remaining", value: summary.avgDaysRemaining, color: "text-sky-400", bg: "bg-sky-500/10", border: "border-sky-500/20" },
          { label: "Total Learning Time", value: summary.totalTimeFormatted, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
        ].map(({ label, value, color, bg, border }) => (
          <div key={label} className={`rounded-2xl border ${border} ${bg} p-5 flex flex-col gap-2`}>
            <p className="text-white/40 text-xs font-semibold uppercase tracking-wider">{label}</p>
            <p className={`text-2xl xl:text-3xl font-bold ${color} leading-none`}>{value}</p>
          </div>
        ))}
      </div>



      {/* ── INSIGHTS & GRAPHS ── */}
      <div>
        <div className="flex items-center gap-2 text-violet-400 text-xl font-bold uppercase tracking-widest mb-4!">
          <Sparkles className="size-5" /> Market Insights for Your Course
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">

          {/* Chart 1: Job openings by city */}
          <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-white font-semibold text-sm mb-1!">
                <MapPin className="size-3.5 text-violet-400" /> Openings by Location
              </div>
              <p className="text-white/50 text-sm">Live job postings in your field</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={jobOpeningsData} barSize={18}>
                <XAxis dataKey="city" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} />
                <Bar dataKey="openings" name="Openings" fill="#7C3AED" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Chart 2: Salary range */}
          <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-white font-semibold text-sm mb-1!">
                <BarChart3 className="size-3.5 text-emerald-400" /> Approx. Salary Package
              </div>
              <p className="text-white/50 text-sm">Expected CTC by experience level</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={salaryData} barSize={14}>
                <XAxis dataKey="experience" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip formatter={(v: number) => `₹${(v / 100000).toFixed(1)}L`} />} />
                <Bar dataKey="min" name="Min" fill="rgba(52,211,153,0.4)" radius={[3, 3, 0, 0]} stackId="a" />
                <Bar dataKey="avg" name="Avg" fill="#10b981" radius={[3, 3, 0, 0]} stackId="b" />
                <Bar dataKey="max" name="Max" fill="rgba(16,185,129,0.25)" radius={[3, 3, 0, 0]} stackId="c" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Chart 3: Predicted upcoming openings */}
          <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 flex flex-col gap-4">
            <div>
              <div className="flex items-center gap-1.5 text-white font-semibold text-sm mb-1!">
                <TrendingUp className="size-3.5 text-sky-400" /> Predicted Openings
              </div>
              <p className="text-white/50 text-sm">Forecasted hiring trend (next 6 months)</p>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={upcomingOpeningsData}>
                <defs>
                  <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fontSize: 10, fill: "rgba(255,255,255,0.35)" }} axisLine={false} tickLine={false} />
                <YAxis hide />
                <Tooltip content={<ChartTooltip />} />
                <Area type="monotone" dataKey="openings" name="Openings" stroke="#0ea5e9" strokeWidth={2} fill="url(#skyGrad)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>

        </div>
      </div>


      {/* ── INTERVIEW PANEL (show if interview scheduled) ── */}
      {hasInterview && (
        <>
          <div className="flex items-center gap-1.5 text-violet-400 text-xl font-bold uppercase tracking-widest mb-4!">
            <Star className="size-5" /> Upcoming Interview
          </div>
          <div className="rounded-2xl border border-violet-500/25 bg-gradient-to-br from-violet-600/10 to-purple-900/10 p-6">
            {/* Header */}

            <div className="flex flex-col sm:flex-row gap-5">
              {/* Left: details */}
              <div className="flex-1 min-w-0 flex flex-col gap-3">
                <div>
                  <h3 className="text-white font-semibold text-xl leading-snug">{MOCK_INTERVIEW?.role}</h3>
                  <p className="text-violet-300/80 text-lg mt-0.5!">{MOCK_INTERVIEW?.company}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Chip icon={<CalendarDays className="size-4" />} label={new Date(MOCK_INTERVIEW?.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} />
                  <Chip icon={<Clock className="size-4" />} label={MOCK_INTERVIEW?.time} />
                  <Chip icon={<Video className="size-4" />} label={MOCK_INTERVIEW?.mode} />
                  <span className="flex items-center gap-1.5 text-base font-semibold px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                    <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {MOCK_INTERVIEW?.status}
                  </span>
                </div>

                {MOCK_INTERVIEW?.link && (
                  <a
                    href={MOCK_INTERVIEW?.link}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-violet-400 hover:text-violet-300 text-lg font-medium transition-colors w-fit"
                  >
                    Join Interview <ArrowRight className="size-5" />
                  </a>
                )}
              </div>

              {/* Divider */}
              <div className="hidden sm:block w-px bg-white/8 self-stretch" />
              <div className="block sm:hidden h-px bg-white/8 w-full" />

              {/* Right: updates timeline */}
              <div className="sm:w-52 flex flex-col gap-2 shrink-0">
                <p className="text-white/60 text-base font-bold uppercase tracking-widest mb-1!">Updates</p>
                {MOCK_INTERVIEW?.updates.map((u, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className={`size-4 rounded-full border flex items-center justify-center shrink-0 ${u.done ? "bg-emerald-500/20 border-emerald-500/30" : "bg-white/5 border-white/10"}`}>
                      {u.done
                        ? <CheckCircle2 className="size-4 text-emerald-400" />
                        : <div className="size-1 rounded-full bg-white/40" />
                      }
                    </div>
                    <span className={`text-base flex-1 min-w-0 truncate ${u.done ? "text-white/60" : "text-white/20"}`}>{u.label}</span>
                    {/* <span className="text-white/40 text-xs shrink-0">{u.time}</span> */}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
      {/* ── SUBSCRIPTIONS + ADS ── */}
      <div>
        <div className="flex items-center gap-2 text-violet-400 text-xl font-bold uppercase tracking-widest mb-4!">
          <Building2 className="size-5" /> My Subscriptions
        </div>

        <div className="grid grid-cols-4 gap-4">
          {/* Left: sub cards */}
          <div className="col-span-4 2xl:col-span-3 flex flex-col gap-4">

            {subscriptions?.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-[#111127] p-10 flex flex-col items-center gap-3 text-center">
                <div className="size-14 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
                  <Building2 className="size-6 text-white/20" />
                </div>
                <p className="text-white/40 text-lg">No active subscriptions yet.</p>
              </div>
            )}

            {subscriptions?.map((sub) => (
              <div
                key={sub?._id}
                onClick={() => navigate(`/student/learning/${sub?.subcategoryId?._id}`, { state: { subscriptionId: sub?._id } })}
                className="group rounded-2xl border border-white/10 hover:border-violet-500/40 bg-[#111127] hover:bg-[#111127] p-5 cursor-pointer transition-all duration-200"
              >
                <div className="flex items-staxl justify-between gap-4 mb-4!">
                  <div className="flex-1 min-w-0">
                    <p className="text-white/40 text-xl font-semibold uppercase tracking-wider mb-1!">Course</p>
                    <h3 className="text-white font-bold text-xl xl:text-2xl leading-snug">
                      {sub?.subcategoryId?.name ?? "Course"}
                    </h3>
                  </div>
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-white/90 text-lg">{sub?.daysRemaining} days left</span>
                    {/* <ChevronRight className="size-6 text-white/60 group-hover:text-violet-400 group-hover:translate-x-0.5 transition-all" /> */}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="flex items-center gap-3">
                  <div className="flex-1 h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-600 to-violet-400 transition-all"
                      style={{ width: `${sub?.progress}%` }}
                    />
                  </div>
                  <span className="text-violet-400 text-xl font-bold shrink-0">{sub?.progress}%</span>
                </div>

                <div className="flex items-center justify-between mt-3 text-white/90 text-lg">
                  <span>{sub?.attendedDays}/{sub?.totalDays} classes attended</span>
                  <span>⏱ {sub?.attendedTimeFormatted}</span>
                </div>
              </div>
            ))}

            {/* Career Support */}
            {hasCareerSupport && (
              <div className="rounded-2xl border border-violet-500/30 bg-violet-600/5 p-5">
                <div className="flex items-center gap-3 mb-4!">
                  <div className="size-10 rounded-[8px] bg-violet-600/20 border border-violet-500/30 flex items-center justify-center">
                    <Briefcase className="size-5 text-violet-400" />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-lg">Career Support</h4>
                    <p className="text-white/40 text-xs">Placement assistance program</p>
                  </div>
                </div>

                {isCareerAppLoading ? (
                  <p className="text-white/40 text-sm">Loading status…</p>
                ) : existingApplication ? (
                  <div className="flex items-center gap-2 text-emerald-400 text-sm font-medium">
                    <CheckCircle2 className="size-4" /> Profile submitted — team will contact you shortly.
                  </div>
                ) : !isProfileSubmitted ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-white/60 text-sm leading-relaxed">
                      Submit your resume and our team will get back to you within <strong className="text-white">48 hours</strong>.
                    </p>
                    <button
                      onClick={() => setOpenDialog(true)}
                      className="flex items-center gap-1.5 w-fit px-4 py-2 rounded-[8px] bg-violet-600 hover:bg-violet-500 text-white text-sm font-semibold transition-colors cursor-pointer"
                    >
                      Apply Now <ArrowRight className="size-5" />
                    </button>
                  </div>
                ) : (
                  <p className="text-white/60 text-sm">
                    Thanks for submitting your profile! Our team will reach out within <strong className="text-white">48 hours</strong>.
                  </p>
                )}
              </div>
            )}

            {/* Virtual Classes */}
            <div className="rounded-2xl border border-white/10 bg-[#111127] p-5 flex flex-col xl:flex-row xl:items-center gap-4">
              <div className="size-10 rounded-[8px] bg-violet-600/20 border border-violet-500/30 flex items-center justify-center shrink-0">
                <Video className="size-5 text-violet-400" />
              </div>
              <div className="flex-1 min-w-0">
                <h4 className="text-white font-bold text-2xl">Virtual Classes</h4>
                <p className="text-white/60 text-base">Join live sessions with instructors</p>
              </div>
              <button
                onClick={() => navigate("/student/meetings")}
                className="flex items-center gap-1.5 px-5 py-2.5 rounded-[8px] bg-violet-600 hover:bg-violet-500 text-white text-base font-semibold transition-colors cursor-pointer shrink-0"
              >
                Join a Session <ArrowRight className="size-5" />
              </button>
            </div>
          </div>

          {/* Right: Ads */}
          <div className="col-span-4 2xl:col-span-1 flex flex-col gap-4">
            {[200, 400].map((h) => (
              <div
                key={h}
                className="flex flex-col items-center justify-center text-center rounded-2xl border border-white/10 bg-[#111127] p-5"
                style={{ minHeight: h }}
              >
                <p className="text-white/60 text-xl font-semibold uppercase tracking-wider mb-1!">Advertisement</p>
                <p className="text-white/70 text-base">
                  E-Mail:{" "}
                  <a href="mailto:contact@miskills.in" className="text-violet-400 hover:text-violet-400 transition-colors">
                    contact@miskills.in
                  </a>
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── CAREER SUPPORT DIALOG ── */}
      {openDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm"
          onClick={() => setOpenDialog(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-white/15 bg-[#0d0d1a] p-6 shadow-2xl mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5!">
              <div>
                <h3 className="text-white font-bold text-xl">Career Support Application</h3>
                <p className="text-white/40 text-xs mt-0.5">We'll review and contact you within 48 hours</p>
              </div>
              <button
                onClick={() => setOpenDialog(false)}
                className="size-8 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 flex items-center justify-center text-white/50 hover:text-white transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              {[
                { label: "Expected Salary", name: "expectedSalary", placeholder: "e.g. 800000", type: "text" },
                { label: "Experience", name: "experience", placeholder: "e.g. 2 years", type: "text" },
                { label: "Job Type", name: "jobType", placeholder: "Full Time / Internship / Remote", type: "text" },
                { label: "Preferred Company", name: "preferredCompany", placeholder: "Optional", type: "text", required: false },
              ].map(({ label, name, placeholder, type, required = true }) => (
                <div key={name} className="flex flex-col gap-1">
                  <label className="text-white/70 text-xs font-semibold uppercase tracking-wider">{label}</label>
                  <input
                    type={type}
                    name={name}
                    placeholder={placeholder}
                    required={required}
                    className="w-full rounded-[8px] border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder:text-white/25 focus:outline-none focus:border-violet-500/50 transition-colors"
                  />
                </div>
              ))}

              <div className="flex flex-col gap-1">
                <label className="text-white/70 text-xs font-semibold uppercase tracking-wider">
                  Resume <span className="text-red-400">*</span>
                </label>
                <input
                  type="file"
                  name="resume"
                  accept=".pdf,.doc,.docx"
                  required
                  className="w-full rounded-[8px] border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white/70 file:mr-3 file:rounded-lg file:border-0 file:bg-violet-600/30 file:text-violet-300 file:text-xs file:font-semibold file:px-3 file:py-1 file:cursor-pointer"
                />
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setOpenDialog(false)}
                  disabled={careerSupportMutation.isPending}
                  className="px-4 py-2 rounded-[8px] border border-white/10 text-white/60 hover:text-white text-sm transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={careerSupportMutation.isPending}
                  className="px-5 py-2 rounded-[8px] bg-violet-600 hover:bg-violet-500 text-white font-semibold text-sm transition-colors cursor-pointer disabled:opacity-50"
                >
                  {careerSupportMutation.isPending ? "Submitting…" : "Submit Application"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  )
}

export default Dashboard

/* -------------------------------------------------------------------------- */
/*                             Tiny helpers                                   */
/* -------------------------------------------------------------------------- */

function Chip({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-white/80 text-base px-3 py-1 rounded-full border border-white/10 bg-white/5">
      {icon}
      <span>{label}</span>
    </div>
  )
}