import nodemailer from "nodemailer";
import type { Attendance, Rsvp } from "@/generated/prisma/client";
import { emailEventValue, eventDetails } from "@/lib/event-details";

type RsvpEmailData = Pick<Rsvp, "name" | "email" | "attendance" | "guestCount" | "notes">;

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });
}

function attendanceLabel(attendance: Attendance) {
  return attendance === "ACCEPTED" ? "Joyfully accepts" : "Sadly declines";
}

export async function sendRsvpConfirmation(rsvp: RsvpEmailData) {
  const user = process.env.GMAIL_USER;
  const appPassword = process.env.GMAIL_APP_PASSWORD;

  if (!user || !appPassword) {
    throw new Error("Gmail email settings are not configured.");
  }

  const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass: appPassword.replace(/\s/g, ""),
    },
  });
  const greetingName = escapeHtml(rsvp.name);
  const details = [
    [
      "Date",
      `${eventDetails.day.startsWith("[") ? "" : `${eventDetails.day} — `}${emailEventValue(eventDetails.date)}`,
    ],
    ["Time", `${emailEventValue(eventDetails.time)}${eventDetails.endTime.startsWith("[") ? "" : ` – ${eventDetails.endTime}`}`],
    ["Venue", emailEventValue(eventDetails.venue)],
    ["Address", emailEventValue(eventDetails.address)],
    ["Dress code", emailEventValue(eventDetails.dressCode)],
  ];
  const detailRows = details
    .map(([label, value]) => `<p><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`)
    .join("");
  const guests =
    rsvp.attendance === "ACCEPTED"
      ? `${rsvp.guestCount} ${rsvp.guestCount === 1 ? "guest" : "guests"}`
      : "0";
  const notes = rsvp.notes
    ? `<p><strong>Your note:</strong> ${escapeHtml(rsvp.notes)}</p>`
    : "";
  const partyNames = `${escapeHtml(eventDetails.momName)} and ${escapeHtml(eventDetails.dadName)}`;
  const subject = `Your RSVP for ${eventDetails.momName} & ${eventDetails.dadName}'s birthday`;
  const text = [
    `Hello ${rsvp.name},`,
    "",
    `Thank you for your RSVP. Your response is recorded as: ${attendanceLabel(rsvp.attendance)}.`,
    `Guests: ${guests}`,
    "",
    `Here are the celebration details for ${eventDetails.momName} and ${eventDetails.dadName}:`,
    ...details.map(([label, value]) => `${label}: ${value}`),
    rsvp.notes ? `Your note: ${rsvp.notes}` : "",
    "",
    `Kindly reply by ${emailEventValue(eventDetails.rsvpDeadline)}.`,
    "",
    "With love, the family",
  ].join("\n");
  const result = await transporter.sendMail({
    from: `The Golden Years <${user}>`,
    to: rsvp.email,
    subject,
    text,
    html: `
      <div style="font-family:Georgia,serif;color:#25352e;line-height:1.7;max-width:560px;margin:0 auto;padding:32px">
        <p style="color:#927b4b;letter-spacing:2px;text-transform:uppercase;font:11px Arial,sans-serif">A family celebration</p>
        <h1 style="font-weight:400;color:#193d35">Thank you, ${greetingName}!</h1>
        <p>Your response for ${partyNames}'s birthday celebration is recorded as: <strong>${attendanceLabel(rsvp.attendance)}</strong>.</p>
        <p><strong>Number of guests:</strong> ${guests}</p>
        ${detailRows}
        <p><strong>Kindly reply by:</strong> ${escapeHtml(emailEventValue(eventDetails.rsvpDeadline))}</p>
        ${notes}
        <p style="margin-top:32px">With love,<br />The family</p>
      </div>
    `,
  });

  if (result.rejected.length > 0) {
    throw new Error("Gmail rejected the RSVP recipient.");
  }
}
