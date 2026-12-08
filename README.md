# SwiftParcel

SwiftParcel courier booking and parcel tracking system for ITUE301 Set A.

Repository name: `itue301-exam-24DIT020-A`

## Prerequisites

- Node.js 18 or later
- MongoDB Community Server or MongoDB Atlas
- npm

## MongoDB Setup

1. Copy `backend/.env.example` to `backend/.env`.
2. Set `MONGO_URI` to the local or Atlas MongoDB connection string.
3. Set a private `JWT_SECRET` and optional `PORT` (default `5000`).
4. Start MongoDB, then run:

```powershell
cd backend
npm install
npm run seed
npm start
```

The seed command creates three hubs, including one non-operational hub. To create an agent account, register a normal customer and change that user's `role` to `agent` in MongoDB Compass or mongosh.

## Frontend Setup

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Set `VITE_API_URL=http://localhost:5000/api/v1` in `frontend/.env`.

Production build:

```powershell
cd frontend
npm run build
npm run preview
```

## API Maturity

The API reaches Richardson Maturity Model Level 2. It uses resource-oriented URLs and standard HTTP methods/status codes, with JSON representations and separate HTTP operations for registration, booking, cancellation and status updates. It does not expose Level 3 hypermedia controls such as HATEOAS links.

## REST Endpoints

- `POST /api/v1/auth/register` public
- `POST /api/v1/auth/login` public
- `GET /api/v1/hubs` public
- `PATCH /api/v1/hubs/:id` agent
- `POST /api/v1/parcels` customer
- `GET /api/v1/parcels/my` customer
- `PATCH /api/v1/parcels/:id/cancel` parcel owner
- `PATCH /api/v1/parcels/:id/status` agent

## Bundle-Size Measurement

Run `npm run build` after clearing `dist` in both the eager-import baseline and final lazy-loaded implementation. Record exact Vite output values here.

| Implementation | Main JS bundle | Separate chunk | Result |
|---|---:|---|---|
| Before lazy loading (AgentPanel eager) | 265.25 kB (84.17 kB gzip) | None | Measured |
| After lazy loading | 266.91 kB (84.80 kB gzip) | `AgentPanel-BgZCjvG4.js`, 0.28 kB (0.21 kB gzip) | Measured |

For the final report, retain Vite build screenshots and DevTools screenshots showing the separate chunk requested only after opening `/agent`.

## Hub Cache Measurement

Start the backend and MongoDB. Call `GET /api/v1/hubs` three times after expiry/invalidated cache and then three times while cached. Record actual Postman response times in this table.

| Run | MISS/ HIT | X-Cache | Response time (ms) |
|---|---|---|---:|
| 1 | MISS | MISS | Record |
| 2 | HIT | HIT | Record |
| 3 | MISS | MISS | Record |
| 4 | HIT | HIT | Record |
| 5 | MISS | MISS | Record |
| 6 | HIT | HIT | Record |

| Average MISS | Average HIT |
|---:|---:|
| Record | Record |

Interpretation: HITS should generally have lower latency because the API avoids a MongoDB query; populate this sentence from the recorded averages.

## Event-Driven Processing

Booking emits `parcel-booked` after MongoDB saves the parcel. The notification listener is registered once when `server.js` starts and performs a 2-second delayed SMS simulation. The HTTP 201 response is not awaited by this listener, so the request logger response line should appear before `[NOTIFY] done` in the console.

## Scaling Analysis

With three backend instances, an in-process `node-cache` becomes instance-local: one instance's cache can be stale while another instance already received invalidation. Replace it with shared Redis, so every instance gets the same cached hub data and cache invalidation. The custom in-process `EventEmitter` only reaches listeners inside the same process, so it fails to coordinate work across load-balanced instances. Replace it with a durable broker such as RabbitMQ or Kafka and a notification worker, keeping application instances stateless.

## Database Error Evidence

The global error handler maps Mongoose `ValidationError` to 400 with a list of messages, MongoDB duplicate key `11000` to 409, and Mongoose `CastError` to 400. It never exposes a stack trace or password hash.
