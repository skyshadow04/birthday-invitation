import { NextResponse } from "next/server";
import { z } from "zod";
import {
  adminCookieName,
  adminSessionDurationSeconds,
  createAdminSession,
  isAdminConfigured,
  verifyAdminPassword,
} from "@/lib/admin-session";

const loginSchema = z.object({ password: z.string().min(1).max(256) });

export async function POST(request: Request) {
  if (!isAdminConfigured()) {
    return Response.json(
      { error: "Admin login is not configured. Add ADMIN_PASSWORD and ADMIN_SESSION_SECRET." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (!(error instanceof SyntaxError)) {
      console.error("Could not read admin sign-in request.", error);
    }
    return Response.json({ error: "Enter the admin password." }, { status: 400 });
  }

  const parsedInput = loginSchema.safeParse(body);
  if (!parsedInput.success) {
    return Response.json({ error: "Enter the admin password." }, { status: 400 });
  }

  if (!verifyAdminPassword(parsedInput.data.password)) {
    return Response.json({ error: "That password is not correct." }, { status: 401 });
  }

  const response = NextResponse.json({ message: "Signed in." });
  response.cookies.set(adminCookieName, createAdminSession(), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: adminSessionDurationSeconds,
  });

  return response;
}
