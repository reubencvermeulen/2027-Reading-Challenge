create table profiles (
  user_id uuid primary key references auth.users on delete cascade,
  goal text not null default 'avid' check (goal in ('light','avid','committed','obsessed'))
);
create table books (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  shelf text not null,
  prompt text,
  title text not null,
  author text,
  rating int check (rating between 1 and 5),
  notes text,
  finished_on date,
  created_at timestamptz not null default now()
);
create table suggestions (
  id bigint generated always as identity primary key,
  shelf text not null,
  title text not null,
  author text,
  source_url text,
  note text
);
alter table profiles enable row level security;
alter table books enable row level security;
alter table suggestions enable row level security;
create policy "own profile" on profiles for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "own books" on books for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "read suggestions" on suggestions for select using (true);
