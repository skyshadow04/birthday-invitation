"use client";

import Link from "next/link";
import { useState } from "react";

export type DashboardRsvp = {
  id: string;
  name: string;
  email: string;
  attendance: "ACCEPTED" | "DECLINED";
  guestCount: number;
  notes: string;
  confirmationEmail: "PENDING" | "SENT" | "FAILED";
  createdAt: string;
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

export default function RsvpDashboard({ responses }: { responses: DashboardRsvp[] }) {
  const [message, setMessage] = useState("");
  const [pendingId, setPendingId] = useState("");
  const [responseRows, setResponseRows] = useState(responses);
  const accepted = responseRows.filter((response) => response.attendance === "ACCEPTED");
  const declinedCount = responseRows.length - accepted.length;
  const guestCount = accepted.reduce((total, response) => total + response.guestCount, 0);

  async function resendConfirmation(id: string) {
    setPendingId(id);
    setMessage("");

    try {
      const response = await fetch(`/api/admin/rsvps/${encodeURIComponent(id)}/resend`, {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok) {
        setMessage(result.error ?? "Could not send the confirmation email.");
        return;
      }

      setMessage(result.message);
      if (result.emailSent) {
        setResponseRows((current) =>
          current.map((item) =>
            item.id === id ? { ...item, confirmationEmail: "SENT" } : item,
          ),
        );
      }
    } catch {
      setMessage("Could not reach the server. Please try again.");
    } finally {
      setPendingId("");
    }
  }

  async function signOut() {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) {
        setMessage("Could not sign out. Please try again.");
        return;
      }
      window.location.reload();
    } catch {
      setMessage("Could not reach the server. Please try again.");
    }
  }

  function downloadCsv() {
    const columns = ["Name", "Email", "Attendance", "Guests", "Notes", "Email status", "Submitted"];
    const rows = responseRows.map((response) => [
      response.name,
      response.email,
      response.attendance,
      String(response.guestCount),
      response.notes,
      response.confirmationEmail,
      formatDate(response.createdAt),
    ]);
    const csv = [columns, ...rows]
      .map((row) =>
        row.map((value) => {
          const safeValue = /^[\s]*[=+\-@]/.test(value) ? `'${value}` : value;
          return `"${safeValue.replace(/"/g, '""')}"`;
        }).join(","),
      )
      .join("\r\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.download = "birthday-rsvps.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  return (
    <div className="admin-dashboard">
      <header className="admin-topbar">
        <Link className="brand" href="/">
          <span className="brand-mark">60<span>&</span>70</span>
          <span className="brand-name">The Golden Years</span>
        </Link>
        <div className="admin-top-actions">
          <button className="admin-text-button" type="button" onClick={downloadCsv}>Download CSV</button>
          <button className="admin-text-button" type="button" onClick={signOut}>Sign out</button>
        </div>
      </header>

      <main className="admin-main">
        <p className="eyebrow eyebrow-dark">Private family dashboard</p>
        <h1>Guest <em>responses</em></h1>
        <p className="admin-subtitle">Review attendance and confirmation email status for the celebration.</p>

        <section className="admin-summary" aria-label="RSVP summary">
          <div><span>Total responses</span><strong>{responseRows.length}</strong></div>
          <div><span>Joyfully accepts</span><strong>{accepted.length}</strong></div>
          <div><span>Guests attending</span><strong>{guestCount}</strong></div>
          <div><span>Sadly declines</span><strong>{declinedCount}</strong></div>
        </section>

        <p className="admin-message" role="status">{message}</p>
        {responseRows.length === 0 ? (
          <section className="admin-empty">
            <span aria-hidden="true">✳</span>
            <h2>No replies yet</h2>
            <p>New RSVPs will appear here as soon as guests respond.</p>
          </section>
        ) : (
          <section className="admin-responses" aria-label="Guest RSVP responses">
            {responseRows.map((response) => (
              <article className="response-card" key={response.id}>
                <div className="response-header">
                  <div>
                    <h2>{response.name}</h2>
                    <a href={`mailto:${response.email}`}>{response.email}</a>
                  </div>
                  <span className={`attendance-badge ${response.attendance.toLowerCase()}`}>
                    {response.attendance === "ACCEPTED" ? "Accepts" : "Declines"}
                  </span>
                </div>
                <div className="response-meta">
                  <span>{response.guestCount} {response.guestCount === 1 ? "guest" : "guests"}</span>
                  <span>Replied {formatDate(response.createdAt)}</span>
                  <span className={`email-badge ${response.confirmationEmail.toLowerCase()}`}>
                    Email: {response.confirmationEmail.toLowerCase()}
                  </span>
                </div>
                {response.notes && <p className="response-note"><strong>Note:</strong> {response.notes}</p>}
                <button
                  className="resend-button"
                  type="button"
                  disabled={pendingId === response.id}
                  onClick={() => resendConfirmation(response.id)}
                >
                  {pendingId === response.id ? "Sending..." : "Resend event details"}
                </button>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}
