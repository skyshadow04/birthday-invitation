import { cookies } from "next/headers";
import type { Rsvp } from "@/generated/prisma/client";
import { adminCookieName, isValidAdminSession } from "@/lib/admin-session";
import { sendRsvpConfirmation } from "@/lib/email";
import { getPrismaClient } from "@/lib/prisma";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const cookieStore = await cookies();
  if (!isValidAdminSession(cookieStore.get(adminCookieName)?.value)) {
    return Response.json({ error: "Please sign in again." }, { status: 401 });
  }

  if (!process.env.DATABASE_URL) {
    return Response.json({ error: "The RSVP database is not configured." }, { status: 503 });
  }

  const { id } = await context.params;
  const prisma = getPrismaClient();
  let rsvp: Rsvp | null;
  try {
    rsvp = await prisma.rsvp.findUnique({ where: { id } });
  } catch (error) {
    console.error("Could not load RSVP for confirmation resend.", error);
    return Response.json({ error: "Could not load this RSVP. Please try again." }, { status: 503 });
  }

  if (!rsvp) {
    return Response.json({ error: "RSVP not found." }, { status: 404 });
  }

  try {
    await sendRsvpConfirmation(rsvp);
  } catch (error) {
    console.error("Could not resend RSVP confirmation.", error);
    try {
      await prisma.rsvp.update({
        where: { id },
        data: { confirmationEmail: "FAILED" },
      });
    } catch (updateError) {
      console.error("Could not record the failed RSVP email resend.", updateError);
    }

    return Response.json(
      { error: "The confirmation email could not be sent. Check the email setup and try again." },
      { status: 502 },
    );
  }

  try {
    await prisma.rsvp.update({
      where: { id },
      data: { confirmationEmail: "SENT" },
    });
  } catch (error) {
    console.error("Confirmation email was sent, but its status could not be saved.", error);
    return Response.json({
      emailSent: true,
      message: `Confirmation email sent to ${rsvp.email}, but the dashboard status could not be updated.`,
    });
  }

  return Response.json({ emailSent: true, message: `Confirmation email sent to ${rsvp.email}.` });
}
