/**
 * Response Utility
 *
 * Helpers para construir respuestas API consistentes.
 * Uso: res.status(200).json(ok(data)) o res.status(201).json(created(data))
 */

import { type ApiResponse, type PaginationMeta } from '../types/api.types';

export function ok<T>(data: T, message?: string): ApiResponse<T> {
    return { success: true, data, ...(message && { message }) };
}

export function paginated<T>(
    data: T[],
    meta: PaginationMeta,
): ApiResponse<T[]> {
    return { success: true, data, meta };
}

export function buildPaginationMeta(
    total: number,
    page: number,
    pageSize: number,
): PaginationMeta {
    const totalPages = Math.ceil(total / pageSize);
    return {
        total,
        page,
        pageSize,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
    };
}
