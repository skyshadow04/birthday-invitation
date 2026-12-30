"use client";

import { FormEvent, useState } from "react";

const RSVP_EMAIL = "replace-with-your-email@example.com";

export default function RsvpForm() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") ?? "").trim();
    const attendance = String(formData.get("attendance") ?? "");
    const guests = String(formData.get("guests") ?? "1");
    const notes = String(formData.get("notes") ?? "").trim();

    const body = [
      `Name: ${name}`,
      `Attendance: ${attendance}`,
      `Number of guests: ${attendance === "Joyfully accepts" ? guests : "0"}`,
      notes ? `Notes: ${notes}` : "",
    ].filter(Boolean).join("\n");

    window.location.href = `mailto:${RSVP_EMAIL}?subject=${encodeURIComponent("Birthday celebration RSVP")}&body=${encodeURIComponent(body)}`;
    setMessage("Your email app should open with your RSVP ready. Send the message to finish.");
  }

  return (
    <form className="rsvp-form" onSubmit={handleSubmit}>
      <label className="field-label" htmlFor="guest-name">Your name</label>
      <input id="guest-name" name="name" type="text" placeholder="First and last name" autoComplete="name" required />

      <div className="form-row">
        <div className="field-group">
          <label className="field-label" htmlFor="attendance">Will you be joining?</label>
          <select id="attendance" name="attendance" defaultValue="Joyfully accepts">
            <option>Joyfully accepts</option>
            <option>Sadly declines</option>
          </select>
        </div>
        <div className="field-group">
          <label className="field-label" htmlFor="guests">Number of guests</label>
          <select id="guests" name="guests" defaultValue="1">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((number) => (
              <option key={number} value={number}>{number} {number === 1 ? "guest" : "guests"}</option>
            ))}
          </select>
        </div>
      </div>

      <label className="field-label" htmlFor="notes">A note for the hosts <span>(optional)</span></label>
      <textarea id="notes" name="notes" rows={2} placeholder="Dietary needs or a little message..." />
      <button className="submit-button" type="submit">Send your RSVP <span aria-hidden="true">↗</span></button>
      <p className="rsvp-hint">Before sharing the invitation, update the RSVP email in <code>app/rsvp-form.tsx</code>.</p>
      <p className="form-status" role="status" aria-live="polite">{message}</p>
    </form>
  );
}
