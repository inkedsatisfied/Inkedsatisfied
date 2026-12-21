const express = require('express');
const path = require('path');
const { Resend } = require('resend');
const app = express();
const PORT = process.env.PORT || 10000;
app.use(express.json({ limit: '30kb' }));
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true }));
app.post('/api/bookings', async (req, res) => {
  const { name, email, phone, placement, size, style, preferredDate, budget, idea } = req.body || {};
  const required = [name, email, placement, size, idea];
  if (required.some(v => typeof v !== 'string' || !v.trim()) || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Please complete all required fields with a valid email address.' });
  }
  if (String(idea).length > 2500 || String(name).length > 100 || String(email).length > 200) {
    return res.status(400).json({ error: 'One or more fields are too long.' });
  }
  if (!process.env.RESEND_API_KEY) return res.status(503).json({ error: 'Booking email is not configured yet. Please try again later.' });
  const resend = new Resend(process.env.RESEND_API_KEY);
  const from = process.env.FROM_EMAIL || 'INKED SATISFIED <onboarding@resend.dev>';
  const to = process.env.BOOKING_EMAIL || 'Davesayer335@gmail.com';
  const safe = v => String(v || 'Not provided').replace(/[<>]/g, '');
  const details = `Name: ${safe(name)}\nEmail: ${safe(email)}\nPhone: ${safe(phone)}\nPlacement: ${safe(placement)}\nApprox. size: ${safe(size)}\nStyle: ${safe(style)}\nPreferred date: ${safe(preferredDate)}\nBudget: ${safe(budget)}\n\nTattoo idea:\n${safe(idea)}`;
  try {
    const ownerMail = await resend.emails.send({ from, to, replyTo: email, subject: `New tattoo appointment request — ${safe(name)}`, text: details });
    if (ownerMail.error) throw new Error(ownerMail.error.message || 'Could not send booking notification');
    const customerMail = await resend.emails.send({
      from, to: email, subject: 'We received your tattoo appointment request | INKED SATISFIED',
      text: `Hi ${safe(name)},\n\nThank you for contacting INKED SATISFIED. Your appointment request has been received. This is not a confirmed appointment; we will review the details and contact you to discuss availability and next steps.\n\nYour request:\n${details}\n\n— INKED SATISFIED`
    });
    if (customerMail.error) console.error('Customer confirmation email failed:', customerMail.error);
    return res.status(200).json({ ok: true, confirmationSent: !customerMail.error, message: 'Your request has been received. We will contact you to discuss availability.' });
  } catch (err) {
    console.error('Booking email error:', err.message);
    return res.status(502).json({ error: 'We could not send your request right now. Please try again or contact the studio directly.' });
  }
});
app.get('*', (_req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.listen(PORT, '0.0.0.0', () => console.log(`INKED SATISFIED listening on ${PORT}`));
