import { NextRequest } from "next/server";
import { z } from "zod";

import { sendContactEmails } from "@/src/lib/server/email/contactService";
import { jsonError, jsonOk } from "@/src/lib/server/http/responses";

export const runtime = "nodejs";

const bodySchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  subject: z.string().min(1),
  message: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = bodySchema.parse(await request.json());
    await sendContactEmails(body);
    return jsonOk({ success: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return jsonError("Invalid request body", 400, error.issues);
    }
    console.error("contact-support failed", error);
    return jsonError(
      error instanceof Error ? error.message : "Failed to send email",
      500,
    );
  }
}
