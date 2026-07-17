import { NextRequest } from "next/server";
import { z } from "zod";

import { AuthError } from "@/src/lib/server/auth/requireUser";
import { requireRole } from "@/src/lib/server/auth/requireRole";
import { requireUser } from "@/src/lib/server/auth/requireUser";
import { jsonCreated, jsonError, jsonOk } from "@/src/lib/server/http/responses";
import {
  createAdminUser,
  listUsersPaginated,
} from "@/src/lib/server/services/adminUsersService";
import { UserRole } from "@/src/lib/server/types/user";

export const runtime = "nodejs";

const createSchema = z.object({
  firstName: z.string().min(1),
  lastName: z.string().optional(),
  email: z.string().email(),
  role: z.nativeEnum(UserRole).optional(),
});

export async function GET(request: NextRequest) {
  try {
    const actor = await requireUser(request);
    requireRole(actor);

    const { searchParams } = new URL(request.url);
    const pageNumber = Number(searchParams.get("pageNumber") ?? 1);
    const pageSize = Number(searchParams.get("pageSize") ?? 10);

    const data = await listUsersPaginated(
      Number.isFinite(pageNumber) && pageNumber > 0 ? pageNumber : 1,
      Number.isFinite(pageSize) && pageSize > 0 ? pageSize : 10,
    );

    return jsonOk(data);
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    console.error("admin users list failed", error);
    return jsonError("Failed to fetch users", 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const actor = await requireUser(request);
    requireRole(actor);

    const body = createSchema.parse(await request.json());
    const user = await createAdminUser(body);
    return jsonCreated({ message: "User created successfully", user });
  } catch (error) {
    if (error instanceof AuthError) {
      return jsonError(error.message, error.status);
    }
    if (error instanceof z.ZodError) {
      return jsonError("Invalid request body", 400, error.issues);
    }
    const message =
      error instanceof Error ? error.message : "Failed to create user";
    if (message.includes("already exists")) {
      return jsonError(message, 409);
    }
    console.error("admin create user failed", error);
    return jsonError("Failed to create user", 500);
  }
}
