-- Run after approved migration. All checks must return true.
select
  not has_schema_privilege('anon','youtube_studio','USAGE') as anon_schema_denied,
  not has_schema_privilege('authenticated','youtube_studio','USAGE') as authenticated_schema_denied,
  not has_schema_privilege('service_role','youtube_studio','USAGE') as service_schema_denied,
  not has_table_privilege('anon','youtube_studio.channels','SELECT,INSERT,UPDATE,DELETE') as anon_table_denied,
  not has_table_privilege('authenticated','youtube_studio.channels','SELECT,INSERT,UPDATE,DELETE') as authenticated_table_denied,
  not has_table_privilege('service_role','youtube_studio.channels','SELECT,INSERT,UPDATE,DELETE') as service_table_denied,
  relrowsecurity and relforcerowsecurity as rls_enforced
from pg_class where oid = 'youtube_studio.channels'::regclass;
