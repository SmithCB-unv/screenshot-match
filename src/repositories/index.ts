// Capa Repository: único punto de acceso a datos (equivale a JpaRepository).
import { supabase } from "@/integrations/supabase/client";
import { Clase, Membresia, Reserva, Rutina, Usuario, type PlanNombre } from "@/domain/models";

type ClaseRow = {
  id: string; nombre: string; instructor: string; fecha: string; hora: string;
  capacidad_maxima: number; cupos_disponibles: number;
};
const toClase = (r: ClaseRow) =>
  new Clase(r.id, r.nombre, r.instructor, r.fecha, r.hora.slice(0, 5), r.capacidad_maxima, r.cupos_disponibles);

const fail = (e: { message: string } | null) => {
  if (e) throw new Error(e.message);
};

export async function uid() {
  const { data } = await supabase.auth.getUser();
  if (!data.user) throw new Error("No autenticado");
  return data.user.id;
}

export const UsuarioRepository = {
  async findMe() {
    const id = await uid();
    const { data, error } = await supabase.from("usuarios").select("*").eq("id", id).single();
    fail(error);
    return new Usuario(data!.id, data!.nombre, data!.correo, data!.telefono, data!.created_at);
  },
  async update(nombre: string, telefono: string | null) {
    const id = await uid();
    const { error } = await supabase.from("usuarios").update({ nombre, telefono }).eq("id", id);
    fail(error);
  },
};

export const MembresiaRepository = {
  async findMine() {
    const id = await uid();
    const { data, error } = await supabase
      .from("membresias").select("*").eq("usuario_id", id)
      .order("fecha_fin", { ascending: false }).limit(1).maybeSingle();
    fail(error);
    return data ? new Membresia(data.id, data.usuario_id, data.plan as PlanNombre, data.fecha_inicio, data.fecha_fin) : null;
  },
  async renovar(plan: PlanNombre, meses: number) {
    const { data, error } = await supabase.rpc("renovar_membresia", { p_plan: plan, p_meses: meses });
    fail(error);
    return data as string;
  },
};

export const ClaseRepository = {
  async findUpcoming() {
    const hoy = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("clases").select("*").gte("fecha", hoy).order("fecha").order("hora");
    fail(error);
    return (data ?? []).map(toClase);
  },
};

export const ReservaRepository = {
  async findMine() {
    const id = await uid();
    const { data, error } = await supabase
      .from("reservas").select("id, usuario_id, fecha_reserva, clases(*)").eq("usuario_id", id);
    fail(error);
    return (data ?? [])
      .filter((r) => r.clases)
      .map((r) => new Reserva(r.id, r.usuario_id, toClase(r.clases as ClaseRow), r.fecha_reserva))
      .sort((a, b) => (a.clase.fecha + a.clase.hora).localeCompare(b.clase.fecha + b.clase.hora));
  },
  async reservar(claseId: string) {
    const { error } = await supabase.rpc("reservar_clase", { p_clase_id: claseId });
    fail(error);
  },
  async cancelar(reservaId: string) {
    const { error } = await supabase.rpc("cancelar_reserva", { p_reserva_id: reservaId });
    fail(error);
  },
};

export const RutinaRepository = {
  async findMine() {
    const id = await uid();
    const { data, error } = await supabase.from("rutinas").select("*").eq("usuario_id", id);
    fail(error);
    return (data ?? []).map(
      (r) => new Rutina(r.id, r.usuario_id, r.nombre_rutina, r.ejercicio, r.series, r.repeticiones, r.observaciones),
    );
  },
};
