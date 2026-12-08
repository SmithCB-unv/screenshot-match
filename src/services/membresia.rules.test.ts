import { describe, expect, it } from "vitest";
import { CalculadoraRenovacion } from "./membresia.rules";
import { Membresia, Clase } from "@/domain/models";

const hoy = new Date(2026, 0, 15);
const calculadora = new CalculadoraRenovacion();

describe("Renovación de membresía", () => {
  it("extiende desde la fecha de fin si aún está activa", () => {
    expect(calculadora.calcular("Básico", 1, "2026-01-20", hoy).nuevaFechaFin).toBe("2026-02-20");
  });
  it("extiende desde hoy si está vencida", () => {
    expect(calculadora.calcular("Premium", 3, "2025-12-01", hoy).nuevaFechaFin).toBe("2026-04-15");
  });
  it("aplica 15% de descuento a 12 meses VIP", () => {
    expect(calculadora.calcular("VIP", 12, null, hoy).costo).toBe(1836000);
  });
});

describe("Membresía y clase", () => {
  it("marca vencida cuando la fecha fin pasó", () => {
    expect(new Membresia("1", "u", "Básico", "2025-12-01", "2026-01-14").estado(hoy)).toBe("Vencida");
  });
  it("calcula días restantes", () => {
    expect(new Membresia("1", "u", "Básico", "2026-01-01", "2026-01-25").diasRestantes(hoy)).toBe(10);
  });
  it("sin cupos no se puede reservar", () => {
    expect(new Clase("c", "Yoga", "L", "2026-01-16", "08:00", 20, 0).tieneCupos()).toBe(false);
  });
});
