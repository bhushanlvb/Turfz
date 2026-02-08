TURFZ Backend

Quick start (from `c:/Users/Bhushan LVB/Desktop/TURFZ_MSC/backend`):

1. Copy `.env.example` to `.env` and fill values (set `JWT_SECRET`, optional Razorpay keys).

2. Install dependencies:

```bash
npm install
```

3. Run in dev mode:

```bash
npm run dev
```

APIs:
- `POST /api/auth/register` {name,email,password,role?} -> returns token
- `POST /api/auth/login` {email,password} -> returns token
- `POST /api/auth/owner-login` {email,password} -> owner token
- `GET /api/turfs` -> list turfs (includes exact location and owner contact)
- `POST /api/bookings/create` (Authorization: Bearer <token>) {turfId,bookingDate,time,durationHours,paymentMethod,exactLocation?}
  - If Razorpay keys set, returns orderId for client to complete payment.
  - Otherwise returns a mock payment URL and a booking id.
- `POST /api/bookings/mock-complete` {bookingId} -> mark mock payment as paid
- `GET /api/bookings/:id` -> returns booking, ownerContact and `callLink` (tel:...)

Notes:
- This scaffold uses a file-backed JSON store at `data/store.json` for simplicity. Replace with a database for production.
- Payment integration uses Razorpay when `RAZORPAY_KEY_ID`/`RAZORPAY_KEY_SECRET` are provided.
