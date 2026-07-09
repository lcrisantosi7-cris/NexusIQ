/**
 * Shared API Types
 *
 * Tipos utilizados en toda la API para mantener respuestas consistentes.
 */

// ─── API Response Envelope ────────────────────────────────────────────────────

export interface ApiResponse<T = unknown> {
    success: true;
    data: T;
    meta?: PaginationMeta;
    message?: string;
}

export interface ApiErrorResponse {
    success: false;
    error: {
        code: string;
        message: string;
        details?: unknown;
        requestId?: string;
    };
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PaginationMeta {
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
}

export interface PaginationQuery {
    page?: number;
    pageSize?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
}

// ─── Common Types ─────────────────────────────────────────────────────────────

export type ID = string;
export type Timestamp = string; // ISO 8601

export interface BaseDocument {
    id: ID;
    createdAt: Timestamp;
    updatedAt: Timestamp;
}
