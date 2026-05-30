"use client"

import { useMutation, useQuery } from "@tanstack/react-query"
import { paymentsService } from "@/services/payments.service"
import { useEffect, useState } from "react"

/* -------------------------------------------------------------------------- */
/*                                   TYPES                                    */
/* -------------------------------------------------------------------------- */

type StudentPayment = {
    _id: string
    type: string
    amount: number
    gst: number
    currency: string
    status: "paid" | "failed" | "created"
    createdAt: string
    subcategoryItems: {
        _id: string
        subscriptionMode: string
        durationMonths: number
        subcategoryId: {
            _id: string
            name: string
            billingType: string
            type: string
        }
        categoryId: {
            _id: string
            name: string
            slug: string
        }
    }[]
}

type StudentPaymentHistoryResponse = {
    success: boolean
    message: string
    data: {
        payments: StudentPayment[]
    }
}

/* -------------------------------------------------------------------------- */
/*                                   PAGE                                     */
/* -------------------------------------------------------------------------- */

const Payments = () => {
    const [downloadingId, setDownloadingId] = useState<string | null>(null)

    const [toast, setToast] = useState<string | null>(null)

    const showToast = (message: string) => {
        setToast(message)
        setTimeout(() => setToast(null), 3500)
    }

    const { data, isLoading, isError } =
        useQuery<StudentPaymentHistoryResponse>({
            queryKey: ["student-payments"],
            queryFn: async () => {
                const res = await paymentsService.getStudentPaymentHistory()
                return res.data
            },
        })

    const invoiceMutation = useMutation({
        mutationFn: (paymentId: string) =>
            paymentsService.downloadInvoice(paymentId),
        onMutate: (paymentId) => setDownloadingId(paymentId),
        onSuccess: (res, paymentId) => {
            const blob = new Blob([res.data], { type: "application/pdf" })
            const url = window.URL.createObjectURL(blob)
            const a = document.createElement("a")
            a.href = url
            a.download = `invoice_${paymentId}.pdf`
            document.body.appendChild(a)
            a.click()
            a.remove()
            window.URL.revokeObjectURL(url)
        },
        onSettled: () => setDownloadingId(null),
    })

    useEffect(() => {
        if(window?.api?.onDownloadComplete) {
            window.api.onDownloadComplete(() => {
                showToast("Invoice saved successfully!")
            })
        }
    }, [])

    if (isLoading) return <StudentPaymentsSkeleton />

    if (isError || !data?.success) {
        return (
            <section className="p-8">
                <div className="flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4">
                    <span className="text-red-400 text-sm font-medium">
                        Failed to load payment history. Please try again later.
                    </span>
                </div>
            </section>
        )
    }

    const payments = data.data.payments

    const totalPaid = payments
        .filter((p) => p.status === "paid")
        .reduce((sum, p) => sum + p.amount + p.gst, 0)

    const paidCount = payments.filter((p) => p.status === "paid").length
    const failedCount = payments.filter((p) => p.status === "failed").length


    return (
        <>
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,300;12..96,400;12..96,500;12..96,600;12..96,700&family=JetBrains+Mono:wght@400;500&display=swap');

                .payments-root {
                    --purple-50: #F1EFFC;
                    --purple-100: #D0C6F5;
                    --purple-200: #AC99ED;
                    --purple-300: #8B6BE4;
                    --purple-400: #6C38D4;
                    --purple-500: #46228D;
                    --purple-600: #230E52;
                    --purple-deep-50: #DED7F9;
                    --purple-deep-100: #B9AAF3;
                    --purple-deep-200: #977CED;
                    --purple-deep-300: #774AE3;
                    --purple-deep-400: #5426B0;
                    --purple-deep-500: #30136A;
                    --purple-deep-600: #150637;
                    font-family: 'Bricolage Grotesque', sans-serif;
                }

                .payments-root * {
                    box-sizing: border-box;
                }

                /* Stat Cards */
                .stat-card {
                    position: relative;
                    background: linear-gradient(135deg, rgba(108,56,212,0.18) 0%, rgba(70,34,141,0.10) 100%);
                    border: 1px solid rgba(139,107,228,0.22);
                    border-radius: 20px;
                    padding: 24px 28px;
                    overflow: hidden;
                    transition: border-color 0.2s, transform 0.2s;
                }
                .stat-card:hover {
                    border-color: rgba(139,107,228,0.45);
                    transform: translateY(-2px);
                }
                .stat-card::before {
                    content: '';
                    position: absolute;
                    top: -40px; right: -40px;
                    width: 120px; height: 120px;
                    border-radius: 50%;
                    background: radial-gradient(circle, rgba(108,56,212,0.25) 0%, transparent 70%);
                    pointer-events: none;
                }

                /* Table */
                .payments-table {
                    width: 100%;
                    border-collapse: separate;
                    border-spacing: 0;
                }
                .payments-table thead tr th {
                    padding: 14px 18px;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 0.08em;
                    text-transform: uppercase;
                    color: rgba(176,143,240,0.75);
                    background: rgba(108,56,212,0.10);
                    border-bottom: 1px solid rgba(139,107,228,0.18);
                    white-space: nowrap;
                }
                .payments-table thead tr th:first-child { border-radius: 14px 0 0 0; }
                .payments-table thead tr th:last-child  { border-radius: 0 14px 0 0; }

                .payments-table tbody tr {
                    transition: background 0.15s;
                }
                .payments-table tbody tr:hover td {
                    background: rgba(108,56,212,0.09);
                }
                .payments-table tbody tr td {
                    padding: 16px 18px;
                    border-bottom: 1px solid rgba(255,255,255,0.05);
                    vertical-align: middle;
                    font-size: 13.5px;
                    color: rgba(255,255,255,0.85);
                    transition: background 0.15s;
                }
                .payments-table tbody tr:last-child td {
                    border-bottom: none;
                }

                /* Course name */
                .course-name {
                    font-weight: 600;
                    color: #fff;
                    font-size: 13.5px;
                    line-height: 1.3;
                }
                .course-meta {
                    margin-top: 3px;
                    font-size: 11.5px;
                    color: rgba(176,143,240,0.65);
                    font-family: 'JetBrains Mono', monospace;
                    letter-spacing: 0.02em;
                }

                /* Amount */
                .amount-cell {
                    font-family: 'JetBrains Mono', monospace;
                    font-size: 13px;
                    font-weight: 500;
                    color: #fff;
                }
                .gst-cell {
                    font-family: 'JetBrains Mono', monospace;
                    font-size: 12.5px;
                    color: rgba(176,143,240,0.6);
                }

                /* Status badges */
                .badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 5px;
                    padding: 4px 10px;
                    border-radius: 999px;
                    font-size: 11px;
                    font-weight: 600;
                    letter-spacing: 0.05em;
                    text-transform: uppercase;
                    border: 1px solid;
                }
                .badge-paid {
                    background: rgba(74,222,128,0.10);
                    border-color: rgba(74,222,128,0.35);
                    color: #86efac;
                }
                .badge-failed {
                    background: rgba(248,113,113,0.10);
                    border-color: rgba(248,113,113,0.35);
                    color: #fca5a5;
                }
                .badge-created {
                    background: rgba(251,191,36,0.10);
                    border-color: rgba(251,191,36,0.35);
                    color: #fde68a;
                }
                .badge-dot {
                    width: 6px; height: 6px;
                    border-radius: 50%;
                    display: inline-block;
                    flex-shrink: 0;
                }
                .badge-paid .badge-dot    { background: #86efac; }
                .badge-failed .badge-dot  { background: #fca5a5; }
                .badge-created .badge-dot { background: #fde68a; }

                /* Download btn */
                .download-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 6px;
                    padding: 7px 14px;
                    border-radius: 10px;
                    background: linear-gradient(135deg, rgba(108,56,212,0.35), rgba(70,34,141,0.25));
                    border: 1px solid rgba(139,107,228,0.40);
                    color: rgba(209,186,255,0.95);
                    font-size: 12.5px;
                    font-weight: 500;
                    cursor: pointer;
                    transition: all 0.18s;
                    white-space: nowrap;
                    font-family: 'Bricolage Grotesque', sans-serif;
                }
                .download-btn:hover:not(:disabled) {
                    background: linear-gradient(135deg, rgba(108,56,212,0.55), rgba(70,34,141,0.45));
                    border-color: rgba(139,107,228,0.70);
                    color: #fff;
                    transform: translateY(-1px);
                    box-shadow: 0 4px 16px rgba(108,56,212,0.30);
                }
                .download-btn:disabled {
                    opacity: 0.55;
                    cursor: not-allowed;
                }

                /* Sno pill */
                .sno-pill {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    width: 28px; height: 28px;
                    border-radius: 8px;
                    background: rgba(108,56,212,0.20);
                    border: 1px solid rgba(139,107,228,0.20);
                    font-size: 12px;
                    font-weight: 600;
                    color: rgba(176,143,240,0.85);
                    font-family: 'JetBrains Mono', monospace;
                }

                /* Skeleton shimmer */
                @keyframes shimmer {
                    0%   { background-position: -600px 0; }
                    100% { background-position: 600px 0; }
                }
                .shimmer {
                    background: linear-gradient(90deg,
                        rgba(108,56,212,0.08) 25%,
                        rgba(108,56,212,0.18) 50%,
                        rgba(108,56,212,0.08) 75%
                    );
                    background-size: 600px 100%;
                    animation: shimmer 1.5s infinite linear;
                    border-radius: 12px;
                }

                /* Scroll */
                .table-scroll::-webkit-scrollbar { height: 4px; }
                .table-scroll::-webkit-scrollbar-track { background: transparent; }
                .table-scroll::-webkit-scrollbar-thumb {
                    background: rgba(108,56,212,0.35);
                    border-radius: 999px;
                }
            `}</style>

            <section
                className="payments-root"
                style={{ minHeight: "100vh", padding: "40px 40px 60px" }}
            >
                {/* ── HEADER ── */}
                <div style={{ marginBottom: 36 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
                        {/* icon */}
                        <div style={{
                            width: 44, height: 44, borderRadius: 14,
                            background: "linear-gradient(135deg, #6C38D4, #46228D)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            boxShadow: "0 4px 20px rgba(108,56,212,0.45)",
                            flexShrink: 0,
                        }}>
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                <path d="M3 10h18M7 15h2m4 0h4M5 6h14a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V8a2 2 0 012-2z"
                                    stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                        </div>
                        <div>
                            <h1 style={{
                                fontSize: 28, fontWeight: 700, color: "#fff",
                                lineHeight: 1.1, margin: 0, letterSpacing: "-0.02em"
                            }}>
                                My Payments
                            </h1>
                            <p style={{
                                fontSize: 13.5, color: "rgba(176,143,240,0.65)",
                                margin: "4px 0 0", fontWeight: 400
                            }}>
                                Track all your course & subscription transactions
                            </p>
                        </div>
                    </div>
                </div>

                {/* ── STAT CARDS ── */}
                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(3, 1fr)",
                    gap: 16,
                    marginBottom: 32,
                }}>
                    {/* Total Spent */}
                    <div className="stat-card">
                        <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(176,143,240,0.6)", margin: "0 0 10px" }}>
                            Total Spent
                        </p>
                        <p style={{ fontSize: 28, fontWeight: 700, color: "#fff", margin: 0, letterSpacing: "-0.02em", fontFamily: "'JetBrains Mono', monospace" }}>
                            ₹{totalPaid.toLocaleString("en-IN", { minimumFractionDigits: 2 })}
                        </p>
                        <p style={{ fontSize: 12, color: "rgba(176,143,240,0.5)", margin: "6px 0 0" }}>incl. GST</p>
                    </div>

                    {/* Successful */}
                    <div className="stat-card">
                        <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(176,143,240,0.6)", margin: "0 0 10px" }}>
                            Successful
                        </p>
                        <p style={{ fontSize: 28, fontWeight: 700, color: "#86efac", margin: 0, letterSpacing: "-0.02em", fontFamily: "'JetBrains Mono', monospace" }}>
                            {paidCount}
                        </p>
                        <p style={{ fontSize: 12, color: "rgba(176,143,240,0.5)", margin: "6px 0 0" }}>payments completed</p>
                    </div>

                    {/* Failed */}
                    <div className="stat-card">
                        <p style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "rgba(176,143,240,0.6)", margin: "0 0 10px" }}>
                            Failed
                        </p>
                        <p style={{ fontSize: 28, fontWeight: 700, color: failedCount > 0 ? "#fca5a5" : "rgba(255,255,255,0.35)", margin: 0, letterSpacing: "-0.02em", fontFamily: "'JetBrains Mono', monospace" }}>
                            {failedCount}
                        </p>
                        <p style={{ fontSize: 12, color: "rgba(176,143,240,0.5)", margin: "6px 0 0" }}>transactions failed</p>
                    </div>
                </div>

                {/* ── TABLE ── */}
                <div style={{
                    background: "linear-gradient(160deg, rgba(108,56,212,0.10) 0%, rgba(35,14,82,0.18) 100%)",
                    border: "1px solid rgba(139,107,228,0.18)",
                    borderRadius: 20,
                    overflow: "hidden",
                }}>
                    <div className="table-scroll" style={{ overflowX: "auto" }}>
                        <table className="payments-table">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Course / Bundle</th>
                                    <th>Category</th>
                                    <th>Amount</th>
                                    <th>GST</th>
                                    <th>Status</th>
                                    <th>Date</th>
                                    <th>Invoice</th>
                                </tr>
                            </thead>

                            <tbody>
                                {payments.length === 0 && (
                                    <tr>
                                        <td colSpan={8} style={{ textAlign: "center", padding: "56px 24px" }}>
                                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
                                                <div style={{
                                                    width: 52, height: 52, borderRadius: 16,
                                                    background: "rgba(108,56,212,0.15)",
                                                    border: "1px solid rgba(139,107,228,0.20)",
                                                    display: "flex", alignItems: "center", justifyContent: "center"
                                                }}>
                                                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
                                                        <path d="M9 14h6m-3-3v6M19 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2z"
                                                            stroke="rgba(176,143,240,0.5)" strokeWidth="1.6" strokeLinecap="round" />
                                                    </svg>
                                                </div>
                                                <p style={{ fontSize: 14, color: "rgba(176,143,240,0.5)", margin: 0 }}>
                                                    No payments yet
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                )}

                                {payments.map((payment, idx) => {
                                    const item = payment.subcategoryItems?.[0]
                                    const isDownloading = downloadingId === payment._id

                                    return (
                                        <tr key={payment._id} className="text-center">
                                            <td>
                                                <span className="sno-pill">{idx + 1}</span>
                                            </td>

                                            <td>
                                                <div className="course-name">
                                                    {item?.subcategoryId?.name ?? "—"}
                                                </div>
                                                <div className="course-meta">
                                                    {item?.subscriptionMode}
                                                </div>
                                            </td>

                                            <td style={{ color: "rgba(209,186,255,0.70)", fontSize: 13 }}>
                                                {item?.categoryId?.name ?? "—"}
                                            </td>

                                            <td>
                                                <span className="amount-cell">
                                                    ₹{payment.amount.toFixed(2)}
                                                </span>
                                            </td>

                                            <td>
                                                <span className="gst-cell">
                                                    ₹{payment.gst.toFixed(2)}
                                                </span>
                                            </td>

                                            <td>
                                                <StudentPaymentStatusBadge status={payment.status} />
                                            </td>

                                            <td style={{ color: "rgba(255,255,255,0.50)", fontSize: 12.5, fontFamily: "'JetBrains Mono', monospace", whiteSpace: "nowrap" }}>
                                                {new Date(payment.createdAt).toLocaleDateString("en-IN", {
                                                    day: "2-digit", month: "short", year: "numeric"
                                                })}
                                            </td>

                                            <td>
                                                {payment.status === "paid" ? (
                                                    <button
                                                        className="download-btn"
                                                        onClick={() => invoiceMutation.mutate(payment._id)}
                                                        disabled={isDownloading}
                                                    >
                                                        {isDownloading ? (
                                                            <>
                                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none"
                                                                    style={{ animation: "spin 1s linear infinite" }}>
                                                                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2.5" strokeDasharray="32" strokeDashoffset="10" />
                                                                </svg>
                                                                Downloading…
                                                            </>
                                                        ) : (
                                                            <>
                                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                                                                    <path d="M12 4v10m0 0l-3-3m3 3l3-3M4 17v1a2 2 0 002 2h12a2 2 0 002-2v-1"
                                                                        stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                                </svg>
                                                                Invoice
                                                            </>
                                                        )}
                                                    </button>
                                                ) : (
                                                    <span style={{ color: "rgba(255,255,255,0.22)", fontSize: 16 }}>—</span>
                                                )}
                                            </td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>

                    {/* Table footer */}
                    {payments.length > 0 && (
                        <div style={{
                            padding: "14px 22px",
                            borderTop: "1px solid rgba(139,107,228,0.12)",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}>
                            <span style={{ fontSize: 12, color: "rgba(176,143,240,0.50)", fontFamily: "'JetBrains Mono', monospace" }}>
                                {payments.length} transaction{payments.length !== 1 ? "s" : ""}
                            </span>
                            <span style={{ fontSize: 12, color: "rgba(176,143,240,0.40)" }}>
                                All amounts in INR (₹)
                            </span>
                        </div>
                    )}
                </div>
            </section>

            <style>{`
                @keyframes spin {
                    from { transform: rotate(0deg); }
                    to   { transform: rotate(360deg); }
                }
            `}</style>


            {toast && (
                <div style={{
                    position: "fixed",
                    bottom: 28,
                    right: 28,
                    zIndex: 9999,
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "13px 18px",
                    borderRadius: 14,
                    background: "linear-gradient(135deg, rgba(70,34,141,0.95), rgba(35,14,82,0.98))",
                    border: "1px solid rgba(139,107,228,0.45)",
                    boxShadow: "0 8px 32px rgba(108,56,212,0.40)",
                    color: "#fff",
                    fontSize: 13.5,
                    fontWeight: 500,
                }}>
                    <div style={{
                        width: 24, height: 24, borderRadius: 8,
                        background: "rgba(74,222,128,0.15)",
                        border: "1px solid rgba(74,222,128,0.35)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none">
                            <path d="M5 13l4 4L19 7" stroke="#86efac" strokeWidth="2.5"
                                strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </div>
                    {toast}
                </div>
            )}
        </>
    )
}

/* -------------------------------------------------------------------------- */
/*                               UI HELPERS                                   */
/* -------------------------------------------------------------------------- */

function StudentPaymentStatusBadge({
    status,
}: {
    status: "paid" | "failed" | "created"
}) {
    return (
        <span className={`badge badge-${status}`}>
            <span className="badge-dot" />
            {status === "created" ? "Pending" : status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
    )
}

function StudentPaymentsSkeleton() {
    return (
        <section style={{ padding: "40px", fontFamily: "'Bricolage Grotesque', sans-serif" }}>
            <style>{`@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,700&display=swap');`}</style>
            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 36 }}>
                <div className="shimmer" style={{ width: 44, height: 44, borderRadius: 14 }} />
                <div>
                    <div className="shimmer" style={{ width: 180, height: 26, borderRadius: 8, marginBottom: 8 }} />
                    <div className="shimmer" style={{ width: 260, height: 14, borderRadius: 6 }} />
                </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 16, marginBottom: 32 }}>
                {[0, 1, 2].map((i) => (
                    <div key={i} className="shimmer" style={{ height: 100, borderRadius: 20 }} />
                ))}
            </div>
            <div className="shimmer" style={{ height: 340, borderRadius: 20 }} />
        </section>
    )
}

export default Payments