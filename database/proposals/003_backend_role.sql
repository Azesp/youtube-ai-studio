-- Review only. No login or password provisioned here.
begin;
create role youtube_studio_backend nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant usage on schema youtube_studio to youtube_studio_backend;
grant select,insert,update on youtube_studio.channels,youtube_studio.oauth_states,youtube_studio.channel_credentials to youtube_studio_backend;
-- Owner binding is supplied by trusted server per transaction; never expose role to clients.
create policy backend_channels on youtube_studio.channels to youtube_studio_backend using (owner_id::text=current_setting('youtube_studio.owner',true)) with check (owner_id::text=current_setting('youtube_studio.owner',true));
create policy backend_states on youtube_studio.oauth_states to youtube_studio_backend using (owner_id::text=current_setting('youtube_studio.owner',true)) with check (owner_id::text=current_setting('youtube_studio.owner',true));
create policy backend_credentials on youtube_studio.channel_credentials to youtube_studio_backend using (exists(select 1 from youtube_studio.channels c where c.id=channel_id and c.owner_id::text=current_setting('youtube_studio.owner',true))) with check (exists(select 1 from youtube_studio.channels c where c.id=channel_id and c.owner_id::text=current_setting('youtube_studio.owner',true)));
commit;
-- Before login: audit effective PUBLIC privileges across shared database, validate role isolation and session verification.
