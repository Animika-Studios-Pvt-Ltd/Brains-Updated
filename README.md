# Brains Hospital

This is one project that combines:

- `website/` — public hospital website
- `frontend/` — appointment booking app
- `backend/` — appointment API
- `mobile/` — patient mobile app

The hospital homepage is `/`. **Book an Appointment** opens `/patient/DoctorListPage` in the same site.

## Run locally

1. Copy env files:

```bash
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

2. Set `MONGODB_URI` and `JWT_SECRET` in `backend/.env`.

3. Install and start:

```bash
npm install
npm run install:all
npm run dev
```

4. Open:

- Hospital site: http://localhost:5173
- Appointment booking: http://localhost:5173/patient/DoctorListPage
- Login: http://localhost:5173/login
- API: http://localhost:8000

## Production

```bash
npm run build
npm start
```

The merged site is served on port `3000` and proxies `/api` to the backend on port `8000`.
"# brains-merged" 
