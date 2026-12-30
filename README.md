# The Golden Years birthday invitation

A Next.js invitation for Mom's 60th and Dad's 70th birthdays. RSVPs are stored in Neon PostgreSQL, confirmation emails are sent through Resend, and the private dashboard is available at `/admin`.

## Set up the services

1. **Neon:** Create a project and copy its connection strings. Put the pooled connection string in `DATABASE_URL` and the direct connection string in `DIRECT_DATABASE_URL`. Keep both private.
2. **Resend:** Create an API key and verify the sending domain used for `RESEND_FROM_EMAIL`. This app sends mail through Resend's API, so no SMTP host or SMTP password is needed.
3. Copy `.env.example` to `.env`. Add the database URLs, Resend settings, and a long unique `ADMIN_PASSWORD`. Replace `ADMIN_SESSION_SECRET` with a random value of at least 32 characters. Keep `.env` private and never commit it.
4. Replace the event placeholders in `.env` with the names, date, time, venue, address, dress code, and RSVP deadline. These details appear on both the invitation and confirmation email.

Generate a session secret in PowerShell:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Initialize and run

```powershell
npm install
npm run db:generate
npm run db:migrate
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the invitation and [http://localhost:3000/admin](http://localhost:3000/admin) for the password-protected RSVP dashboard. The dashboard lists attendance, guest counts, notes, confirmation email status, and lets you resend an event-details email or download a CSV.

For production, set the same environment variables in the hosting provider, run `npm run db:deploy` as the deployment migration step, then build with `npm run build`. Keep the admin password and database/API credentials in the hosting provider's secret environment settings.

Guest confirmation emails are sent automatically after the RSVP is saved. If sending fails, the response stays in the dashboard and its email can be retried there.
