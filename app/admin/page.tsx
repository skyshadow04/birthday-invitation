import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { Suspense } from "react";
import { adminCookieName, isAdminConfigured, isValidAdminSession } from "@/lib/admin-session";
import { getPrismaClient } from "@/lib/prisma";
import AdminLogin from "./admin-login";
import RsvpDashboard, { type DashboardRsvp } from "./rsvp-dashboard";

export const metadata: Metadata = {
  title: "RSVP dashboard | The Golden Years",
};

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="admin-gate">
          <div className="admin-gate-card">
            <p className="eyebrow eyebrow-dark">Private family dashboard</p>
            <h1>Loading <em>responses</em></h1>
          </div>
        </main>
      }
    >
      <AdminPageContent />
    </Suspense>
  );
}

async function AdminPageContent() {
  await connection();
  const cookieStore = await cookies();

  if (!isAdminConfigured()) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <p className="eyebrow eyebrow-dark">Private family dashboard</p>
          <h1>Finish <em>setup</em></h1>
          <p>Add <code>ADMIN_PASSWORD</code> and a random <code>ADMIN_SESSION_SECRET</code> to your local <code>.env</code> file to protect this page.</p>
          <Link className="admin-back-link" href="/">Back to invitation</Link>
        </div>
      </main>
    );
  }

  if (!isValidAdminSession(cookieStore.get(adminCookieName)?.value)) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <p className="eyebrow eyebrow-dark">Private family dashboard</p>
          <h1>Guest <em>responses</em></h1>
          <p>Sign in with the admin password to view and manage RSVPs.</p>
          <AdminLogin />
          <Link className="admin-back-link" href="/">Back to invitation</Link>
        </div>
      </main>
    );
  }

  if (!process.env.DATABASE_URL) {
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <p className="eyebrow eyebrow-dark">Private family dashboard</p>
          <h1>Database <em>not set up</em></h1>
          <p>Add the Neon pooled connection string as <code>DATABASE_URL</code>, then run <code>npm run db:migrate</code>.</p>
        </div>
      </main>
    );
  }

  let responses: DashboardRsvp[];
  try {
    const records = await getPrismaClient().rsvp.findMany({
      orderBy: { createdAt: "desc" },
    });
    responses = records.map((response) => ({
      ...response,
      createdAt: response.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error("Could not load RSVPs for the admin dashboard.", error);
    return (
      <main className="admin-gate">
        <div className="admin-gate-card">
          <p className="eyebrow eyebrow-dark">Private family dashboard</p>
          <h1>Couldn’t load <em>responses</em></h1>
          <p>Check that the Neon connection string is correct and that the RSVP database migration has been applied.</p>
        </div>
      </main>
    );
  }

  return <RsvpDashboard responses={responses} />;
}
