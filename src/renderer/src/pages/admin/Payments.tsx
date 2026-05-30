"use client"

import { useState } from "react"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { adminPaymentService } from "@/services/admin.service"
import { PaymentHistoryResponse, Payment } from "@/types/admin.payment"
import ViewPaymentDialog from "@/components/admin/payments/ViewPaymentDialog"


function PaymentStatusBadge({
    status,
}: {
    status: "created" | "paid" | "failed"
}) {
    const styles =
        status === "paid"
            ? "bg-green-600/20 border-green-500 text-green-300"
            : status === "failed"
                ? "bg-red-600/20 border-red-500 text-red-300"
                : "bg-yellow-600/20 border-yellow-500 text-yellow-300"

    return (
        <span
            className={`px-2 py-1 rounded-[8px] text-xs font-medium border ${styles}`}
        >
            {status.toUpperCase()}
        </span>
    )
}


function PageSkeleton() {
    return (
        <section className="p-6 space-y-4!">
            <div className="h-8 w-48 bg-white/10 rounded-[8px]" />
            <div className="h-64 bg-white/10 rounded-[8px]" />
        </section>
    )
}



/* -------------------------------------------------------------------------- */

const Payments = () => {
    const [page, setPage] = useState(1)
    const limit = 15

    const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null)

    const { data, isLoading, isError } =
        useQuery<PaymentHistoryResponse>({
            queryKey: ["admin-payments", page, limit],
            queryFn: async () => {
                const res = await adminPaymentService.getPaymentHistory(page, limit)
                return res.data
            },
            placeholderData: keepPreviousData,
        })

    if (isLoading) return <PageSkeleton />

    if (isError || !data?.success) {
        return (
            <section className="p-6">
                <p className="text-red-400">Failed to load payment history</p>
            </section>
        )
    }

    const { data: payments, pagination } = data

    return (
        <section className="w-full p-6 space-y-6!">
            <h1 className="text-3xl font-semibold">Payments</h1>

            <div className="border border-white/10 rounded-[8px] overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-white/5 text-sm">
                        <tr>
                            <th className="px-4 py-3">S.No</th>
                            <th className="px-4 py-3">User</th>
                            <th className="px-4 py-3">Email</th>
                            <th className="px-4 py-3">Type</th>
                            <th className="px-4 py-3">Amount</th>
                            <th className="px-4 py-3">GST</th>
                            <th className="px-4 py-3">Status</th>
                            <th className="px-4 py-3">Date</th>
                            <th className="px-4 py-3">Action</th>
                        </tr>
                    </thead>

                    <tbody>
                        {payments.map((payment, idx) => (
                            <tr
                                key={payment._id}
                                className="border-t border-white/5 text-sm hover:bg-white/5 transition"
                            >
                                <td className="px-4 py-3 font-medium">
                                    {idx + 1 + (page - 1) * limit}
                                </td>

                                <td className="px-4 py-3 font-medium">
                                    {payment.user?.name ?? "-"}
                                </td>

                                <td className="px-4 py-3 text-white/70">
                                    {payment.user?.email ?? "-"}
                                </td>

                                <td className="px-4 py-3 capitalize">
                                    {payment.type}
                                </td>

                                <td className="px-4 py-3">
                                    ₹{payment.amount.toFixed(2)}
                                </td>

                                <td className="px-4 py-3 text-white/70">
                                    ₹{payment.gst.toFixed(2)}
                                </td>

                                <td className="px-4 py-3">
                                    <PaymentStatusBadge status={payment.status} />
                                </td>

                                <td className="px-4 py-3 text-white/60">
                                    {new Date(payment.createdAt).toLocaleDateString()}
                                </td>

                                <td className="px-4 py-3">
                                    <button
                                        onClick={() => setSelectedPayment(payment)}
                                        className="text-violet-400 hover:underline text-sm"
                                    >
                                        View details
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="flex justify-end items-center gap-3">
                <button
                    className="px-3 py-1 border border-white/10 rounded-[8px] disabled:opacity-40"
                    disabled={page === 1}
                    onClick={() => setPage(p => p - 1)}
                >
                    Prev
                </button>

                <span className="text-sm text-white/60">
                    Page {pagination.page} of {pagination.totalPages}
                </span>

                <button
                    className="px-3 py-1 border border-white/10 rounded-[8px] disabled:opacity-40"
                    disabled={page === pagination.totalPages}
                    onClick={() => setPage(p => p + 1)}
                >
                    Next
                </button>
            </div>

            {/* Dialog */}
            <ViewPaymentDialog
                open={!!selectedPayment}
                payment={selectedPayment}
                onClose={() => setSelectedPayment(null)}
            />
        </section>
    )
}

export default Payments
