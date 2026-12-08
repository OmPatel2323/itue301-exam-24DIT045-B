# MediSlot Clinic Appointment Booking System

A full-stack clinic appointment booking and consultation tracking platform built with React (Vite), Express.js, and MongoDB (Mongoose).

---

## Project Structure

```text
├── backend/
│   ├── events/appointmentEvents.js
│   ├── listeners/reminderListener.js
│   ├── middleware/
│   │   ├── authGuard.js
│   │   ├── authorize.js
│   │   ├── errorHandler.js
│   │   ├── requestLogger.js
│   │   └── validateAppointment.js
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Doctor.js
│   │   └── User.js
│   ├── routes/
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   └── doctorRoutes.js
│   ├── utils/cache.js
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── AppointmentCard.jsx
│   │   │   ├── NavBar.jsx
│   │   │   └── ProtectedRoute.jsx
│   │   ├── context/AuthContext.jsx
│   │   ├── pages/
│   │   │   ├── BookAppointmentPage.jsx
│   │   │   ├── DoctorPanel.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   └── MyAppointmentsPage.jsx
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .env.example
└── README.md
```

---

## MongoDB Setup Steps

1. Start a local MongoDB instance (`mongod`) on port `27017` **or** create a free cluster on MongoDB Atlas and copy its connection string.
2. Copy `backend/.env.example` to `backend/.env` and set your environment variables:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/medislot
   JWT_SECRET=your_super_secret_jwt_key
   ```
3. Seed initial doctors (4 doctors, including 1 unavailable) and sample accounts (`doctor@medislot.com` / `patient@medislot.com`, password `password123`):
   ```bash
   cd backend
   npm run seed
   ```

---

## Run Instructions

### Backend
```bash
cd backend
npm install
npm start
# or: node server.js
```
The Express API runs at `http://localhost:5000/api/v1`.

### Frontend
1. Copy `frontend/.env.example` to `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000/api/v1
   ```
2. Install dependencies and start the Vite dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

---

## Task 2: Lazy Loading Bundle Size Measurement

Measured using `npm run build` (`vite build`) in `frontend/`:

| Build Variant | Main JS Bundle (`index-*.js`) | Lazy Chunk (`DoctorPanel-*.js`) |
| --- | --- | --- |
| Before Lazy Loading (Eager import) | 271.08 kB (gzip: 85.60 kB) | None (bundled in main) |
| After Lazy Loading (`React.lazy` + `Suspense`) | 272.29 kB (gzip: 86.12 kB) | 0.66 kB (gzip: 0.37 kB) |

Splitting `DoctorPanel` with `React.lazy` + `Suspense` emits a separate `DoctorPanel-*.js` chunk that is only downloaded over the network when a `doctor` navigates to `/doctor`.

---

## Task 3: Richardson Maturity Model Level

This API reaches **Level 2** of the Richardson Maturity Model.
It exposes distinct resource-oriented URIs (`/api/v1/doctors`, `/api/v1/appointments`, `/api/v1/appointments/:id/cancel`) and uses proper HTTP verbs (`GET`, `POST`, `PATCH`) with semantic HTTP status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`), without hypermedia (HATEOAS) links required for Level 3.

---

## Task 5 (b): `GET /api/v1/doctors` Cache Response-Time Evidence

Record 3 `X-Cache: MISS` and 3 `X-Cache: HIT` response times in Postman against your running MongoDB instance:

| Request # | `X-Cache: MISS` (ms) | `X-Cache: HIT` (ms) |
| --- | --- | --- |
| 1 | _[Record in Postman]_ | _[Record in Postman]_ |
| 2 | _[Record in Postman]_ | _[Record in Postman]_ |
| 3 | _[Record in Postman]_ | _[Record in Postman]_ |
| **Average** | _[Avg MISS ms]_ | _[Avg HIT ms]_ |

Cache `HIT` responses are significantly faster than `MISS` responses because `node-cache` serves the serialized doctor list directly from process RAM instead of performing a network round-trip and query execution against MongoDB.

---

## Task 5 (d): Scaling Analysis (3 Backend Instances Behind a Load Balancer)

Running 3 instances behind a load balancer breaks stateful in-memory assumptions: (1) `node-cache` becomes inconsistent across instances (invalidating `'doctors:all'` on one instance leaves stale data on the other two), so it should be replaced with a shared **Redis** cache; (2) the in-process `EventEmitter` only notifies listeners in the same Node process and drops events if that instance crashes, so it should be replaced with a durable message broker (**RabbitMQ**, **BullMQ/Redis**, or **Kafka**); and (3) a read-then-write slot-clash check has a race condition across concurrent instances, so it must be enforced with a **MongoDB unique partial compound index** (`{ doctorId: 1, date: 1, timeSlot: 1 }` with `partialFilterExpression: { status: { $ne: 'cancelled' } }`) or a transaction. Externalizing cache, events, and concurrency locks keeps every API instance truly stateless and horizontally scalable.
