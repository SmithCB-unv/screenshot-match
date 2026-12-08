import { DESCUENTOS, PLANES, type PlanNombre } from "@/domain/models";

const fmt = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

/** Objeto de servicio de dominio: calcula costo y vencimiento de una renovación. */
export class CalculadoraRenovacion {
  calcular(plan: PlanNombre, meses: number, fechaFinActual: string | null, hoy: Date = new Date()) {
    const descuento = DESCUENTOS[meses];
    if (descuento === undefined) throw new Error("Duración inválida");
    const bruto = PLANES[plan].precioMensual * meses;
    const costo = Math.round(bruto * (1 - descuento));
    const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
    const fin = fechaFinActual ? new Date(`${fechaFinActual}T00:00:00`) : h;
    const base = fin > h ? fin : h;
    const nueva = new Date(base.getFullYear(), base.getMonth() + meses, base.getDate());
    return { bruto, descuento, costo, nuevaFechaFin: fmt(nueva) };
  }
}

export const formatoCOP = (n: number) =>
  new Intl.NumberFormat("es-CO", { style: "currency", currency: "COP", maximumFractionDigits: 0 }).format(n);
