-- ============================================================
-- SUPABASE · PCULTURA (HA · Chincha Milenaria)
-- ============================================================
-- Ejecutar completo en Supabase > SQL Editor.
-- Crea:
--   * public.donaciones          -> donaciones con premio, imagen, dirección y código Yape
--   * public.talleres            -> talleres creados desde el panel admin
--   * public.niveles_donacion    -> premios de donación con imagen, creados por el admin
--   * public.inscripciones_taller -> clientes inscritos a talleres (código Yape si es de pago)
--
-- Seguridad (RLS) — modo DEMO:
--   * El público puede insertar donaciones e inscripciones.
--   * El panel admin usa la anon key con login local, por eso se permite
--     SELECT/UPDATE/DELETE en donaciones, talleres, niveles e inscripciones.
--   * En producción migra el panel a Supabase Auth + service_role y
--     restringe estas políticas por rol.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLA: donaciones
-- ============================================================
CREATE TABLE IF NOT EXISTS public.donaciones (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo                 TEXT NOT NULL UNIQUE,
    nombre                 TEXT NOT NULL,
    email                  TEXT NOT NULL,
    telefono               TEXT,
    edad                   INT
        CHECK (edad IS NULL OR (edad >= 0 AND edad <= 120)),
    tipo_donacion          TEXT NOT NULL DEFAULT 'yape'
        CHECK (tipo_donacion IN ('yape')),
    monto                  NUMERIC(10, 2)
        CHECK (monto IS NULL OR monto >= 0),
    nivel_recompensa       TEXT NOT NULL,
    direccion_entrega      TEXT,
    codigo_yape            TEXT
        CHECK (codigo_yape IS NULL OR codigo_yape ~ '^[0-9]{3}$'),
    premio_imagen          TEXT,
    mensaje                TEXT,
    acepta_terminos        BOOLEAN NOT NULL DEFAULT FALSE,
    estado                 TEXT NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'verificado', 'rechazado')),
    verificado_por         TEXT,
    verificado_en          TIMESTAMPTZ,
    mensaje_admin          TEXT,
    creado_en              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLA: talleres (administrados desde admin.html)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.talleres (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre      TEXT NOT NULL,
    descripcion TEXT,
    fecha       DATE,
    horario     TEXT,
    lugar       TEXT,
    precio      NUMERIC(10, 2)
        CHECK (precio IS NULL OR precio >= 0),
    cupos       INT
        CHECK (cupos IS NULL OR cupos >= 0),
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLA: niveles_donacion (niveles, montos e imágenes de premios)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.niveles_donacion (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nivel        TEXT NOT NULL UNIQUE,
    monto_minimo NUMERIC(10, 2) NOT NULL DEFAULT 0
        CHECK (monto_minimo >= 0),
    recompensa   TEXT NOT NULL,
    descripcion  TEXT,
    imagen       TEXT,
    orden        INT NOT NULL DEFAULT 0,
    activo       BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLA: usuarios (registro en Supabase para autenticación)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.usuarios (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email        TEXT NOT NULL UNIQUE,
    nombre       TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role         TEXT NOT NULL DEFAULT 'cliente'
        CHECK (role IN ('cliente', 'admin')),
    activo       BOOLEAN NOT NULL DEFAULT TRUE,
    ultimo_acceso TIMESTAMPTZ,
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLA: inscripciones_taller (clientes inscritos a talleres)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.inscripciones_taller (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo          TEXT NOT NULL UNIQUE,
    taller_id       UUID REFERENCES public.talleres(id) ON DELETE SET NULL,
    taller_nombre   TEXT NOT NULL,
    nombre          TEXT NOT NULL,
    email           TEXT NOT NULL,
    telefono        TEXT,
    edad            INT
        CHECK (edad IS NULL OR (edad >= 0 AND edad <= 120)),
    cantidad        INT NOT NULL DEFAULT 1
        CHECK (cantidad >= 1 AND cantidad <= 20),
    mensaje         TEXT,
    codigo_yape     TEXT
        CHECK (codigo_yape IS NULL OR codigo_yape ~ '^[0-9]{3}$'),
    acepta_terminos BOOLEAN NOT NULL DEFAULT FALSE,
    estado          TEXT NOT NULL DEFAULT 'nuevo'
        CHECK (estado IN ('nuevo', 'contactado', 'confirmado', 'cancelado')),
    motivo_cancelacion TEXT,
    mensaje_admin   TEXT,
    creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- MIGRACIÓN PARA INSTALACIONES EXISTENTES
-- ============================================================
ALTER TABLE public.donaciones
    ADD COLUMN IF NOT EXISTS direccion_entrega TEXT;
ALTER TABLE public.donaciones
    ADD COLUMN IF NOT EXISTS codigo_yape TEXT;
ALTER TABLE public.donaciones
    ADD COLUMN IF NOT EXISTS edad INT;
ALTER TABLE public.donaciones
    ADD COLUMN IF NOT EXISTS premio_imagen TEXT;
ALTER TABLE public.donaciones
    ADD COLUMN IF NOT EXISTS mensaje_admin TEXT;
ALTER TABLE public.inscripciones_taller
    ADD COLUMN IF NOT EXISTS codigo_yape TEXT;
ALTER TABLE public.inscripciones_taller
    ADD COLUMN IF NOT EXISTS edad INT;
ALTER TABLE public.inscripciones_taller
    ADD COLUMN IF NOT EXISTS motivo_cancelacion TEXT;
ALTER TABLE public.inscripciones_taller
    ADD COLUMN IF NOT EXISTS mensaje_admin TEXT;
ALTER TABLE public.niveles_donacion
    ADD COLUMN IF NOT EXISTS imagen TEXT;
ALTER TABLE public.usuarios
    ADD COLUMN IF NOT EXISTS ultimo_acceso TIMESTAMPTZ;

-- Refuerza el formato de 3 dígitos también en instalaciones existentes.
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'donaciones_codigo_yape_check') THEN
        ALTER TABLE public.donaciones ADD CONSTRAINT donaciones_codigo_yape_check
            CHECK (codigo_yape IS NULL OR codigo_yape ~ '^[0-9]{3}$');
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'inscripciones_codigo_yape_check') THEN
        ALTER TABLE public.inscripciones_taller ADD CONSTRAINT inscripciones_codigo_yape_check
            CHECK (codigo_yape IS NULL OR codigo_yape ~ '^[0-9]{3}$');
    END IF;
END $$;

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_donaciones_estado ON public.donaciones(estado, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_talleres_activo ON public.talleres(activo, fecha);
CREATE INDEX IF NOT EXISTS idx_niveles_donacion_orden ON public.niveles_donacion(activo, orden);
CREATE INDEX IF NOT EXISTS idx_inscripciones_estado ON public.inscripciones_taller(estado, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_inscripciones_taller ON public.inscripciones_taller(taller_id);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.donaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talleres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.niveles_donacion ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.inscripciones_taller ENABLE ROW LEVEL SECURITY;

-- Donaciones: cualquiera puede crear una consulta pendiente
DROP POLICY IF EXISTS "donaciones insertar publico" ON public.donaciones;
CREATE POLICY "donaciones insertar publico" ON public.donaciones
    FOR INSERT TO anon, authenticated
    WITH CHECK (estado = 'pendiente' AND acepta_terminos = TRUE);

-- Donaciones: lectura y verificación desde el panel admin del sitio.
-- DEMO: el panel usa la anon key con login local. En producción migra a
-- Supabase Auth + service_role y restringe estas políticas por rol.
DROP POLICY IF EXISTS "donaciones lectura panel" ON public.donaciones;
CREATE POLICY "donaciones lectura panel" ON public.donaciones
    FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "donaciones actualizar panel" ON public.donaciones;
CREATE POLICY "donaciones actualizar panel" ON public.donaciones
    FOR UPDATE TO anon, authenticated USING (TRUE) WITH CHECK (TRUE);

-- Talleres y niveles de donación:
-- lectura pública y escritura desde el panel admin del sitio.
-- NOTA: el panel usa la anon key con un login local; para producción
-- conviene mover la escritura a Supabase Auth + service_role.
DROP POLICY IF EXISTS "talleres lectura publica" ON public.talleres;
CREATE POLICY "talleres lectura publica" ON public.talleres
    FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "talleres escritura admin" ON public.talleres;
CREATE POLICY "talleres escritura admin" ON public.talleres
    FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "talleres actualizar admin" ON public.talleres;
CREATE POLICY "talleres actualizar admin" ON public.talleres
    FOR UPDATE TO anon, authenticated USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "talleres eliminar admin" ON public.talleres;
CREATE POLICY "talleres eliminar admin" ON public.talleres
    FOR DELETE TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "niveles lectura publica" ON public.niveles_donacion;
CREATE POLICY "niveles lectura publica" ON public.niveles_donacion
    FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "niveles escritura admin" ON public.niveles_donacion;
CREATE POLICY "niveles escritura admin" ON public.niveles_donacion
    FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "niveles actualizar admin" ON public.niveles_donacion;
CREATE POLICY "niveles actualizar admin" ON public.niveles_donacion
    FOR UPDATE TO anon, authenticated USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "niveles eliminar admin" ON public.niveles_donacion;
CREATE POLICY "niveles eliminar admin" ON public.niveles_donacion
    FOR DELETE TO anon, authenticated USING (TRUE);

-- Inscripciones a talleres: el público puede inscribirse y el panel admin
-- puede leer y confirmar/cancelar las inscripciones (demo con anon key).
DROP POLICY IF EXISTS "inscripciones insertar publico" ON public.inscripciones_taller;
CREATE POLICY "inscripciones insertar publico" ON public.inscripciones_taller
    FOR INSERT TO anon, authenticated
    WITH CHECK (estado = 'nuevo' AND acepta_terminos = TRUE);

DROP POLICY IF EXISTS "inscripciones lectura panel" ON public.inscripciones_taller;
CREATE POLICY "inscripciones lectura panel" ON public.inscripciones_taller
    FOR SELECT TO anon, authenticated USING (TRUE);

DROP POLICY IF EXISTS "inscripciones actualizar panel" ON public.inscripciones_taller;
CREATE POLICY "inscripciones actualizar panel" ON public.inscripciones_taller
    FOR UPDATE TO anon, authenticated USING (TRUE) WITH CHECK (TRUE);

DROP POLICY IF EXISTS "inscripciones eliminar panel" ON public.inscripciones_taller;
CREATE POLICY "inscripciones eliminar panel" ON public.inscripciones_taller
    FOR DELETE TO anon, authenticated USING (TRUE);

-- Usuarios: registro público (crear cuenta) y login (leer propio usuario)
DROP POLICY IF EXISTS "usuarios insertar publico" ON public.usuarios;
CREATE POLICY "usuarios insertar publico" ON public.usuarios
    FOR INSERT TO anon, authenticated WITH CHECK (TRUE);

DROP POLICY IF EXISTS "usuarios lectura panel" ON public.usuarios;
CREATE POLICY "usuarios lectura panel" ON public.usuarios
    FOR SELECT TO anon, authenticated USING (TRUE);

-- Usuarios: el administrador puede actualizar su contraseña al volver a registrarse.
DROP POLICY IF EXISTS "usuarios actualizar" ON public.usuarios;
CREATE POLICY "usuarios actualizar" ON public.usuarios
    FOR UPDATE TO anon, authenticated USING (TRUE) WITH CHECK (TRUE);

-- Usuarios: al abrir el índice se elimina la cuenta admin para registrar una nueva contraseña.
DROP POLICY IF EXISTS "usuarios eliminar" ON public.usuarios;
CREATE POLICY "usuarios eliminar" ON public.usuarios
    FOR DELETE TO anon, authenticated USING (TRUE);

-- ============================================================
-- PERMISOS DE TABLA (necesarios además de las políticas RLS)
-- ============================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE ON public.donaciones TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.talleres TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.niveles_donacion TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.inscripciones_taller TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.usuarios TO anon, authenticated;

-- ============================================================
-- NIVELES DE DONACIÓN INICIALES (editable desde admin.html)
-- ============================================================
INSERT INTO public.niveles_donacion (nivel, monto_minimo, recompensa, descripcion, imagen, orden) VALUES
    ('Chasqui', 20,  'Agradecimiento digital', 'Aporte inicial para materiales y difusión.', 'img/logo-ha.png', 1),
    ('Tejedor', 50,  'Imán HA',                'Imán con motivos de la Huaca Centinela o el escudo Chincha.', 'img/iman-centinela.jpg', 2),
    ('Guardián', 90, 'Llavero HA',             'Llavero con fauna y guardianes chincha.', 'img/llavero-jaguar.jpg', 3),
    ('Mercader', 200,'Taller de cerámica',     'Sesión de cerámica precolombina técnica Chincha.', 'img/taller-ceramica-mayo2026.jpg', 4),
    ('Curaca', 350,  'Reconocimiento Curaca',  'Mención en muro, certificado HA o réplica según colaboración.', 'img/moneda-chincha.jpg', 5)
ON CONFLICT (nivel) DO NOTHING;

-- Asocia imágenes a premios ya existentes que aún no las tengan.
UPDATE public.niveles_donacion SET imagen = 'img/iman-centinela.jpg'
    WHERE recompensa = 'Imán HA' AND (imagen IS NULL OR imagen = '');
UPDATE public.niveles_donacion SET imagen = 'img/llavero-jaguar.jpg'
    WHERE recompensa = 'Llavero HA' AND (imagen IS NULL OR imagen = '');
UPDATE public.niveles_donacion SET imagen = 'img/taller-ceramica-mayo2026.jpg'
    WHERE recompensa = 'Taller de cerámica' AND (imagen IS NULL OR imagen = '');
UPDATE public.niveles_donacion SET imagen = 'img/ludo-chincha.jpg'
    WHERE recompensa = 'Ludo Chincha' AND (imagen IS NULL OR imagen = '');
UPDATE public.niveles_donacion SET imagen = 'img/moneda-chincha.jpg'
    WHERE recompensa = 'Reconocimiento Curaca' AND (imagen IS NULL OR imagen = '');

-- ============================================================
-- TALLERES INICIALES (editables desde admin.html)
-- ============================================================
INSERT INTO public.talleres (nombre, descripcion, fecha, horario, lugar, precio, cupos, activo)
SELECT 'Taller de cerámica precolombina', 'Sesión de cerámica con técnica Chincha: amasado, modelado y acabado de piezas.', NULL, '3:00 - 5:00 p.m.', 'Mirador El Centinela, Km 185', 10, 20, TRUE
WHERE NOT EXISTS (SELECT 1 FROM public.talleres WHERE nombre = 'Taller de cerámica precolombina');

INSERT INTO public.talleres (nombre, descripcion, fecha, horario, lugar, precio, cupos, activo)
SELECT 'Jornada de limpieza de Huancor', 'Faena comunitaria para limpiar y proteger la huaca de Huancor.', NULL, 'Por confirmar', 'Huancor', 0, NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM public.talleres WHERE nombre = 'Jornada de limpieza de Huancor');

INSERT INTO public.talleres (nombre, descripcion, fecha, horario, lugar, precio, cupos, activo)
SELECT 'Día de la Identidad Regional', 'Jornada de difusión de la cultura chincha en colegios y plazas.', NULL, 'Por confirmar', 'Colegios y plazas de Chincha', 0, NULL, TRUE
WHERE NOT EXISTS (SELECT 1 FROM public.talleres WHERE nombre = 'Día de la Identidad Regional');

-- ============================================================
-- COMENTARIOS
-- ============================================================
COMMENT ON TABLE public.donaciones IS 'Donaciones con premio, imagen, dirección de entrega y código Yape; el equipo verifica el comprobante';
COMMENT ON TABLE public.talleres IS 'Talleres publicados por el panel admin y visibles para clientes';
COMMENT ON TABLE public.niveles_donacion IS 'Premios/recompensas de donación con imagen, creados por el panel admin';
COMMENT ON TABLE public.inscripciones_taller IS 'Clientes inscritos a talleres; incluye código Yape cuando el taller es de pago';

-- ============================================================
-- VERIFICACIÓN DESDE EL PANEL / SQL EDITOR (service role)
-- ============================================================
-- Ver una donación por su código:
--   SELECT * FROM public.donaciones WHERE codigo = 'DON-20261128-ABCD';
-- Marcar una donación como verificada:
--   UPDATE public.donaciones
--      SET estado = 'verificado', verificado_por = 'Equipo HA', verificado_en = NOW()
--    WHERE codigo = 'DON-20261128-ABCD';
-- Atender una inscripción a taller:
--   UPDATE public.inscripciones_taller
--      SET estado = 'confirmado'
--    WHERE codigo = 'INS-20261128-ABCD';
