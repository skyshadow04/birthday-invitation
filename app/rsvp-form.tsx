"use client";

import { type FormEvent, useState } from "react";

export default function RsvpForm() {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [hasError, setHasError] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setHasError(false);

    const formData = new FormData(event.currentTarget);
    const attendance = String(formData.get("attendance") ?? "");
    const guestCount = Number(formData.get("guests") ?? "1");

    try {
      const response = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          attendance,
          guestCount,
          notes: formData.get("notes"),
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        setHasError(true);
        setMessage(result.error ?? "We couldn't save your RSVP. Please try again.");
        return;
      }

      setSubmitted(true);
      setHasError(result.emailSent === false);
      setMessage(result.message);
    } catch {
      setHasError(true);
      setMessage("We couldn't reach the RSVP service. Please try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="rsvp-form" onSubmit={handleSubmit}>
      <fieldset disabled={pending || submitted}>
        <label className="field-label" htmlFor="guest-name">Your name</label>
        <input id="guest-name" name="name" type="text" placeholder="First and last name" autoComplete="name" minLength={2} maxLength={100} required />

        <label className="field-label" htmlFor="guest-email">Email for your confirmation</label>
        <input id="guest-email" name="email" type="email" placeholder="you@example.com" autoComplete="email" maxLength={254} required />

        <div className="form-row">
          <div className="field-group">
            <label className="field-label" htmlFor="attendance">Will you be joining?</label>
            <select id="attendance" name="attendance" defaultValue="ACCEPTED">
              <option value="ACCEPTED">Joyfully accepts</option>
              <option value="DECLINED">Sadly declines</option>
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
        <textarea id="notes" name="notes" rows={2} maxLength={1200} placeholder="Dietary needs or a little message..." />
        <button className="submit-button" type="submit">
          {pending ? "Saving your RSVP..." : submitted ? "RSVP received" : "Send your RSVP"}
          <span aria-hidden="true">↗</span>
        </button>
      </fieldset>
      <p className={`form-status${hasError ? " form-status-error" : ""}`} role="status" aria-live="polite">{message}</p>
    </form>
  );
}
