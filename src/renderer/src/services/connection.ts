import api from "@/lib/axios";

import type {
    SendRequestResponse,
    RespondRequestResponse,
    SentRequestsResponse,
    PendingRequestsResponse,
    MyConnectionsResponse,
    WithdrawResponse,
    RemoveConnectionResponse,
} from "@/types/connection";

export type RespondAction = "accepted" | "rejected";

export interface PaginationParams {
    page?: number;
    limit?: number;
}

export const connectionService = {
    /** POST /api/connection/request */
    sendRequest: (recipientId: string) =>
        api.post<SendRequestResponse>("/api/connection/request", { recipientId }),

    /** POST /api/connection/respond/:connectionId */
    respondRequest: (connectionId: string, action: RespondAction) =>
        api.post<RespondRequestResponse>(
            `/api/connection/respond/${connectionId}`,
            { action }
        ),

    /** GET /api/connection/sent */
    getSentRequests: ({ page = 1, limit = 25 }: PaginationParams = {}) =>
        api.get<SentRequestsResponse>("/api/connection/sent", {
            params: { page, limit },
        }),

    /** GET /api/connection/pending */
    getPendingRequests: ({ page = 1, limit = 25 }: PaginationParams = {}) =>
        api.get<PendingRequestsResponse>("/api/connection/pending", {
            params: { page, limit },
        }),

    /** GET /api/connection/my */
    getMyConnections: ({ page = 1, limit = 25 }: PaginationParams = {}) =>
        api.get<MyConnectionsResponse>("/api/connection/my", {
            params: { page, limit },
        }),

    /** DELETE /api/connection/withdraw/:connectionId */
    withdrawRequest: (connectionId: string) =>
        api.delete<WithdrawResponse>(`/api/connection/withdraw/${connectionId}`),

    /** DELETE /api/connection/remove/:userId */
    removeConnection: (userId: string) =>
        api.delete<RemoveConnectionResponse>(`/api/connection/remove/${userId}`),
};