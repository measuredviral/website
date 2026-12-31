-- Email sign-ups. Visitors may add an address; nobody can read the list with the public key.
create table public.signups (
  id bigint generated always as identity primary key,
  email text not null unique
    check (char_length(email) <= 254 and email = lower(email) and email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
  created_at timestamptz not null default now()
);
alter table public.signups enable row level security;
revoke all on public.signups from anon, authenticated;
grant insert (email) on public.signups to anon;
create policy "anyone can sign up" on public.signups for insert to anon with check (true);
