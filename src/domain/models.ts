// Entidades del dominio (equivalentes a @Entity en Spring Boot).

export type PlanNombre = "Básico" | "Premium" | "VIP";
export type EstadoMembresia = "Activa" | "Vencida";

export const PLANES: Record<PlanNombre, { precioMensual: number; beneficios: string[] }> = {
  Básico: { precioMensual: 80000, beneficios: ["Zona de pesas", "Horario 6am–10pm"] },
  Premium: { precioMensual: 120000, beneficios: ["Todo Básico", "Clases grupales ilimitadas"] },
  VIP: { precioMensual: 180000, beneficios: ["Todo Premium", "Entrenador personal", "Spa"] },
};

/** Descuento por duración (meses → porcentaje). */
export const DESCUENTOS: Record<number, number> = { 1: 0, 3: 0.05, 6: 0.1, 12: 0.15 };

const DIA_MS = 86_400_000;
const toDate = (s: string) => new Date(`${s}T00:00:00`);

export class Usuario {
  constructor(
    public id: string,
    public nombre: string,
    public correo: string,
    public telefono: string | null,
    public createdAt: string,
  ) {}
}

export class Membresia {
  constructor(
    public id: string,
    public usuarioId: string,
    public plan: PlanNombre,
    public fechaInicio: string,
    public fechaFin: string,
  ) {}

  diasRestantes(hoy: Date = new Date()): number {
    const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    return Math.max(0, Math.round((toDate(this.fechaFin).getTime() - h.getTime()) / DIA_MS));
  }

  estado(hoy: Date = new Date()): EstadoMembresia {
    const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    return toDate(this.fechaFin).getTime() >= h.getTime() ? "Activa" : "Vencida";
  }
}

export class Clase {
  constructor(
    public id: string,
    public nombre: string,
    public instructor: string,
    public fecha: string,
    public hora: string,
    public capacidadMaxima: number,
    public cuposDisponibles: number,
  ) {}

  tieneCupos(): boolean {
    return this.cuposDisponibles > 0;
  }

  descontarCupo(): void {
    if (!this.tieneCupos()) throw new Error("No hay cupos disponibles");
    this.cuposDisponibles -= 1;
  }

  liberarCupo(): void {
    if (this.cuposDisponibles >= this.capacidadMaxima) throw new Error("La clase ya tiene todos sus cupos libres");
    this.cuposDisponibles += 1;
  }
}

export class Reserva {
  constructor(
    public id: string,
    public usuarioId: string,
    public clase: Clase,
    public fechaReserva: string,
  ) {}
}

export class Rutina {
  constructor(
    public id: string,
    public usuarioId: string,
    public nombreRutina: string,
    public ejercicio: string,
    public series: number,
    public repeticiones: number,
    public observaciones: string | null,
  ) {}
}
