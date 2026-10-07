import { randomUUID } from "node:crypto";

type ErrorCode = "INVALID_REQUEST" | "NOT_FOUND" | "INTERNAL_ERROR";

export function apiError(status: number, code: ErrorCode, message: string, details?: { field: string; reason: string }[]) {
  return Response.json(
    { error: { code, message, ...(details ? { details } : {}) }, requestId: `req_${randomUUID()}` },
    { status },
  );
}
