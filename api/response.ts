import type { AxiosResponse } from "axios";
import { z } from "zod";

const EmptyBodySchema = z.union([z.literal(""), z.null(), z.undefined()]);

/** A 204 response has no DTO: validate that no payload was returned. */
export function parseNoContent(response: AxiosResponse<unknown>): void {
  if (response.status !== 204) {
    throw new Error("Expected HTTP 204 No Content");
  }
  EmptyBodySchema.parse(response.data);
}

export const ValidationIssueSchema = z.object({
  loc: z.array(z.union([z.string(), z.number().int()])),
  msg: z.string(),
  type: z.string(),
});

const FastApiErrorSchema = z.object({
  detail: z.union([z.string(), z.array(ValidationIssueSchema)]),
  datestamp: z.string().optional(),
});

export const ApiErrorSchema = z.object({
  detail: z.string(),
  datestamp: z.string().optional(),
  issues: z.array(ValidationIssueSchema).optional(),
});

export type ApiError = z.infer<typeof ApiErrorSchema>;

/** Normalize FastAPI/handler error bodies without destroying AxiosError/status. */
export function parseApiError(raw: unknown, status: number): ApiError {
  const parsed = FastApiErrorSchema.safeParse(raw);
  if (!parsed.success) {
    return { detail: `Request failed (HTTP ${status}).` };
  }

  const { detail, datestamp } = parsed.data;
  if (typeof detail === "string") {
    return { detail, datestamp };
  }

  // Do not retain request input or context from validation errors.
  return {
    detail: detail.map((issue) => issue.msg).join("; ") || "Invalid request.",
    issues: detail,
    datestamp,
  };
}
