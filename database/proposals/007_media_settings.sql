-- Proposal only; do not apply before authorization and runtime review.
begin;
create table youtube_studio.media_settings (
 owner_id uuid not null references auth.users(id),
 scope text not null check (scope in ('global','mindverse','wondertots')),
 language text not null check (language in ('default','en','hi')),
 revision bigint not null check (revision>0),
 settings jsonb not null check (jsonb_typeof(settings)='object' and octet_length(settings::text)<=16384),
 created_at timestamptz not null default now(),
 primary key(owner_id,scope,language,revision)
);
alter table youtube_studio.media_settings enable row level security;
alter table youtube_studio.media_settings force row level security;
revoke all on youtube_studio.media_settings from public,anon,authenticated,service_role;
commit;
