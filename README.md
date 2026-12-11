# College Admin

A full-stack college administration application built with Express 5, Mongoose, MongoDB, and a static HTML/CSS/JavaScript frontend.

## Setup

1. Copy `backend/.env.example` to `backend/.env` and replace the credential and secret placeholders.
2. Start MongoDB locally.
3. Install and run the API:

   ```bash
   cd backend
   npm install
   npm start
   ```

4. Serve the frontend from a separate terminal:

   ```bash
   cd frontend
   python3 -m http.server 5500
   ```

5. Open `http://localhost:5500` and sign in with the credentials from `backend/.env`.

The API creates separate `studentdb` and `facultydb` databases. Override them with `STUDENT_MONGO_URI` and `FACULTY_MONGO_URI` if needed.

The backend allows both `localhost` and `127.0.0.1` development origins, including Live Server ports. Set `CORS_ORIGIN` to a comma-separated list for additional frontend origins.

## Seed sample data

To replace the student and faculty collections with sample Telugu-named records:

```bash
cd backend
npm run seed
```

## API

All routes except login require `Authorization: Bearer <token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/login` | Authenticate an administrator |
| GET/POST | `/api/students` | List or create students |
| GET/PUT/DELETE | `/api/students/:id` | Read, update, or delete a student |
| GET/POST | `/api/faculty` | List or create faculty |
| GET/PUT/DELETE | `/api/faculty/:id` | Read, update, or delete a faculty member |
