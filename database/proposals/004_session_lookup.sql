-- Review only: narrow lookup with no direct auth.sessions grant to backend.
begin;
create function youtube_studio.session_active(p_owner uuid,p_session uuid)
returns boolean language sql stable security definer set search_path='' as $$
 select coalesce(p_owner::text=current_setting('youtube_studio.owner',true),false)
 and exists(select 1 from auth.sessions s where s.id=p_session and s.user_id=p_owner and (s.not_after is null or s.not_after>now()));
$$;
revoke all on function youtube_studio.session_active(uuid,uuid) from public,anon,authenticated,service_role;
grant execute on function youtube_studio.session_active(uuid,uuid) to youtube_studio_backend;
commit;
-- Review definer ownership, session semantics and effective privileges before deployment.
