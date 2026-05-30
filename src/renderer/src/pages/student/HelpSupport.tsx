"use client"

import { useForm } from "react-hook-form"
import { z } from "zod"
import { zodResolver } from "@hookform/resolvers/zod"
import { useMutation } from "@tanstack/react-query"
import { toast } from "sonner"
import {
  Loader2,
  Mail,
  Phone,
  MessageSquare,
  Clock,
  MapPin,
  HeadphonesIcon,
  CheckCircle2,
  ArrowRight,
} from "lucide-react"

import { supportService } from "@/services/support.service"
import { useAuth } from "@/store/auth/useAuthStore"

/* -------------------------------------------------------------------------- */
/*                                    SCHEMA                                  */
/* -------------------------------------------------------------------------- */

const supportSchema = z.object({
  email: z.string().email("Enter a valid email"),
  phoneNumber: z.string().min(10, "Enter a valid phone number"),
  description: z.string().min(10, "Please describe your issue"),
})

type SupportFormValues = z.infer<typeof supportSchema>

/* -------------------------------------------------------------------------- */
/*                               CONTACT DATA                                 */
/* -------------------------------------------------------------------------- */

const contactDetails = [
  {
    icon: Mail,
    label: "Email Us",
    value: "support@miskills.in",
    sub: "We reply within 24-48 hours",
  },
  // {
  //   icon: Phone,
  //   label: "Call Us",
  //   value: "+1 (800) 123-4567",
  //   sub: "Mon – Fri, 9 AM – 6 PM EST",
  // },
  {
    icon: MapPin,
    label: "Office",
    value: "8th Floor, Flat no. 806, Kondapur, Forest Dept Colony, Gachibowli",
    sub: "Hyderabad, Telangana 500084",
  },
]

const supportHours = [
  { day: "Monday – Friday", hours: "10:00 AM – 5:00 PM" },
  // { day: "Saturday", hours: "10:00 AM – 4:00 PM" },
  { day: "Saturday - Sunday", hours: "Closed" },
]

/* -------------------------------------------------------------------------- */
/*                                  COMPONENT                                 */
/* -------------------------------------------------------------------------- */

export default function HelpSupport() {
  const user = useAuth((s) => s.user)

  const form = useForm<SupportFormValues>({
    resolver: zodResolver(supportSchema),
    defaultValues: {
      email: user?.email ?? "",
      phoneNumber: user?.phoneNumber ?? "",
      description: "",
    },
  })

  const mutation = useMutation({
    mutationFn: supportService.send,
    onSuccess: () => {
      toast.success("Support request sent successfully")
      form.reset({
        email: user?.email ?? "",
        phoneNumber: user?.phoneNumber ?? "",
        description: "",
      })
    },
    onError: () => {
      toast.error("Failed to send support request")
    },
  })

  const onSubmit = (values: SupportFormValues) => {
    mutation.mutate(values)
  }

  return (
    <section className="w-full min-h-screen p-6 sm:p-8 lg:p-10">

      {/* ─────────────────────────── HEADER ─────────────────────────── */}
      <div className="mb-8! flex items-center gap-4">
        <div className="hidden sm:flex size-12 shrink-0 items-center justify-center rounded-[8px] bg-white/5 border border-white/10">
          <HeadphonesIcon className="size-5 text-white/60" />
        </div>
        <div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold text-white leading-tight">
            Help &amp; Support
          </h1>
          <p className="text-white/50 mt-1.5! text-sm sm:text-base">
            Need help? Describe your issue and our team will get back to you shortly.
          </p>
        </div>
      </div>

      {/* ──────────────────────── TWO-COLUMN GRID ────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_480px] gap-5">

        {/* ======================== LEFT: FORM ======================== */}
        <div className="relative rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 px-6! py-4! sm:px-8 sm:py-6!">

          {/* Loading overlay */}
          {mutation.isPending && (
            <div className="absolute inset-0 z-10 bg-black/50 backdrop-blur-[2px] rounded-2xl flex items-center justify-center">
              <div className="flex items-center gap-3 text-white bg-white/10 border border-white/20 rounded-xl px-5 py-3">
                <Loader2 className="size-4 animate-spin" />
                <span className="text-sm font-medium">Sending your request…</span>
              </div>
            </div>
          )}

          <h2 className="text-lg font-medium text-white/80 mb-2!">
            Send us a message
          </h2>

          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">

            {/* EMAIL + PHONE side-by-side on sm+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

              {/* EMAIL */}
              <div className="space-y-1.5!">
                <label className="text-base font-medium text-white/80 uppercase tracking-wider block mt-1!">
                  Email
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/30 pointer-events-none" />
                  <input
                    {...form.register("email")}
                    disabled={!!user?.email}
                    className="
                      w-full h-11 pl-10 pr-3
                      rounded-[8px]
                      bg-white/5
                      border border-white/10
                      text-white text-base
                      placeholder:text-white/50
                      focus:outline-none focus:border-white/30 focus:bg-white/8
                      disabled:opacity-50 disabled:cursor-not-allowed
                      transition-colors duration-150
                    "
                    placeholder="your@email.com"
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-xs text-red-400">{form.formState.errors.email.message}</p>
                )}
              </div>

              {/* PHONE */}
              <div className="space-y-1.5!">
                <label className="text-base font-medium text-white/80 uppercase tracking-wider block mt-1!">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-white/30 pointer-events-none" />
                  <input
                    {...form.register("phoneNumber")}
                    className="
                      w-full h-11 pl-10 pr-3
                      rounded-[8px]
                      bg-white/5
                      border border-white/10
                      text-white text-base
                      placeholder:text-white/50
                      focus:outline-none focus:border-white/30 focus:bg-white/8
                      transition-colors duration-150
                    "
                    placeholder="+1 (000) 000-0000"
                  />
                </div>
                {form.formState.errors.phoneNumber && (
                  <p className="text-xs text-red-400">{form.formState.errors.phoneNumber.message}</p>
                )}
              </div>
            </div>

            {/* DESCRIPTION */}
            <div className="space-y-1.5!">
              <label className="text-base font-medium text-white/80 uppercase tracking-wider block mt-1!">
                Describe your issue
              </label>
              <div className="relative">
                <MessageSquare className="absolute left-3 top-3 size-4 text-white/30 pointer-events-none" />
                <textarea
                  {...form.register("description")}
                  rows={6}
                  className="
                    w-full pl-10 pr-3 py-2.5
                    rounded-[8px]
                    bg-white/5
                    border border-white/10
                    text-white text-base
                    placeholder:text-white/50
                    focus:outline-none focus:border-white/30 focus:bg-white/8
                    resize-none
                    transition-colors duration-150
                  "
                  placeholder="Explain your issue in as much detail as possible…"
                />
              </div>
              {form.formState.errors.description && (
                <p className="text-xs text-red-400">{form.formState.errors.description.message}</p>
              )}
            </div>

            {/* PROMISES ROW */}
            {/* <div className="flex flex-wrap gap-x-5 gap-y-1.5 text-base font-light! text-white/60">
              {["Reply within 24 h", "Secure & private"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="size-4.5 text-emerald-500/70" />
                  {t}
                </span>
              ))}
            </div> */}

            {/* SUBMIT */}
            <div className="flex justify-end mt-2!">
              <button
                type="submit"
                disabled={mutation.isPending}
                className="
                  btn-primary
                  inline-flex items-center gap-2
                  min-w-[180px] justify-center
                  disabled:opacity-50 disabled:cursor-not-allowed
                  group
                "
              >
                <span>
                  {mutation.isPending ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Sending…
                    </>
                  ) : (
                    <>
                      Send Request
                      <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                    </>
                  )}
                </span>
              </button>
            </div>
          </form>
        </div>

        {/* ====================== RIGHT: CONTACT CARD ====================== */}
        <div className="flex flex-col gap-4">

          {/* Contact details */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6">
            <h2 className="text-lg font-medium text-white/80 mb-2!">Contact Details</h2>
            <div className="space-y-5!">
              {contactDetails.map(({ icon: Icon, label, value, sub }) => (
                <div key={label} className="flex gap-3.5!">
                  <div className="shrink-0 mt-0.5! size-8 rounded-[8px] bg-white/5 border border-white/10 flex items-center justify-center">
                    <Icon className="size-3.5 text-white/60" />
                  </div>
                  <div>
                    <p className="text-sm text-white/70 mb-0.5!">{label}</p>
                    <p className="text-base text-white font-medium leading-snug">{value}</p>
                    <p className="text-sm text-white/70 mt-0.5!">{sub}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Support hours */}
          <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-zinc-900 to-zinc-950 p-6">
            <div className="flex items-center gap-2 mb-2!">
              <Clock className="size-4 text-white/80" />
              <h2 className="text-lg font-medium text-white/80">Support Hours</h2>
            </div>
            <div className="space-y-2.5!">
              {supportHours.map(({ day, hours }) => (
                <div key={day} className="flex items-center justify-between gap-2">
                  <span className="text-sm text-white/70">{day}</span>
                  <span className={`text-base font-medium ${hours === "Closed" ? "text-red-400/70" : "text-white/80"}`}>
                    {hours}
                  </span>
                </div>
              ))}
            </div>

            {/* Live badge */}
            {/* <div className="mt-5! flex items-center gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2">
              <span className="relative flex size-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full size-2 bg-emerald-500" />
              </span>
              <span className="text-xs text-emerald-400/90">Support is currently available</span>
            </div> */}
          </div>

          {/* FAQ nudge */}
          {/* <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs text-white/40 leading-relaxed">
              Looking for quick answers?{" "}
              <a href="/faq" className="text-white/70 underline underline-offset-2 hover:text-white transition-colors">
                Browse our FAQ
              </a>{" "}
              — most common issues are covered there.
            </p>
          </div> */}
        </div>
      </div>
    </section>
  )
}