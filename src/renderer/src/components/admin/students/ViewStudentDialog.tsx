"use client";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useQuery } from "@tanstack/react-query";
import { studentService } from "@/services/student.service";





type Props = {
    open: boolean;
    onClose: () => void;
    studentId: string | null;
};

export default function ViewStudentDialog({
    open,
    onClose,
    studentId,
}: Props) {
    const { data, isLoading } = useQuery({
        queryKey: ["student", studentId],
        queryFn: () => studentService.getById(studentId!),
        enabled: !!studentId,
    });

    if (!studentId) return null;
    //   console.log(data)
    const student = data?.data?.data?.student;
    const subscriptions = data?.data?.data?.subscriptions ?? [];
    const payments = data?.data?.data?.payments ?? [];
    const stats = data?.data?.data?.stats;

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="max-h-[98vh] sm:max-w-4xl md:max-w-6xl rounded-[8px] bg-black/80!">
                <DialogHeader>
                    <DialogTitle className="text-2xl font-semibold!">Student Details</DialogTitle>
                </DialogHeader>

                {isLoading ? (
                    <p className="text-lg text-white/60">Loading...</p>
                ) : (
                    <div className="space-y-6! max-h-[70vh] overflow-y-auto! pb-2!">
                        {/* STUDENT INFO */}
                        <Section title="">
                            <Info label="Name" value={student?.name} />
                            <Info label="Email" value={student?.email} />
                            <Info label="Phone" value={student?.phoneNumber} />
                            <Info label="Student ID" value={student?.studentId} />
                            <Info label="College" value={student?.college} />
                            <Info label="City" value={student?.city} />
                            <Info label="State" value={student?.state} />
                            <Info label="DOB" value={student?.dob?.slice(0, 10)} />
                        </Section>

                        {/* STATS */}
                        <Section title="Stats">
                            <Info label="Total Subscriptions" value={stats?.totalSubscriptions} />
                            <Info label="Active" value={stats?.activeSubscriptions} />
                            <Info label="Expired" value={stats?.expiredSubscriptions} />
                        </Section>

                        {/* SUBSCRIPTIONS */}
                        <Section title="Subscriptions">
                            {subscriptions.length === 0 ? (
                                <Empty text="No subscriptions yet" />
                            ) : (
                                <>
                                    {subscriptions.map((sub: any) => (
                                        <div
                                            key={sub._id}
                                            className="col-span-1 rounded-[8px] border border-white/50 p-3! space-y-1!"
                                        >
                                            <p className="font-semibold! text-lg!">
                                                {sub.subcategoryId?.name}
                                            </p>
                                            <p className="text-base text-white">
                                                {sub.categoryId?.name} • {sub.billingType}
                                            </p>
                                            <p className="text-base">
                                                <strong className="font-semibold!">
                                                    Status:{" "}
                                                </strong>
                                                <span
                                                    className={
                                                        sub.status === "active"
                                                            ? "text-green-400"
                                                            : "text-red-400"
                                                    }
                                                >
                                                    {sub.status}
                                                </span>
                                            </p>
                                            <p className="text-base text-white">
                                                <strong className="font-semibold!">
                                                    From:{" "}
                                                </strong>
                                                {sub.startDate.slice(0, 10)} →{" "}
                                                <strong className="font-semibold!">
                                                    To:{" "}
                                                </strong>
                                                {sub.endDate.slice(0, 10)}
                                            </p>
                                        </div>
                                    ))}
                                </>
                            )}
                        </Section>

                        {/* PAYMENTS */}
                        <Section title="Payments">
                            {payments.length === 0 ? (
                                <Empty text="No payments yet" />
                            ) : (
                                <>
                                    {payments.map((p: any) => (
                                        <div
                                            key={p._id}
                                            className="col-span-1 rounded-[8px] border border-white/30 p-3! space-y-1!"
                                        >
                                            <p className="font-semibold! text-lg!">
                                                ₹ {p.amount} ({p.currency})
                                            </p>
                                            <p className="text-base text-white">
                                                <strong className="font-semibold!">
                                                    Status:{" "}
                                                </strong>
                                                {p.status}
                                            </p>
                                            <p className="text-base text-white">
                                                <strong className="font-semibold!">
                                                    Date:{" "}
                                                </strong>
                                                {p.createdAt.slice(0, 10)}
                                            </p>
                                            <p className="text-base text-white">
                                                <strong className="font-semibold!">
                                                    Payment ID:{" "}
                                                </strong>
                                                {p.razorpayPaymentId}
                                            </p>
                                        </div>
                                    ))}
                                </>
                            )}
                        </Section>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
}


function Section({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <div className="space-y-3!">
            <h3 className="text-2xl! font-semibold!">{title}</h3>
            <div className="grid! grid-cols-2! gap-4!">{children}</div>
        </div>
    );
}

function Info({ label, value }: { label: string; value: any }) {
    return (
        <div>
            <p className="text-base text-white/70">{label}:</p>
            <p className="text-lg">{value ?? "-"}</p>
        </div>
    );
}

function Empty({ text }: { text: string }) {
    return <p className="text-base text-white/70">{text}</p>;
}
