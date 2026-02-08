Frontend demo for TURFZ — minimal React app (Vite)

Quick start:

```bash
cd frontend-demo
npm install
npm run dev
```

- Open http://localhost:5173 (Vite default) and use the "Nearby" tab to click "Use My Location".
- Owner tab: paste an owner token (register via backend with role=owner), then create a turf using your current location.

Notes:
- The demo calls backend at `http://localhost:4000`.
- This is a lightweight demo for testing geolocation and nearby search; integrate into your main frontend as needed.
