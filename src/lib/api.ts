import { NextResponse } from "next/server";

export function ok<T>(data: T, status = 200) {
  return NextResponse.json({ ok: true, data }, { status });
}

export function fail(error: string, status = 400, meta?: Record<string, unknown>) {
  return NextResponse.json({ ok: false, error, ...(meta ?? {}) }, { status });
}
