# Quero Patinar

A free social network for roller skaters in Brazil. See [docs/escopo.md](docs/escopo.md).

## Run on an iPhone

1. `npm install`
2. Copy `.env.example` to `.env` and fill in the Supabase URL and publishable key (without it the app opens with no login).
3. In the Supabase SQL Editor, run each file in `supabase/migrations/` once, in name order.
   To make an account an admin, run in the SQL Editor:
   `insert into public.admins (user_id) select id from auth.users where email = 'email@da.conta';`
   For Google login, enable the Google provider in Supabase (Authentication) and add `exp://**` and `exps://**` (development only) and `queropatinar://**` to the redirect URLs.
4. `npx expo start`
5. With the iPhone on the same Wi-Fi, scan the QR code with the camera to open it in Expo Go.
