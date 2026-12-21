# INKED SATISFIED — booking website

This is a full-stack Node/Express website for Render Web Service hosting. It includes an appointment request form and Resend email notifications.

## Render deployment

This version replaces the old Static Site service: create a **Web Service** connected to this GitHub repository.
- Runtime: Node
- Build command: `npm install`
- Start command: `npm start`
- Instance: choose a plan available to you

## Environment variables (Render → Environment)
- `RESEND_API_KEY` = your private Resend API key (never put it in frontend code or GitHub)
- `BOOKING_EMAIL` = `Davesayer335@gmail.com`
- `FROM_EMAIL` = `INKED SATISFIED <onboarding@resend.dev>` for initial testing only

Resend testing limitation: with `onboarding@resend.dev`, Resend generally only allows sending to the email address associated with your Resend account. To send customer confirmations and production notifications to arbitrary addresses, verify a domain in Resend and set `FROM_EMAIL` to an address on that verified domain. A custom website domain is not required to test the backend, but a verified sending domain is required for production email delivery.

## Image notice
The photos are temporary Unsplash reference images and are explicitly described on the site as illustrative, not original INKED SATISFIED work. Replace them with properly licensed images or the artist's own photographs before representing them as portfolio work. Image credits/links are listed in the project source comments/HTML image URLs.

## Important
The form sends appointment requests, not confirmed bookings. It sends the owner a notification and attempts to send the customer a receipt. No appointment calendar, payment, or booking database is included in this version.
