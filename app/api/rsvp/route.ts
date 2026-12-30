import { z } from "zod";
import type { Rsvp } from "@/generated/prisma/client";
import { sendRsvpConfirmation } from "@/lib/email";
import { getPrismaClient } from "@/lib/prisma";

const rsvpSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.email().max(254).transform((email) => email.toLowerCase()),
  attendance: z.enum(["ACCEPTED", "DECLINED"]),
  guestCount: z.number().int().min(1).max(8),
  notes: z.string().trim().max(1200).default(""),
});

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) {
    return Response.json(
      { error: "Online RSVP is not set up yet. Please contact the hosts directly." },
      { status: 503 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json({ error: "Please check your RSVP details and try again." }, { status: 400 });
    }
    console.error("Could not read RSVP submission.", error);
    return Response.json({ error: "We could not read your RSVP. Please try again." }, { status: 400 });
  }

  const parsedInput = rsvpSchema.safeParse(body);
  if (!parsedInput.success) {
    return Response.json({ error: "Please check your RSVP details and try again." }, { status: 400 });
  }
  const input = parsedInput.data;

  let rsvp: Rsvp;
  try {
    rsvp = await getPrismaClient().rsvp.create({
      data: {
        ...input,
        guestCount: input.attendance === "ACCEPTED" ? input.guestCount : 0,
      },
    });
  } catch (error) {
    console.error("Could not save an RSVP.", error);
    return Response.json(
      { error: "We could not save your RSVP right now. Please try again or contact the hosts." },
      { status: 503 },
    );
  }

  try {
    await sendRsvpConfirmation(rsvp);
  } catch (error) {
    console.error("RSVP was saved, but its confirmation email could not be sent.", error);
    try {
      await getPrismaClient().rsvp.update({
        where: { id: rsvp.id },
        data: { confirmationEmail: "FAILED" },
      });
    } catch (updateError) {
      console.error("Could not record the failed RSVP confirmation email.", updateError);
    }

    return Response.json(
      {
        emailSent: false,
        message:
          "Your RSVP is saved, but we couldn't send the confirmation email. The hosts can see your response.",
      },
      { status: 201 },
    );
  }

  try {
    await getPrismaClient().rsvp.update({
      where: { id: rsvp.id },
      data: { confirmationEmail: "SENT" },
    });
  } catch (error) {
    console.error("Confirmation email was sent, but its status could not be saved.", error);
    return Response.json(
      { emailSent: true, message: "Your RSVP is saved and its confirmation email was sent." },
      { status: 201 },
    );
  }

  return Response.json(
    { emailSent: true, message: "Your RSVP is saved. A confirmation email is on its way." },
    { status: 201 },
  );
}
