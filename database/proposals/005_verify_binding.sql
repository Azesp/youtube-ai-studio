-- Read-only catalog checks after disposable migration, before login.
select has_table_privilege('youtube_studio_backend','youtube_studio.owner_binding','SELECT') as can_read,
not has_table_privilege('youtube_studio_backend','youtube_studio.owner_binding','INSERT,UPDATE,DELETE,TRUNCATE') as cannot_mutate,
not has_any_column_privilege('youtube_studio_backend','youtube_studio.owner_binding','INSERT,UPDATE') as cannot_mutate_columns;
select tablename,policyname,qual,with_check from pg_policies where schemaname='youtube_studio';
select n.nspname,c.relname from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname not in ('youtube_studio','pg_catalog','information_schema') and c.relkind in ('r','p','v','m','f') and has_schema_privilege('youtube_studio_backend',n.oid,'USAGE') and has_table_privilege('youtube_studio_backend',c.oid,'SELECT,INSERT,UPDATE,DELETE,TRUNCATE');
