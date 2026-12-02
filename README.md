# Research Directory (React + Supabase)

Two pages: **Login** and **Home** (users, papers, full CRUD). Login uses a real
Supabase admin account, and the database only allows that admin to read or write.

## Setup
1. Install Node.js 18+.
2. Supabase > SQL Editor: run `setup.sql`.
3. Supabase > Authentication > Users > Add user > Create new user.
   Email: your admin email. Password: Admin123. Tick "Auto Confirm User".
4. Supabase > SQL Editor: run `make-admin.sql` (put the same email in it).
5. Copy `.env.example` to `.env` and fill in the URL, publishable key and VITE_ADMIN_EMAIL.
6. `npm install`, then `npm run dev`.
7. Sign in with ID `Admin` and password `Admin123` (or the admin email and password).

Recommended: Supabase > Authentication > Sign In / Providers > turn OFF "Allow new users to sign up".
