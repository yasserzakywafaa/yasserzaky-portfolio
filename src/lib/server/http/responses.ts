import { NextResponse } from "next/server";

export const jsonOk = <T>(data: T, init?: ResponseInit): NextResponse =>
  NextResponse.json(data, { status: 200, ...init });

export const jsonCreated = <T>(data: T, init?: ResponseInit): NextResponse =>
  NextResponse.json(data, { status: 201, ...init });

export const jsonError = (
  message: string,
  status = 400,
  details?: unknown,
): NextResponse =>
  NextResponse.json(
    {
      error: message,
      // client-core `createAxiosErrorHandler` reads `message`
      message,
      ...(details !== undefined ? { details } : {}),
    },
    { status },
  );
