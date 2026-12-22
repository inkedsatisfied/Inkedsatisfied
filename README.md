# INKED SATISFIED — complete website

A responsive tattoo studio website for Render Web Services. All gallery and hero images are included locally in `public/images`; the site does not depend on third-party image URLs.

## Render settings
- Service type: Web Service
- Build command: `npm install`
- Start command: `npm start`
- Root directory: leave blank
- Environment: Node

## Booking requests (Resend intentionally excluded)
The appointment form posts to `/api/bookings`. Requests are appended to `data/bookings.json` on the running server and the visitor receives a reference number. No email is sent and no email notification is configured. Render's standard filesystem may be ephemeral, so locally stored requests can be lost when the service restarts or redeploys. Add persistent storage or an email provider before relying on this as a permanent booking system.

## Images
The included images are generated illustrative tattoo-style references, not verified client portfolio work. Replace them with the studio's own photographs before presenting them as completed work.

## Test
Open `/health`; it should return `{"status":"ok"}`.
