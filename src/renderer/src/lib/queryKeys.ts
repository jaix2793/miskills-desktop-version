// lib/queryKeys.ts  (add to your existing file or create)

export const CONNECTION_KEYS = {
    all:     ["connections"]                    as const,
    sent:    ["connections", "sent"]            as const,
    pending: ["connections", "pending"]         as const,
    my:      ["connections", "my"]              as const,
    // per-page variants if you need them:
    sentPage:    (p: number) => ["connections", "sent",    p] as const,
    pendingPage: (p: number) => ["connections", "pending", p] as const,
    myPage:      (p: number) => ["connections", "my",      p] as const,
} as const;