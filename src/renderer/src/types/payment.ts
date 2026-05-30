// payments.types.ts

// ─── Subcategory item shapes ──────────────────────────────────────────────────

export type OnlineSubcategoryItem = {
    subcategoryId: string;
    learningMode: "ONLINE";
    months?: number; // required for MONTHLY, omit for FULL
};

export type OfflineSubcategoryItem = {
    subcategoryId: string;
    learningMode: "OFFLINE";
    locationId: string;
    batchId: string;
    seatNumber: string; // e.g. "A1"
    months?: number;    // required for MONTHLY, omit for FULL
};

export type SubcategoryItem = OnlineSubcategoryItem | OfflineSubcategoryItem;

// ─── Legacy payloads (old cart flow — keep for cart.tsx compat) ───────────────

export type MonthlySameMonthsPayload = {
    subscriptionMode: "MONTHLY";
    subcategories: string[];
    selectedMonths: number;
};

export type MonthlyDifferentMonthsPayload = {
    subscriptionMode: "MONTHLY";
    subcategories: {
        subcategoryId: string;
        months: number;
    }[];
};

export type FullBundlePayload = {
    subscriptionMode: "FULL";
    subcategories: string[]; // always one bundle id
};

// ─── New enrollment funnel payloads ──────────────────────────────────────────

export type EnrollmentMonthlyPayload = {
    subscriptionMode: "MONTHLY";
    subcategories: SubcategoryItem[];
};

export type EnrollmentFullPayload = {
    subscriptionMode: "FULL";
    subcategories: SubcategoryItem[];
};

export type EnrollmentPayload = EnrollmentMonthlyPayload | EnrollmentFullPayload;

// ─── Union ────────────────────────────────────────────────────────────────────

export type CreateSubscriptionPayload =
    | MonthlySameMonthsPayload
    | MonthlyDifferentMonthsPayload
    | FullBundlePayload
    | EnrollmentPayload;

// ─── Response ─────────────────────────────────────────────────────────────────

export type CreateSubscriptionOrderResponse = {
    success: true;
    paymentId: string;
    razorpayOrderId: string;
    checkoutLink: string;
    amount: string;
    currency: string;
};