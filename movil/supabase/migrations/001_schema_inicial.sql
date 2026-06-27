-- =========================================================
-- MindCare — Script completo de base de datos
-- Ejecutar en Supabase SQL Editor (una sola vez)
-- =========================================================

-- ─── 1. TABLA USUARIOS ────────────────────────────────────
-- El id ES el auth.uid() de Supabase Auth.
-- Esto simplifica las políticas RLS: id = auth.uid()
CREATE TABLE IF NOT EXISTS usuarios (
  id           UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  correo       TEXT NOT NULL,
  fecha_registro TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Trigger: crear fila en usuarios automáticamente al registrarse
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.usuarios (id, correo)
  VALUES (NEW.id, NEW.email)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ─── 2. TABLA PERFILES ────────────────────────────────────
CREATE TABLE IF NOT EXISTS perfiles (
  id              UUID PRIMARY KEY REFERENCES usuarios(id) ON DELETE CASCADE,
  nombre          TEXT,
  edad            INTEGER CHECK (edad > 0 AND edad < 120),
  objetivos       TEXT,
  url_avatar      TEXT,
  preferencias    JSONB DEFAULT '{}',
  estado_hoy      TEXT,
  actualizado_en  TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger: crear perfil vacío al crear usuario
CREATE OR REPLACE FUNCTION handle_new_perfil()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.perfiles (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_usuario_created ON public.usuarios;
CREATE TRIGGER on_usuario_created
  AFTER INSERT ON public.usuarios
  FOR EACH ROW EXECUTE FUNCTION handle_new_perfil();

-- ─── 3. TABLA SESIONES ────────────────────────────────────
CREATE TABLE IF NOT EXISTS sesiones (
  id_sesion    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario   UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  categoria    TEXT NOT NULL DEFAULT 'general'
               CHECK (categoria IN ('estres','ansiedad','tristeza','relaciones','autoestima','general')),
  fecha_inicio TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  duracion     INTEGER,       -- segundos
  calificacion INTEGER CHECK (calificacion >= 1 AND calificacion <= 5),
  comentario   TEXT
);

-- ─── 4. TABLA MENSAJES ────────────────────────────────────
CREATE TABLE IF NOT EXISTS mensajes (
  id_mensaje   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_sesion    UUID NOT NULL REFERENCES sesiones(id_sesion) ON DELETE CASCADE,
  emisor       TEXT NOT NULL CHECK (emisor IN ('usuario', 'bot')),
  contenido    TEXT NOT NULL,
  fecha        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  safety_flag  BOOLEAN NOT NULL DEFAULT FALSE
);

-- ─── 5. TABLA EVALUACIONES ────────────────────────────────
CREATE TABLE IF NOT EXISTS evaluaciones (
  id_evaluacion      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario         UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo               TEXT NOT NULL CHECK (tipo IN ('PHQ-9', 'GAD-7')),
  puntuacion         INTEGER NOT NULL CHECK (puntuacion >= 0),
  nivel_riesgo       TEXT NOT NULL
                     CHECK (nivel_riesgo IN ('Mínimo', 'Leve', 'Moderado', 'Alto', 'Severo')),
  requiere_derivacion BOOLEAN NOT NULL DEFAULT FALSE,
  fecha              TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 6. TABLA ACTIVIDADES ─────────────────────────────────
CREATE TABLE IF NOT EXISTS actividades (
  id_actividad UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario   UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  tipo         TEXT NOT NULL,
  completada   BOOLEAN NOT NULL DEFAULT FALSE,
  fecha        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 7. TABLA DERIVACIONES ────────────────────────────────
CREATE TABLE IF NOT EXISTS derivaciones (
  id_derivacion  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario     UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  id_evaluacion  UUID REFERENCES evaluaciones(id_evaluacion) ON DELETE SET NULL,
  recurso        TEXT NOT NULL,
  motivo         TEXT,
  estado         TEXT NOT NULL DEFAULT 'pendiente',
  fecha          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ─── 8. TABLA NOTIFICACIONES ──────────────────────────────
CREATE TABLE IF NOT EXISTS notificaciones (
  id_notificacion UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  id_usuario      UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  mensaje         TEXT NOT NULL,
  hora_programada TEXT NOT NULL,   -- formato HH:MM
  frecuencia      TEXT NOT NULL,   -- 'diaria', 'semanal', etc.
  activa          BOOLEAN NOT NULL DEFAULT TRUE
);

-- ─── ÍNDICES para rendimiento ─────────────────────────────
CREATE INDEX IF NOT EXISTS idx_sesiones_usuario   ON sesiones(id_usuario);
CREATE INDEX IF NOT EXISTS idx_mensajes_sesion    ON mensajes(id_sesion);
CREATE INDEX IF NOT EXISTS idx_evaluaciones_usuario ON evaluaciones(id_usuario);
CREATE INDEX IF NOT EXISTS idx_derivaciones_usuario ON derivaciones(id_usuario);
CREATE INDEX IF NOT EXISTS idx_actividades_usuario  ON actividades(id_usuario);
CREATE INDEX IF NOT EXISTS idx_notificaciones_usuario ON notificaciones(id_usuario);

-- ─── ROW LEVEL SECURITY (RLS) ─────────────────────────────
-- Cada usuario solo accede a sus propias filas.
-- El patrón: id = auth.uid() o id_usuario = auth.uid()

ALTER TABLE usuarios      ENABLE ROW LEVEL SECURITY;
ALTER TABLE perfiles      ENABLE ROW LEVEL SECURITY;
ALTER TABLE sesiones      ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensajes      ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluaciones  ENABLE ROW LEVEL SECURITY;
ALTER TABLE actividades   ENABLE ROW LEVEL SECURITY;
ALTER TABLE derivaciones  ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificaciones ENABLE ROW LEVEL SECURITY;

-- Políticas USUARIOS
CREATE POLICY "usuarios: ver y editar propio"
  ON usuarios FOR ALL
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Políticas PERFILES
CREATE POLICY "perfiles: ver y editar propio"
  ON perfiles FOR ALL
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

-- Políticas SESIONES
CREATE POLICY "sesiones: ver y editar propias"
  ON sesiones FOR ALL
  USING (id_usuario = auth.uid())
  WITH CHECK (id_usuario = auth.uid());

-- Políticas MENSAJES (acceso via sesión propia)
CREATE POLICY "mensajes: ver propios"
  ON mensajes FOR SELECT
  USING (
    id_sesion IN (
      SELECT id_sesion FROM sesiones WHERE id_usuario = auth.uid()
    )
  );
CREATE POLICY "mensajes: insertar en sesión propia"
  ON mensajes FOR INSERT
  WITH CHECK (
    id_sesion IN (
      SELECT id_sesion FROM sesiones WHERE id_usuario = auth.uid()
    )
  );

-- Políticas EVALUACIONES
CREATE POLICY "evaluaciones: ver y crear propias"
  ON evaluaciones FOR ALL
  USING (id_usuario = auth.uid())
  WITH CHECK (id_usuario = auth.uid());

-- Políticas ACTIVIDADES
CREATE POLICY "actividades: ver y crear propias"
  ON actividades FOR ALL
  USING (id_usuario = auth.uid())
  WITH CHECK (id_usuario = auth.uid());

-- Políticas DERIVACIONES
CREATE POLICY "derivaciones: ver y crear propias"
  ON derivaciones FOR ALL
  USING (id_usuario = auth.uid())
  WITH CHECK (id_usuario = auth.uid());

-- Políticas NOTIFICACIONES
CREATE POLICY "notificaciones: ver y gestionar propias"
  ON notificaciones FOR ALL
  USING (id_usuario = auth.uid())
  WITH CHECK (id_usuario = auth.uid());

-- ─── VERIFICACIÓN FINAL ───────────────────────────────────
-- Ejecutar esto al final para confirmar que todo quedó bien:
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
