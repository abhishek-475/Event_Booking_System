# TicketHub: Event Ticket Booking System

A full-stack app for browsing events and booking tickets. Users can register, search and filter upcoming events, book tickets and cancel bookings. Admins can add, edit and delete events and add seats. The backend was built test-first (TDD).

## Screenshots
![Login](screenshots/login.png)
![Events](screenshots/events.png)
![Booking](screenshots/booking.png)
![My Bookings](screenshots/bookings.png)
![Admin](screenshots/admin.png)
![Mobile](screenshots/mobile.png)

## Tech stack
- **Backend:** Node.js, Express 5, MongoDB (Mongoose), JWT, bcryptjs, Zod
- **Frontend:** React (Vite), Tailwind CSS, HTML5, CSS3
- **Tests:** Jest and Supertest, run against a real MongoDB

## Features
**Users:** register and log in; browse upcoming events; search by name, venue, category, date range and price range; book tickets; view and cancel bookings.
**Admins:** create, update and delete events; add seats.

## Business rules
- Event codes are unique (database index); duplicates return a clear 409
- Ticket count must be a whole number of at least 1 and at most the seats available; invalid requests leave seats unchanged
- Past events cannot be booked
- A booking stores user, event, tickets, total price (price at booking time x tickets), booking time and status
- Only the owner can cancel, only before the event starts, and only once; cancelling returns the seats
- Booking uses one atomic update, so concurrent requests cannot oversell

## API
| Method | Path | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | public |
| GET | /api/events, /api/events/search | logged in |
| POST | /api/events | admin |
| PUT, DELETE | /api/events/:id | admin |
| POST | /api/events/:id/add-seats | admin |
| POST | /api/events/:id/book | logged in |
| GET | /api/bookings/me | logged in |
| POST | /api/bookings/:id/cancel | owner |

## Setup and run locally
**Prerequisites:** Node.js 18+ and MongoDB (local Community Server or Atlas).

**Backend**
```powershell
cd backend
npm install
copy .env.example .env      # then edit .env
npm run dev                 # http://localhost:4000
```
`.env` values: `MONGO_URL`, `JWT_SECRET`, `ADMIN_EMAIL` (the user who registers with this email becomes an admin), optional `PORT`.

**Frontend**
```powershell
cd frontend
npm install
npm run dev                 # http://localhost:5173
```
The dev server proxies `/api` to the backend on port 4000, so start the backend first.

## Tests and report
```powershell
cd backend
npm test
npm run coverage
```
[Paste the test summary: 4 suites, 48 tests passing, and the coverage table or screenshot]

## How I used TDD
Each backend feature followed Red, Green, Refactor with separate commits (`test:`, `feat:`, `refactor:`). Order: register, login, auth middleware, admin role, create events, list upcoming, search, update/delete/add seats, booking, my bookings, cancel.

## My AI Usage
**Tools:** Claude (Anthropic, via claude.ai).
**How I used it:**  I used Claude as a learning and development assistant while building TicketHub. It helped me plan the backend development order using the Red, Green, Refactor approach, understand how to write tests with Jest and Supertest, and explore implementation examples. I also used it to troubleshoot errors, understand JWT authentication, bcrypt password hashing, MongoDB operations, and atomic ticket booking. I typed, tested, reviewed, and adapted the suggested code to fit my project requirements.
**Reflection:** AI helped me save time when planning features and debugging issues. However, I had to run the application and tests myself, verify the suggestions, and fix issues when the generated code did not match my project structure. Through this process, I gained a better understanding of test-driven development, authentication, authorization, and handling concurrent booking requests. If I build a similar project again, I would spend more time planning the database structure and writing test cases before starting implementation.


## Admin Login Credentials

For local development, register using the admin email configured in your backend `.env` file.

```env
ADMIN_EMAIL=admin@example.com
```

**Admin account:**
- **Email:** admin@example.com
- **Password:** Admin@12345
- **Role:** admin

**Note:** The admin role is automatically assigned during registration when the registered email matches `ADMIN_EMAIL`. Change the temporary password before deploying the application or sharing it publicly.