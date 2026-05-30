/* -------------------------------------------------------------------------- */
/*                               USER TYPE                                    */
/* -------------------------------------------------------------------------- */

export interface PaymentUser {
  _id: string
  name: string
  email: string
  phoneNumber: string
}

/* -------------------------------------------------------------------------- */
/*                          CATEGORY / SUBCATEGORY                             */
/* -------------------------------------------------------------------------- */

export interface PaymentCategory {
  _id: string
  name: string
  slug: string
}

export interface PaymentSubcategory {
  _id: string
  name: string
}

/* -------------------------------------------------------------------------- */
/*                               PRICING                                      */
/* -------------------------------------------------------------------------- */

export interface PaymentPricing {
  baseAmount: number
  gstAmount: number
  totalPrice: number
  gstPercent: number
  currency: string
}

/* -------------------------------------------------------------------------- */
/*                           SUBSCRIPTION ITEM                                 */
/* -------------------------------------------------------------------------- */

export interface PaymentSubcategoryItem {
  _id: string
  subcategoryId: PaymentSubcategory
  categoryId: PaymentCategory
  subscriptionMode: "MONTHLY" | "FULL"
  durationMonths: number
  pricing: PaymentPricing
}

/* -------------------------------------------------------------------------- */
/*                               PAYMENT                                      */
/* -------------------------------------------------------------------------- */

export interface Payment {
  _id: string
  user: PaymentUser
  type: "subscription"
  subcategoryItems: PaymentSubcategoryItem[]
  isBulk: boolean
  amount: number
  gst: number
  currency: string
  status: "created" | "paid" | "failed"
  createdAt: string
  updatedAt: string

  razorpayOrderId?: string
  razorpayPaymentId?: string
  razorpayPaymentLinkId?: string
  razorpaySignature?: string
  paymentMethod?: "razorpay" | "razorpay_link"
}

/* -------------------------------------------------------------------------- */
/*                              PAGINATION                                    */
/* -------------------------------------------------------------------------- */

export interface PaymentPagination {
  total: number
  page: number
  limit: number
  totalPages: number
}

/* -------------------------------------------------------------------------- */
/*                             API RESPONSE                                    */
/* -------------------------------------------------------------------------- */

export interface PaymentHistoryResponse {
  success: boolean
  message: string
  data: Payment[]
  pagination: PaymentPagination
}
