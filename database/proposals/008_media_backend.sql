-- Review only; apply after 007 and restricted role audit.
begin;
create table youtube_studio.media_credentials(owner_id uuid not null references auth.users(id),provider_id text not null check(provider_id ~ '^[a-z0-9-]{1,64}$'),nonce bytea not null check(octet_length(nonce)=12),ciphertext bytea not null,key_version integer not null check(key_version>0),primary key(owner_id,provider_id));
alter table youtube_studio.media_credentials enable row level security;
alter table youtube_studio.media_credentials force row level security;
revoke all on youtube_studio.media_credentials from public,anon,authenticated,service_role;
grant select,insert on youtube_studio.media_settings to youtube_studio_backend;
grant select,insert,update,delete on youtube_studio.media_credentials to youtube_studio_backend;
create policy media_settings_owner on youtube_studio.media_settings to youtube_studio_backend using(owner_id=(select owner_id from youtube_studio.owner_binding)) with check(owner_id=(select owner_id from youtube_studio.owner_binding));
create policy media_credentials_owner on youtube_studio.media_credentials to youtube_studio_backend using(owner_id=(select owner_id from youtube_studio.owner_binding)) with check(owner_id=(select owner_id from youtube_studio.owner_binding));
commit;
