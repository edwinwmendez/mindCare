-- 002_perfil_nombre.sql
-- Corrige el trigger de creación de perfil para que guarde el nombre que la app envía
-- en signUp (options.data.nombre -> auth.users.raw_user_meta_data->>'nombre').
-- En la migración 001 el perfil se creaba con nombre NULL.
-- (Esta función ya está aplicada en la base; este archivo la deja versionada.)

CREATE OR REPLACE FUNCTION public.handle_new_perfil()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_nombre text;
BEGIN
  SELECT NULLIF(TRIM(u.raw_user_meta_data->>'nombre'), '')
  INTO v_nombre
  FROM auth.users u
  WHERE u.id = NEW.id;

  INSERT INTO public.perfiles (id, nombre)
  VALUES (NEW.id, v_nombre)
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$function$;
