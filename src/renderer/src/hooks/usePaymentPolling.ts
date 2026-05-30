"use client"

import { useRef, useEffect } from "react"
import { paymentsService } from "@/services/payments.service"
import { toast } from "sonner"
import { useNavigate } from "react-router"

const POLL_INTERVAL = 5000
const MAX_DURATION = 5 * 60 * 1000

export function usePaymentPolling() {
  const navigate = useNavigate()
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current)
      }
    }
  }, [])

  const startPolling = (orderId: string) => {
    const startTime = Date.now()

    pollTimerRef.current = setInterval(async () => {
      try {
        const res = await paymentsService.getOrderStatus(orderId)

        const status = res.data?.data?.payment?.status

        if (["paid", "PAID"].includes(status)) {
          clearInterval(pollTimerRef.current!)
          toast.success("Payment successful 🎉")

          navigate("/checkout/success")
        }

        if (Date.now() - startTime > MAX_DURATION) {
          clearInterval(pollTimerRef.current!)

          toast.warning(
            "Payment verification taking longer than expected."
          )
        }
      } catch {
        // silent retry
      }
    }, POLL_INTERVAL)
  }

  return { startPolling }
}