# AmbatuRIDE

AmbatuRIDE is a ride-booking web application built with a React + Vite frontend and an Express + MySQL backend. The platform supports passenger booking, driver signup, admin management, file uploads, and JWT authentication.

## Features

- Passenger signup, login, and ride booking
- Driver signup with license and vehicle image upload
- Admin dashboard for driver approvals, bookings, inquiries, and reports
- MySQL database schema included in `src/ambaturide_db.sql`
- Local file upload fallback plus optional Cloudinary support
- JWT authentication and secure backend middleware

## Tech Stack

- Frontend: React, Vite, React Router
- Backend: Express, MySQL, dotenv, bcryptjs, jsonwebtoken
- File upload: multer, multer-storage-cloudinary
- Security: helmet, CORS, rate limiting

## Repository Structure

- `src/Backend/` — backend server, routes, database, auth, uploads
- `src/` — React frontend components, pages, and styles
- `src/ambaturide_db.sql` — database schema and seed data
- `.env.example` — environment variable template

## Local Setup

1. Clone the repository

```powershell
git clone https://github.com/DwightRenz/Ambaturide.git
cd Ambaturide
```

2. Install dependencies

```powershell
npm install
```

3. Create a `.env` file

Copy `.env.example` to `.env` and fill in your local settings.

```powershell
copy .env.example .env
```

4. Import the database

```powershell
mysql -u root -p < src/ambaturide_db.sql
```

If MySQL is not installed locally, you can use Docker:

```powershell
docker run --name ambaturide-db -e MYSQL_ROOT_PASSWORD= -e MYSQL_DATABASE=ambaturide_db -p 3306:3306 -d mysql:latest
```

5. Start the backend server

```powershell
node src/Backend/server.js
```

6. Start the frontend

```powershell
npm run dev
```

Open the frontend in your browser at the URL shown by Vite (usually `http://localhost:5173`).

## Environment Variables

Use `.env.example` as a template. The backend requires:

- `DB_HOST`
- `DB_USER`
- `DB_PASSWORD`
- `DB_NAME`
- `DB_PORT`
- `NODE_ENV`
- `PORT`
- `CLIENT_ORIGIN`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

### Local development notes

- If you do not have Cloudinary credentials, leave the Cloudinary values blank and the backend will use local file storage.
- Do not commit your `.env` file to Git.

## Common Issues

- `Access denied for user ''@'localhost'` — your `.env` is missing `DB_USER` / `DB_PASSWORD`.
- `Unknown API key your-cloudinary-api-key` — replace the placeholder Cloudinary values with real credentials or leave them blank.
- `Server error` for booking or signup — check the backend terminal for the exact SQL or upload error.

## NPM Scripts

- `npm run dev` — start the Vite frontend development server
- `npm run build` — build the frontend for production
- `npm run preview` — preview the production build
- `npm run lint` — run ESLint

## Notes

- Backend entry point: `src/Backend/server.js`
- Database file: `src/ambaturide_db.sql`
- `.env.example` is provided as a configuration template
