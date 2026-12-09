import { beforeEach, describe, expect, it } from "vitest";
import { Clase } from "@/domain/models";
import { InMemoryClaseRepository, InMemoryReservaRepository } from "@/repositories/memory";
import { ReservaService } from "@/services";

let yoga: Clase;
let service: ReservaService;

beforeEach(() => {
  yoga = new Clase("yoga", "Yoga", "Laura", "2026-12-20", "08:00", 20, 1);
  const clases = new InMemoryClaseRepository([yoga]);
  service = new ReservaService(new InMemoryReservaRepository("usuario-1", clases));
});

describe("ReservaService con repositorio en memoria", () => {
  it("descuenta un cupo al reservar", async () => {
    await service.reservar(yoga.id);
    expect(yoga.cuposDisponibles).toBe(0);
    expect(await service.listar()).toHaveLength(1);
  });

  it("rechaza una reserva duplicada", async () => {
    await service.reservar(yoga.id);
    await expect(service.reservar(yoga.id)).rejects.toThrow("Ya tienes una reserva en esta clase");
    expect(yoga.cuposDisponibles).toBe(0);
  });

  it("impide sobrecupo cuando no quedan cupos", async () => {
    await service.reservar(yoga.id);
    const otroUsuario = new ReservaService(new InMemoryReservaRepository("usuario-2", new InMemoryClaseRepository([yoga])));
    await expect(otroUsuario.reservar(yoga.id)).rejects.toThrow("No hay cupos disponibles");
    expect(yoga.cuposDisponibles).toBe(0);
    expect(yoga.tieneCupos()).toBe(false);
  });

  it("libera el cupo al cancelar", async () => {
    await service.reservar(yoga.id);
    const [reserva] = await service.listar();
    if (!reserva) throw new Error("Se esperaba una reserva");
    await service.cancelar(reserva.id);
    expect(yoga.cuposDisponibles).toBe(1);
    expect(await service.listar()).toHaveLength(0);
  });
});
