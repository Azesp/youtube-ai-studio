-- Undeployed proposal. Requires explicit review of auth.sessions RLS and grants.
begin;
create role youtube_studio_session_reader nologin noinherit nosuperuser nocreatedb nocreaterole nobypassrls;
grant usage on schema auth,youtube_studio to youtube_studio_session_reader;
grant select(id,user_id,not_after) on auth.sessions to youtube_studio_session_reader;
grant select on youtube_studio.owner_binding to youtube_studio_session_reader;
create policy session_reader_binding on youtube_studio.owner_binding for select to youtube_studio_session_reader using (true);
create function youtube_studio.session_active(p_owner uuid,p_session uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from youtube_studio.owner_binding b where b.owner_id=p_owner)
 and exists(select 1 from auth.sessions s where s.id=p_session and s.user_id=p_owner and (s.not_after is null or s.not_after>now()));
$$;
revoke all on function youtube_studio.session_active(uuid,uuid) from public,anon,authenticated,service_role;
-- Temporary schema CREATE is required for ownership transfer, revoked in same transaction.
grant create on schema youtube_studio to youtube_studio_session_reader;
alter function youtube_studio.session_active(uuid,uuid) owner to youtube_studio_session_reader;
revoke create on schema youtube_studio from youtube_studio_session_reader;
grant execute on function youtube_studio.session_active(uuid,uuid) to youtube_studio_backend;
commit;
-- No shared auth RLS changes. If existing policies prevent valid session reads, deployment is blocked.
