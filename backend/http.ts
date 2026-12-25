import { ZodError } from "zod";
import { ConfigError } from "./env.ts";

export class AppError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "AppError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export function jsonOk(data: unknown, status: number = 200, extraHeaders?: HeadersInit): Response {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  return new Response(JSON.stringify(data), { status, headers });
}

export function jsonError(
  status: number,
  code: string,
  message: string,
  details?: unknown,
  extraHeaders?: HeadersInit,
): Response {
  const headers = new Headers(extraHeaders);
  headers.set("content-type", "application/json; charset=utf-8");
  headers.set("cache-control", "no-store");
  const body = details === undefined ? { error: { code, message } } : { error: { code, message, details } };
  return new Response(JSON.stringify(body), { status, headers });
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new AppError(400, "INVALID_JSON", "Request body must be valid JSON");
  }
}

export async function readOptionalJsonBody(request: Request): Promise<unknown> {
  let raw: string;
  try {
    raw = await request.text();
  } catch {
    throw new AppError(400, "INVALID_JSON", "Could not read request body");
  }
  if (!raw.trim()) {
    return {};
  }
  try {
    return JSON.parse(raw) as unknown;
  } catch {
    throw new AppError(400, "INVALID_JSON", "Request body must be valid JSON");
  }
}

export function isUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function requireUuid(value: string, label: string = "id"): string {
  if (!isUuid(value)) {
    throw new AppError(400, "INVALID_ID", `Invalid UUID for ${label}`);
  }
  return value.toLowerCase();
}

export function mapErrorToResponse(error: unknown, extraHeaders?: HeadersInit): Response {
  if (error instanceof AppError) {
    return jsonError(error.status, error.code, error.message, error.details, extraHeaders);
  }
  if (error instanceof ZodError) {
    return jsonError(
      400,
      "VALIDATION_ERROR",
      "Request validation failed",
      error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
      extraHeaders,
    );
  }
  if (error instanceof ConfigError) {
    return jsonError(503, error.code, error.message, undefined, extraHeaders);
  }
  if (error instanceof RangeError) {
    return jsonError(400, "OUT_OF_RANGE", error.message, undefined, extraHeaders);
  }
  return jsonError(500, "INTERNAL_ERROR", "An unexpected server error occurred", undefined, extraHeaders);
}

export function withCookies(cookies: string[]): Headers {
  const headers = new Headers();
  for (const cookie of cookies) {
    headers.append("set-cookie", cookie);
  }
  return headers;
}
