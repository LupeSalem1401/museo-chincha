-- ============================================================
-- SUPABASE · PCULTURA (HA · Chincha Milenaria)
-- ============================================================
-- Ejecutar completo en Supabase > SQL Editor.
-- Crea:
--   * public.proyectos        -> catálogo de proyectos para el formulario
--   * public.donaciones       -> consultas de donación (con nivel/recompensa)
--   * public.participaciones  -> consultas para participar en proyectos
--
-- Seguridad (RLS):
--   * El sitio público solo puede INSERTAR donaciones/participaciones.
--   * Nadie con la anon key puede leer, editar ni borrar esos registros.
--   * El equipo (service_role / panel admin) sí puede leer y verificar.
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ============================================================
-- TABLA: proyectos
-- ============================================================
CREATE TABLE IF NOT EXISTS public.proyectos (
    id          TEXT PRIMARY KEY,
    nombre      TEXT NOT NULL,
    descripcion TEXT,
    activo      BOOLEAN NOT NULL DEFAULT TRUE,
    orden       INT NOT NULL DEFAULT 0,
    creado_en   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLA: donaciones
-- ============================================================
CREATE TABLE IF NOT EXISTS public.donaciones (
    id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo                 TEXT NOT NULL UNIQUE,
    nombre                 TEXT NOT NULL,
    email                  TEXT NOT NULL,
    telefono               TEXT,
    tipo_donacion          TEXT NOT NULL DEFAULT 'yape'
        CHECK (tipo_donacion IN ('yape', 'plin', 'transferencia', 'efectivo', 'otro')),
    monto                  NUMERIC(10, 2)
        CHECK (monto IS NULL OR monto >= 0),
    nivel_recompensa       TEXT NOT NULL,
    referencia_comprobante TEXT,
    mensaje                TEXT,
    acepta_terminos        BOOLEAN NOT NULL DEFAULT FALSE,
    estado                 TEXT NOT NULL DEFAULT 'pendiente'
        CHECK (estado IN ('pendiente', 'verificado', 'rechazado')),
    verificado_por         TEXT,
    verificado_en          TIMESTAMPTZ,
    creado_en              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- TABLA: participaciones
-- ============================================================
CREATE TABLE IF NOT EXISTS public.participaciones (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo          TEXT NOT NULL UNIQUE,
    nombre          TEXT NOT NULL,
    email           TEXT NOT NULL,
    telefono        TEXT,
    proyecto_id     TEXT REFERENCES public.proyectos(id) ON DELETE SET NULL,
    proyecto        TEXT NOT NULL,
    rol             TEXT NOT NULL
        CHECK (rol IN ('voluntario', 'tallerista', 'investigador', 'difusion', 'logistica', 'otro')),
    disponibilidad  TEXT,
    mensaje         TEXT NOT NULL,
    acepta_terminos BOOLEAN NOT NULL DEFAULT FALSE,
    estado          TEXT NOT NULL DEFAULT 'nuevo'
        CHECK (estado IN ('nuevo', 'contactado', 'aprobado', 'rechazado')),
    creado_en       TIMESTAMPTZ NOT NULL DEFAULT NOW()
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
-- TABLA: niveles_donacion (niveles y montos de donación)
-- ============================================================
CREATE TABLE IF NOT EXISTS public.niveles_donacion (
    id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nivel        TEXT NOT NULL UNIQUE,
    monto_minimo NUMERIC(10, 2) NOT NULL DEFAULT 0
        CHECK (monto_minimo >= 0),
    recompensa   TEXT NOT NULL,
    descripcion  TEXT,
    orden        INT NOT NULL DEFAULT 0,
    activo       BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- ÍNDICES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_donaciones_estado ON public.donaciones(estado, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_participaciones_estado ON public.participaciones(estado, creado_en DESC);
CREATE INDEX IF NOT EXISTS idx_participaciones_proyecto ON public.participaciones(proyecto_id);
CREATE INDEX IF NOT EXISTS idx_talleres_activo ON public.talleres(activo, fecha);
CREATE INDEX IF NOT EXISTS idx_niveles_donacion_orden ON public.niveles_donacion(activo, orden);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
ALTER TABLE public.proyectos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.participaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.talleres ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.niveles_donacion ENABLE ROW LEVEL SECURITY;

-- Proyectos: lectura pública de los activos
DROP POLICY IF EXISTS "proyectos lectura publica" ON public.proyectos;
CREATE POLICY "proyectos lectura publica" ON public.proyectos
    FOR SELECT TO anon, authenticated
    USING (activo = TRUE);

-- Donaciones: cualquiera puede crear una consulta pendiente
DROP POLICY IF EXISTS "donaciones insertar publico" ON public.donaciones;
CREATE POLICY "donaciones insertar publico" ON public.donaciones
    FOR INSERT TO anon, authenticated
    WITH CHECK (estado = 'pendiente' AND acepta_terminos = TRUE);

-- Participaciones: cualquiera puede crear una consulta nueva
DROP POLICY IF EXISTS "participaciones insertar publico" ON public.participaciones;
CREATE POLICY "participaciones insertar publico" ON public.participaciones
    FOR INSERT TO anon, authenticated
    WITH CHECK (estado = 'nuevo' AND acepta_terminos = TRUE);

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

-- Sin políticas de SELECT/UPDATE/DELETE para anon:
-- las consultas solo se leen/gestionan con service_role (panel admin).

-- ============================================================
-- PERMISOS DE TABLA (necesarios además de las políticas RLS)
-- ============================================================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT ON public.proyectos TO anon, authenticated;
GRANT INSERT ON public.donaciones TO anon, authenticated;
GRANT INSERT ON public.participaciones TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.talleres TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.niveles_donacion TO anon, authenticated;

-- ============================================================
-- DATOS INICIALES DE PROYECTOS
-- ============================================================
INSERT INTO public.proyectos (id, nombre, descripcion, orden) VALUES
    ('huancor',   'Jornada de limpieza de Huancor',       'Faena comunitaria para limpiar y proteger la huaca de Huancor.', 1),
    ('mama-cocha','Mama Cocha: el mar como madre',         'Difusión del vínculo entre el mar, la pesca y la identidad del valle.', 2),
    ('identidad', 'Día de la Identidad Regional',          'Jornada de difusión de la cultura chincha en colegios y plazas.', 3),
    ('ceramica',  'Taller de cerámica precolombina',       'Sesiones de cerámica con técnica Chincha en el Mirador El Centinela.', 4),
    ('moneda',    'Proyecto Moneda',                       'Investigación y puesta en valor de la numismática del valle.', 5)
ON CONFLICT (id) DO NOTHING;

-- ============================================================
-- NIVELES DE DONACIÓN INICIALES (editable desde admin.html)
-- ============================================================
INSERT INTO public.niveles_donacion (nivel, monto_minimo, recompensa, descripcion, orden) VALUES
    ('Chasqui', 20,  'Agradecimiento digital', 'Aporte inicial para materiales y difusión.', 1),
    ('Tejedor', 50,  'Imán HA',                'Imán con motivos de la Huaca Centinela o el escudo Chincha.', 2),
    ('Guardián', 90, 'Llavero HA',             'Llavero con fauna y guardianes chincha.', 3),
    ('Mercader', 200,'Taller de cerámica',     'Sesión de cerámica precolombina técnica Chincha.', 4),
    ('Curaca', 350,  'Reconocimiento Curaca',  'Mención en muro, certificado HA o réplica según colaboración.', 5)
ON CONFLICT (nivel) DO NOTHING;

-- ============================================================
-- COMENTARIOS
-- ============================================================
COMMENT ON TABLE public.proyectos IS 'Proyectos disponibles para postular como participante';
COMMENT ON TABLE public.donaciones IS 'Consultas de donación con nivel/recompensa; el equipo verifica el comprobante';
COMMENT ON TABLE public.participaciones IS 'Consultas de personas interesadas en participar en los proyectos';

-- ============================================================
-- VERIFICACIÓN DESDE EL PANEL / SQL EDITOR (service role)
-- ============================================================
-- Ver una donación por su código:
--   SELECT * FROM public.donaciones WHERE codigo = 'DON-20261128-ABCD';
-- Marcar una donación como verificada:
--   UPDATE public.donaciones
--      SET estado = 'verificado', verificado_por = 'Equipo HA', verificado_en = NOW()
--    WHERE codigo = 'DON-20261128-ABCD';
-- Atender una participación:
--   UPDATE public.participaciones
--      SET estado = 'contactado'
--    WHERE codigo = 'PAR-20261128-ABCD';

