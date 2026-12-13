-- Review-only proposal; do not apply automatically.
begin;
create schema youtube_studio;
revoke all on schema youtube_studio from public, anon, authenticated, service_role;
create table youtube_studio.channels (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references auth.users(id),
 youtube_channel_id text not null check (length(youtube_channel_id) between 1 and 128),
 display_name text not null check (length(display_name) between 1 and 200),
 created_at timestamptz not null default now(),
 unique(owner_id, youtube_channel_id)
);
alter table youtube_studio.channels enable row level security;
alter table youtube_studio.channels force row level security;
revoke all on all tables in schema youtube_studio from public, anon, authenticated, service_role;
commit;
