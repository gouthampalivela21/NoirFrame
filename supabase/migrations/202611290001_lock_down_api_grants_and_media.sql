-- Least-privilege grants for the tables exposed through Supabase Data API.
-- CMS reads remain public; all edits and private records go through the
-- founder-authorized server API and its server-only service key.
BEGIN;

REVOKE CREATE ON SCHEMA public FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated;

REVOKE ALL ON TABLE
  public.team_members,
  public.booking_requests,
  public.clients,
  public.booking_attachments,
  public.site_content
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.site_content TO authenticated;

-- Keep public portfolio media readable, but cap both server and signed uploads.
-- This bucket intentionally serves published website images publicly.
INSERT INTO storage.buckets (id, name, public, file_size_limit)
VALUES ('public-media', 'public-media', true, 20971520)
ON CONFLICT (id) DO UPDATE
SET public = true,
    file_size_limit = 20971520;

ALTER FUNCTION public.is_authorized_founder()
  SET search_path = pg_catalog, public;

ALTER FUNCTION public.verify_admin_security_state(text)
  SET search_path = pg_catalog, public, storage;

CREATE OR REPLACE FUNCTION public.verify_database_privileges()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog, public, storage
AS $$
  SELECT jsonb_build_object(
    'public_cms_read_only',
      has_table_privilege('anon', 'public.site_content', 'SELECT')
      AND NOT has_table_privilege('anon', 'public.site_content', 'INSERT')
      AND NOT has_table_privilege('anon', 'public.site_content', 'UPDATE')
      AND NOT has_table_privilege('anon', 'public.site_content', 'DELETE'),
    'private_tables_not_granted_to_anon',
      NOT has_table_privilege('anon', 'public.team_members', 'SELECT')
      AND NOT has_table_privilege('anon', 'public.booking_requests', 'SELECT')
      AND NOT has_table_privilege('anon', 'public.clients', 'SELECT')
      AND NOT has_table_privilege('anon', 'public.booking_attachments', 'SELECT'),
    'private_tables_not_granted_to_authenticated',
      NOT has_table_privilege('authenticated', 'public.team_members', 'SELECT')
      AND NOT has_table_privilege('authenticated', 'public.booking_requests', 'SELECT')
      AND NOT has_table_privilege('authenticated', 'public.clients', 'SELECT')
      AND NOT has_table_privilege('authenticated', 'public.booking_attachments', 'SELECT'),
    'media_upload_size_capped',
      EXISTS (
        SELECT 1 FROM storage.buckets
        WHERE id = 'public-media' AND public = true AND file_size_limit = 20971520
      )
  );
$$;

REVOKE ALL ON FUNCTION public.verify_database_privileges() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.verify_database_privileges() TO service_role;

NOTIFY pgrst, 'reload schema';
COMMIT;
