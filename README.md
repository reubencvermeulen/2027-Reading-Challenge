# 2027 Reading Challenge
1. `npm install`
2. Copy `.env.example` to `.env.local` and fill in your Supabase URL + anon key.
3. In Supabase → SQL Editor, run `supabase/schema.sql`.
4. In Supabase → Authentication → URL Configuration, add `http://localhost:5173` (and your Vercel URL later) as redirect URLs.
5. `npm run dev`
