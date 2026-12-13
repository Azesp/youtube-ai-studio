begin;
create table youtube_studio.oauth_states (
 digest bytea primary key check(octet_length(digest)=32),
 owner_id uuid not null references auth.users(id),
 session_id uuid not null,
 expires_at timestamptz not null,
 consumed_at timestamptz,
 encrypted_verifier bytea not null
);
create table youtube_studio.channel_credentials (
 channel_id uuid primary key references youtube_studio.channels(id),
 ciphertext bytea not null,
 nonce bytea not null check(octet_length(nonce)=12),
 key_version integer not null check(key_version>0),
 updated_at timestamptz not null default now()
);
alter table youtube_studio.oauth_states enable row level security;
alter table youtube_studio.oauth_states force row level security;
alter table youtube_studio.channel_credentials enable row level security;
alter table youtube_studio.channel_credentials force row level security;
revoke all on youtube_studio.oauth_states, youtube_studio.channel_credentials from public, anon, authenticated, service_role;
commit;
