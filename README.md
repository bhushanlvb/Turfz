# TURFZ - Online Turf Booking Application

This workspace contains the React frontend (Turfz) and a simple Node.js backend scaffold that provides JWT-based authentication, owner login, turf data (with exact location and 24-hr support), booking endpoints and a mock/optional Razorpay payment flow.

Backend quick run (from `backend` folder):

```bash
cd backend
npm install
# copy .env.example to .env and fill JWT_SECRET; optionally add Razorpay keys
npm run dev
```

API endpoints are described in `backend/README.md`.

If you'd like, I can now:
- wire the frontend to these endpoints,
- implement real Razorpay/Stripe integration in the frontend,
- add a simple React login/booking demo page.

Which would you like me to do next?