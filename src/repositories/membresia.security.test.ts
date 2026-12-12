import { describe, expect, it, vi } from "vitest";
import type { PlanNombre } from "@/domain/models";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));

import { SupabaseMembresiaRepository } from "./index";
import { MembresiaService } from "@/services";

describe("La simulación no activa una membresía real", () => {
  it("rechaza la renovación persistente para todos los planes y duraciones", async () => {
    const service = new MembresiaService(new SupabaseMembresiaRepository());
    const plans: PlanNombre[] = ["Básico", "Premium", "VIP"];
    for (const plan of plans) {
      for (const months of [1, 3, 6, 12]) {
        await expect(service.renovar(plan, months)).rejects.toThrow("La activación requiere un pago verificado");
      }
    }
    expect(rpc).not.toHaveBeenCalled();
  });

  it("conserva el cálculo académico sin invocar la renovación persistente", () => {
    const repository = new SupabaseMembresiaRepository();
    const renew = vi.spyOn(repository, "renovar");
    const service = new MembresiaService(repository);
    const simulation = service.simularRenovacion("VIP", 12, "2027-01-20", new Date(2026, 11, 12));
    expect(simulation.costo).toBe(1836000);
    expect(simulation.nuevaFechaFin).toBe("2028-01-20");
    expect(renew).not.toHaveBeenCalled();
    expect(rpc).not.toHaveBeenCalled();
  });
});