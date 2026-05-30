export interface ConnectionUser {
    _id: string;
    name: string;
    email: string;
    avatar: string | null;
    headline?: string;
}

export interface Connection {
    _id: string;
    requester: string | ConnectionUser;
    recipient: string | ConnectionUser;
    status: "pending" | "accepted" | "rejected";
    createdAt: string;
    updatedAt: string;
}

export interface MyConnection {
    _id: string;
    user: ConnectionUser;
    status: "accepted";
    createdAt: string;
    updatedAt: string;
}

export interface PaginationMeta {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}

// ── Response shapes ───────────────────────────────────────────────────────────

export interface SendRequestResponse {
    success: boolean;
    message: string;
    data: Connection;
}

export interface RespondRequestResponse {
    success: boolean;
    message: string;
}

export interface SentRequestsResponse {
    success: boolean;
    meta: PaginationMeta;
    data: (Connection & { recipient: ConnectionUser })[];
}

export interface PendingRequestsResponse {
    success: boolean;
    meta: PaginationMeta;
    data: (Connection & { requester: ConnectionUser })[];
}

export interface MyConnectionsResponse {
    success: boolean;
    meta: PaginationMeta;
    data: MyConnection[];
}

export interface WithdrawResponse {
    success: boolean;
    message: string;
}

export interface RemoveConnectionResponse {
    success: boolean;
    message: string;
}