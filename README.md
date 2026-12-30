# The Golden Years birthday invitation

A Next.js invitation for Mom's 60th and Dad's 70th birthdays. RSVPs are stored in Neon PostgreSQL, confirmation emails are sent through Gmail SMTP, and the private dashboard is available at `/admin`.

## Set up the services

1. **Neon:** Create a project and copy its connection strings. Put the pooled connection string in `DATABASE_URL` and the direct connection string in `DIRECT_DATABASE_URL`. Keep both private.
2. **Vercel Blob:** Connect the public Blob store to this Vercel project. The story gallery lists images under the `Images/homepage/` prefix. New uploads appear the next time the invitation page loads; no code change or redeploy is needed. For local development, set `BLOB_READ_WRITE_TOKEN` in `.env`; in Vercel, connect the store to the Production and Preview environments.
3. **Gmail:** Enable 2-Step Verification on the Google account, then create an App Password in the account's security settings. Set the account address as `GMAIL_USER` and the App Password as `GMAIL_APP_PASSWORD`. This app sends through Gmail SMTP using Nodemailer; do not use your normal Google password.
4. Copy `.env.example` to `.env`. Add the database URLs, Blob token, Gmail settings, and a long unique `ADMIN_PASSWORD`. Replace `ADMIN_SESSION_SECRET` with a random value of at least 32 characters. Keep `.env` private and never commit it.
5. Replace the event placeholders in `.env` with the names, date, time, venue, address, dress code, and RSVP deadline. These details appear on both the invitation and confirmation email.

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

For production, set the same environment variables in the hosting provider, run `npm run db:deploy` as the deployment migration step, then build with `npm run build`. Keep the admin password, Gmail App Password, and database credentials in the hosting provider's secret environment settings.

Guest confirmation emails are sent automatically after the RSVP is saved. If sending fails, the response stays in the dashboard and its email can be retried there.
