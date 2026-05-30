"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { userService } from "@/services/user.service";
import { UpdateProfilePayload, GetProfileResponse } from "@/types/user";
import { Loader2, X, Plus } from "lucide-react";

interface ProfileFormProps {
    onSuccess?: () => void;
}

export default function ProfileForm({ onSuccess }: ProfileFormProps) {
    const qc = useQueryClient();
    const [tagInput, setTagInput] = useState("");
    const [bioTags, setBioTags] = useState<string[]>([]);

    const { data, isLoading } = useQuery<GetProfileResponse>({
        queryKey: ["profile"],
        queryFn: async () => {
            const res = await userService.getProfile();
            return res.data;
        },
    });

    const {
        register,
        handleSubmit,
        setValue,
        watch,
        reset,
        formState: { isSubmitting },
    } = useForm<UpdateProfilePayload>();

    const watchIsPrivate = watch("isPrivate");

    useEffect(() => {
        if (data?.user) {
            reset({
                name: data.user.name,
                phone: data.user.phoneNumber,
                bio: data.user.bio,
                headline: data.user.headline,
                address: data.user.address,
                college: data.user.college,
                city: data.user.city,
                state: data.user.state,
                isPrivate: data.user.isPrivate ?? false,
            });
            setBioTags(data.user.bioTags ?? []);
        }
    }, [data, reset]);

    const mutation = useMutation({
        mutationFn: (payload: UpdateProfilePayload) =>
            userService.updateProfile(payload),
        onSuccess: () => {
            toast.success("Profile updated successfully");
            qc.invalidateQueries({ queryKey: ["profile"] });
            onSuccess?.();   // ← close modal
        },
        onError: () => toast.error("Failed to update profile"),
    });

    function addTag() {
        const trimmed = tagInput.trim();
        if (!trimmed || bioTags.includes(trimmed)) return;
        setBioTags((prev) => [...prev, trimmed]);
        setTagInput("");
    }

    function removeTag(tag: string) {
        setBioTags((prev) => prev.filter((t) => t !== tag));
    }

    function onSubmit(formData: UpdateProfilePayload) {
        mutation.mutate({ ...formData, bioTags });
    }

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-56 gap-3 text-white/40">
                <Loader2 className="size-5 animate-spin" />
                <span className="text-sm">Loading profile…</span>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">

            {/* ── Basic info ── */}
            <div>
                <SectionLabel>Basic Info</SectionLabel>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                    <Field label="Full Name">
                        <input {...register("name")} className={inputCls} placeholder="Your name" />
                    </Field>
                    <Field label="Phone">
                        <input {...register("phone")} className={inputCls} placeholder="+91 XXXXX XXXXX" />
                    </Field>
                    <Field label="Headline">
                        <input
                            {...register("headline")}
                            className={inputCls}
                            placeholder="e.g. Full Stack Developer · MI Skills Student"
                        />
                    </Field>
                    <Field label="College">
                        <input {...register("college")} className={inputCls} placeholder="Your institution" />
                    </Field>
                </div>
            </div>

            <div className="h-px bg-white/10" />

            {/* ── Location ── */}
            <div>
                <SectionLabel>Location</SectionLabel>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                    <Field label="City">
                        <input {...register("city")} className={inputCls} placeholder="e.g. Dehradun" />
                    </Field>
                    <Field label="State">
                        <input {...register("state")} className={inputCls} placeholder="e.g. Uttarakhand" />
                    </Field>
                    <Field label="Address" className="sm:col-span-2">
                        <input {...register("address")} className={inputCls} placeholder="Street / Area" />
                    </Field>
                </div>
            </div>

            <div className="h-px bg-white/10" />

            {/* ── Privacy ── */}
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-0.5">
                    <SectionLabel>Private Profile</SectionLabel>
                    <p className="text-white/40 text-sm">Only your connections can see your full profile</p>
                </div>
                <button
                    type="button"
                    onClick={() => setValue("isPrivate", !watchIsPrivate)}
                    className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer shrink-0
                    ${watchIsPrivate ? "bg-violet-600" : "bg-white/10"}`}
                >
                    <span className={`absolute top-1 size-4 rounded-full bg-white transition-all
                          ${watchIsPrivate ? "left-6" : "left-1"}`}
                    />
                </button>
            </div>

            <div className="h-px bg-white/10" />


            {/* ── Bio ── */}
            <div>
                <SectionLabel>About</SectionLabel>
                <div className="flex flex-col gap-4 mt-3">
                    <Field label="Bio">
                        <textarea
                            {...register("bio")}
                            rows={4}
                            placeholder="Tell us a little about yourself…"
                            className={`${inputCls} resize-none py-2.5 h-auto`}
                        />
                    </Field>

                    {/* Bio tags */}
                    <Field label="Skills / Tags">
                        <div className="flex flex-col gap-3">
                            {/* Tag chips */}
                            {bioTags.length > 0 && (
                                <div className="flex flex-wrap gap-2">
                                    {bioTags.map((tag) => (
                                        <span
                                            key={tag}
                                            className="flex items-center gap-1.5 px-3 py-1 rounded-full
                                                       bg-violet-500/15 border border-violet-500/30
                                                       text-violet-300 text-sm font-medium"
                                        >
                                            {tag}
                                            <button
                                                type="button"
                                                onClick={() => removeTag(tag)}
                                                className="text-violet-400 hover:text-white transition-colors cursor-pointer"
                                            >
                                                <X className="size-3" />
                                            </button>
                                        </span>
                                    ))}
                                </div>
                            )}

                            {/* Tag input */}
                            <div className="flex gap-2">
                                <input
                                    value={tagInput}
                                    onChange={(e) => setTagInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter") { e.preventDefault(); addTag(); }
                                    }}
                                    className={`${inputCls} flex-1`}
                                    placeholder="Add a skill (e.g. React) and press Enter"
                                />
                                <button
                                    type="button"
                                    onClick={addTag}
                                    className="px-4 rounded-[8px] border border-white/30 bg-white/5
                                               hover:bg-white/10 text-white text-sm transition-colors
                                               flex items-center gap-1.5 cursor-pointer shrink-0"
                                >
                                    <Plus className="size-3.5" /> Add
                                </button>
                            </div>
                        </div>
                    </Field>
                </div>
            </div>

            <div className="h-px bg-white/10" />

            {/* ── Actions ── */}
            <div className="flex justify-end">
                <button
                    type="submit"
                    disabled={mutation.isPending}
                    className="px-8 py-3 rounded-[8px] bg-violet-600 hover:bg-violet-500
                               disabled:opacity-60 disabled:cursor-not-allowed
                               text-white font-semibold text-base transition-colors
                               flex items-center justify-center gap-2 cursor-pointer min-w-[160px]"
                >
                    {mutation.isPending
                        ? <Loader2 className="size-5 animate-spin" />
                        : "Save Changes"
                    }
                </button>
            </div>
        </form>
    );
}

// ── Helpers ───────────────────────────────────────────────────────────────────

const inputCls = `
    h-11 px-3 w-full rounded-[8px] bg-white/5 border border-white/10 text-white text-base
    outline-none focus:border-violet-500/60 transition placeholder:text-white/25
`.trim();

const SectionLabel = ({ children }: { children: React.ReactNode }) => (
    <p className="text-white font-semibold text-base">{children}</p>
);

const Field = ({
    label, children, className = "",
}: {
    label: string; children: React.ReactNode; className?: string;
}) => (
    <div className={`flex flex-col gap-1.5 ${className}`}>
        <label className="text-sm text-white/60">{label}</label>
        {children}
    </div>
);