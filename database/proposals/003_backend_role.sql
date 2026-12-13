-- Undeployed proposal. Administrator must provision verified owner before enabling login.
begin;
create role youtube_studio_backend nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
create table youtube_studio.owner_binding(singleton boolean primary key default true check(singleton),owner_id uuid not null references auth.users(id));
alter table youtube_studio.owner_binding enable row level security;
alter table youtube_studio.owner_binding force row level security;
revoke all on youtube_studio.owner_binding from public,anon,authenticated,service_role;
grant usage on schema youtube_studio to youtube_studio_backend;
grant select on youtube_studio.owner_binding to youtube_studio_backend;
create policy backend_binding on youtube_studio.owner_binding for select to youtube_studio_backend using (true);
grant select,insert,update on youtube_studio.channels,youtube_studio.oauth_states,youtube_studio.channel_credentials to youtube_studio_backend;
create policy backend_channels on youtube_studio.channels to youtube_studio_backend using (owner_id=(select owner_id from youtube_studio.owner_binding)) with check (owner_id=(select owner_id from youtube_studio.owner_binding));
create policy backend_states on youtube_studio.oauth_states to youtube_studio_backend using (owner_id=(select owner_id from youtube_studio.owner_binding)) with check (owner_id=(select owner_id from youtube_studio.owner_binding));
create policy backend_credentials on youtube_studio.channel_credentials to youtube_studio_backend using (exists(select 1 from youtube_studio.channels c where c.id=channel_credentials.channel_id)) with check (exists(select 1 from youtube_studio.channels c where c.id=channel_credentials.channel_id));
commit;
-- Empty binding fails closed. Audit effective privileges before provisioning any login.
