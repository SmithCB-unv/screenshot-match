// Capa Repository: contratos y adaptadores de acceso a datos (equivalentes a JpaRepository).
import { supabase } from "@/integrations/supabase/client";
import { Clase, Membresia, Reserva, Rutina, Usuario, type PlanNombre } from "@/domain/models";

export type ResultadoRegistro = { sesionActiva: boolean; usuarioExistente: boolean };
export type EventoSesion = "SIGNED_IN" | "SIGNED_OUT" | "USER_UPDATED";

export interface IAuthRepository {
  registrar(nombre: string, correo: string, password: string, redirectUrl: string): Promise<ResultadoRegistro>;
  iniciarSesion(correo: string, password: string): Promise<void>;
  recuperarContrasena(correo: string, redirectUrl: string): Promise<void>;
  actualizarContrasena(password: string): Promise<void>;
  cerrarSesion(): Promise<void>;
  obtenerUsuarioId(): Promise<string | null>;
  suscribirseCambios(callback: (evento: EventoSesion) => void): () => void;
}

export interface IUsuarioRepository {
  findMe(): Promise<Usuario>;
  update(nombre: string, telefono: string | null): Promise<void>;
}

export interface IMembresiaRepository {
  findMine(): Promise<Membresia | null>;
  renovar(plan: PlanNombre, meses: number): Promise<string>;
}

export interface IClaseRepository {
  findUpcoming(): Promise<Clase[]>;
}

export interface IReservaRepository {
  findMine(): Promise<Reserva[]>;
  reservar(claseId: string): Promise<void>;
  cancelar(reservaId: string): Promise<void>;
}

export interface IRutinaRepository {
  findMine(): Promise<Rutina[]>;
}

type ClaseRow = {
  id: string; nombre: string; instructor: string; fecha: string; hora: string;
  capacidad_maxima: number; cupos_disponibles: number;
};

const toClase = (r: ClaseRow) =>
  new Clase(r.id, r.nombre, r.instructor, r.fecha, r.hora.slice(0, 5), r.capacidad_maxima, r.cupos_disponibles);

abstract class SupabaseRepository {
  protected fail(error: { message: string } | null): void {
    if (error) throw new Error(error.message);
  }

  protected async uid(): Promise<string> {
    const { data, error } = await supabase.auth.getUser();
    this.fail(error);
    if (!data.user) throw new Error("No autenticado");
    return data.user.id;
  }
}

export class SupabaseAuthRepository implements IAuthRepository {
  async registrar(nombre: string, correo: string, password: string, redirectUrl: string): Promise<ResultadoRegistro> {
    const { data, error } = await supabase.auth.signUp({
      email: correo,
      password,
      options: { emailRedirectTo: redirectUrl, data: { nombre } },
    });
    if (error) throw new Error(error.message);
    return { sesionActiva: Boolean(data.session), usuarioExistente: data.user?.identities?.length === 0 };
  }

  async iniciarSesion(correo: string, password: string): Promise<void> {
    const { error } = await supabase.auth.signInWithPassword({ email: correo, password });
    if (error) throw new Error(error.message);
  }

  async recuperarContrasena(correo: string, redirectUrl: string): Promise<void> {
    const { error } = await supabase.auth.resetPasswordForEmail(correo, { redirectTo: redirectUrl });
    if (error) throw new Error(error.message);
  }

  async actualizarContrasena(password: string): Promise<void> {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw new Error(error.message);
  }

  async cerrarSesion(): Promise<void> {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  }

  async obtenerUsuarioId(): Promise<string | null> {
    const { data } = await supabase.auth.getUser();
    return data.user?.id ?? null;
  }

  suscribirseCambios(callback: (evento: EventoSesion) => void): () => void {
    const { data } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "SIGNED_IN" || evento === "SIGNED_OUT" || evento === "USER_UPDATED") callback(evento);
    });
    return () => data.subscription.unsubscribe();
  }
}

export class SupabaseUsuarioRepository extends SupabaseRepository implements IUsuarioRepository {
  async findMe(): Promise<Usuario> {
    const id = await this.uid();
    const { data, error } = await supabase.from("usuarios").select("*").eq("id", id).single();
    this.fail(error);
    if (!data) throw new Error("No se encontró el perfil");
    return new Usuario(data.id, data.nombre, data.correo, data.telefono, data.created_at);
  }

  async update(nombre: string, telefono: string | null): Promise<void> {
    const id = await this.uid();
    const { error } = await supabase.from("usuarios").update({ nombre, telefono }).eq("id", id);
    this.fail(error);
  }
}

export class SupabaseMembresiaRepository extends SupabaseRepository implements IMembresiaRepository {
  async findMine(): Promise<Membresia | null> {
    const id = await this.uid();
    const { data, error } = await supabase
      .from("membresias").select("*").eq("usuario_id", id)
      .order("fecha_fin", { ascending: false }).limit(1).maybeSingle();
    this.fail(error);
    return data ? new Membresia(data.id, data.usuario_id, data.plan as PlanNombre, data.fecha_inicio, data.fecha_fin) : null;
  }

  async renovar(_plan: PlanNombre, _meses: number): Promise<string> {
    // Kept for contract compatibility; live activation needs a verified payment flow.
    throw new Error("La simulación no modifica la membresía. La activación requiere un pago verificado.");
  }
}

export class SupabaseClaseRepository implements IClaseRepository {
  async findUpcoming(): Promise<Clase[]> {
    const hoy = new Date().toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from("clases").select("*").gte("fecha", hoy).order("fecha").order("hora");
    if (error) throw new Error(error.message);
    return (data ?? []).map(toClase);
  }
}

export class SupabaseReservaRepository extends SupabaseRepository implements IReservaRepository {
  async findMine(): Promise<Reserva[]> {
    const id = await this.uid();
    const { data, error } = await supabase
      .from("reservas").select("id, usuario_id, fecha_reserva, clases(*)").eq("usuario_id", id);
    this.fail(error);
    return (data ?? [])
      .filter((r) => r.clases)
      .map((r) => new Reserva(r.id, r.usuario_id, toClase(r.clases as ClaseRow), r.fecha_reserva))
      .sort((a, b) => (a.clase.fecha + a.clase.hora).localeCompare(b.clase.fecha + b.clase.hora));
  }

  async reservar(claseId: string): Promise<void> {
    const { error } = await supabase.rpc("reservar_clase", { p_clase_id: claseId });
    this.fail(error);
  }

  async cancelar(reservaId: string): Promise<void> {
    const { error } = await supabase.rpc("cancelar_reserva", { p_reserva_id: reservaId });
    this.fail(error);
  }
}

export class SupabaseRutinaRepository extends SupabaseRepository implements IRutinaRepository {
  async findMine(): Promise<Rutina[]> {
    const id = await this.uid();
    const { data, error } = await supabase.from("rutinas").select("*").eq("usuario_id", id);
    this.fail(error);
    return (data ?? []).map(
      (r) => new Rutina(r.id, r.usuario_id, r.nombre_rutina, r.ejercicio, r.series, r.repeticiones, r.observaciones),
    );
  }
}

// Composición raíz: la aplicación web usa los adaptadores persistentes.
export const authRepository = new SupabaseAuthRepository();
export const usuarioRepository = new SupabaseUsuarioRepository();
export const membresiaRepository = new SupabaseMembresiaRepository();
export const claseRepository = new SupabaseClaseRepository();
export const reservaRepository = new SupabaseReservaRepository();
export const rutinaRepository = new SupabaseRutinaRepository();
