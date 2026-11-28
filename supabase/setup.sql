-- OpusTrading.news database setup.
-- Paste this whole file into Supabase → SQL Editor → New query → Run. Safe to run more than once.
--
-- Security model:
--   * Passwords are handled entirely by Supabase Auth (hashed with bcrypt; we never see them).
--   * Row-level security (RLS) means every person can only read, add or delete THEIR OWN
--     watchlist rows. Even with the public key, nobody can see anyone else's data.
--   * There is no admin role and no admin page. Nothing in the website can bypass these rules.

create table if not exists public.watchlist (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  symbol text not null check (symbol ~ '^[A-Za-z0-9_.:!-]{1,40}$'),
  label text not null check (char_length(label) between 1 and 60),
  created_at timestamptz not null default now(),
  unique (user_id, symbol)
);

alter table public.watchlist enable row level security;
alter table public.watchlist force row level security;

-- Logged-out visitors get no access at all; logged-in users only what the policies allow.
revoke all on public.watchlist from anon;
revoke all on public.watchlist from authenticated;
grant select, insert, delete on public.watchlist to authenticated;

drop policy if exists "Read own watchlist" on public.watchlist;
create policy "Read own watchlist" on public.watchlist
  for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Add to own watchlist (max 50)" on public.watchlist;
create policy "Add to own watchlist (max 50)" on public.watchlist
  for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and (select count(*) from public.watchlist w where w.user_id = (select auth.uid())) < 50
  );

drop policy if exists "Delete from own watchlist" on public.watchlist;
create policy "Delete from own watchlist" on public.watchlist
  for delete to authenticated
  using ((select auth.uid()) = user_id);

-- No UPDATE policy on purpose: rows can't be edited, only added or removed.

-- Lets a signed-in person permanently delete their OWN account (UK GDPR "right to erasure").
-- It can only ever delete the account of whoever is calling it.
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Not signed in';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public;
revoke all on function public.delete_my_account() from anon;
grant execute on function public.delete_my_account() to authenticated;
