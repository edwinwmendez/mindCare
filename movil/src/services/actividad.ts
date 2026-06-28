// src/services/actividad.ts
// Helper compartido para el historial de actividad del usuario (sesiones,
// evaluaciones y ejercicios), unificado y ordenado por fecha. Lo usan Inicio
// (actividad reciente) e Historial.

import { brandColors } from '@/constants/theme';
import { supabase } from '@/services/supabase';

export type ItemActividad = {
  id: string;
  tipo: 'sesion' | 'evaluacion' | 'actividad';
  titulo: string;
  subtitulo: string;
  fecha: number;
  icono: string;
  color: string;
  sesionId?: string;
  evaluacionId?: string;
  categoria?: string;
};

export async function obtenerActividad(userId: string, limite = 20): Promise<ItemActividad[]> {
  const [ses, evs, acts] = await Promise.all([
    supabase
      .from('sesiones')
      .select('id_sesion, categoria, fecha_inicio, duracion')
      .eq('id_usuario', userId)
      .order('fecha_inicio', { ascending: false })
      .limit(limite),
    supabase
      .from('evaluaciones')
      .select('id_evaluacion, tipo, nivel_riesgo, puntuacion, fecha')
      .eq('id_usuario', userId)
      .order('fecha', { ascending: false })
      .limit(limite),
    supabase
      .from('actividades')
      .select('id_actividad, tipo, completada, fecha')
      .eq('id_usuario', userId)
      .order('fecha', { ascending: false })
      .limit(limite),
  ]);

  const lista: ItemActividad[] = [];

  (ses.data ?? []).forEach((s) =>
    lista.push({
      id: `s-${s.id_sesion}`,
      tipo: 'sesion',
      titulo: 'Conversación con MindCare',
      subtitulo: s.duracion
        ? `Tema de ${s.categoria} · ${Math.max(1, Math.round(s.duracion / 60))} min`
        : `Tema de ${s.categoria}`,
      fecha: new Date(s.fecha_inicio).getTime(),
      icono: '💬',
      color: brandColors.catGeneral,
      sesionId: s.id_sesion,
      categoria: s.categoria,
    }),
  );

  (evs.data ?? []).forEach((e) =>
    lista.push({
      id: `e-${e.id_evaluacion}`,
      tipo: 'evaluacion',
      titulo: `Cuestionario ${e.tipo}`,
      subtitulo: `${e.nivel_riesgo} · ${e.puntuacion} pts`,
      fecha: new Date(e.fecha).getTime(),
      icono: '✓',
      color: brandColors.catAnsiedad,
      evaluacionId: e.id_evaluacion,
    }),
  );

  (acts.data ?? []).forEach((a) =>
    lista.push({
      id: `a-${a.id_actividad}`,
      tipo: 'actividad',
      titulo: a.tipo,
      subtitulo: a.completada ? 'Ejercicio completado' : 'En progreso',
      fecha: new Date(a.fecha).getTime(),
      icono: '🧘',
      color: brandColors.catEstres,
    }),
  );

  lista.sort((x, y) => y.fecha - x.fecha);
  return lista;
}
