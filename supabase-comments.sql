-- Paste this into Supabase > SQL Editor and press Run, once.
-- It makes the comments table: anyone can read comments and add one,
-- but nobody can edit or delete them except you, from the dashboard.

create table comments (
  id bigint generated always as identity primary key,
  post_id text not null check (char_length(post_id) between 1 and 100),
  name text not null check (char_length(name) between 1 and 50),
  body text not null check (char_length(body) between 1 and 3000),
  created_at timestamptz not null default now()
);

alter table comments enable row level security;

create policy "anyone can read comments"
  on comments for select
  to anon
  using (true);

create policy "anyone can add a comment"
  on comments for insert
  to anon
  with check (true);

-- let the site's public key read and add comments (nothing else)
grant select, insert on table comments to anon;
