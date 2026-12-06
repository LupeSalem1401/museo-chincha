-- Ejecuta esto en Supabase SQL Editor
-- Borra la cuenta administrador del registro para que pueda registrarse
-- de nuevo y crear una contraseña nueva.
DELETE FROM public.usuarios WHERE email = '2511130208@undc.edu.pe';
