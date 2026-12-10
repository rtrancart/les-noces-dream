CREATE OR REPLACE FUNCTION public.prerender_snapshot_version()
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
 SET search_path TO 'public'
AS $function$ SELECT '3'::text $function$;