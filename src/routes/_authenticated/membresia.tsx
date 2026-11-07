import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { AppShell, Panel } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";
import { PLANES, type PlanNombre } from "@/domain/models";
import { calcularRenovacion, formatoCOP } from "@/services/membresia.rules";
import { MembresiaRepository } from "@/repositories";
import { membresiaQuery } from "@/services/queries";
import { fechaLarga, seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/membresia")({
  head: () => seo("Mi Membresía", "Estado de tu plan y simulación de renovación."),
  component: MembresiaPage,
});

const MESES = [1, 3, 6, 12];

function MembresiaPage() {
  const qc = useQueryClient();
  const { data: m, isLoading } = useQuery(membresiaQuery);
  const [plan, setPlan] = useState<PlanNombre>("Premium");
  const [meses, setMeses] = useState(1);
  const sim = calcularRenovacion(plan, meses, m?.fechaFin ?? null);
  const renovar = useMutation({
    mutationFn: () => MembresiaRepository.renovar(plan, meses),
    onSuccess: (fin) => { toast.success(`Renovación simulada. Nuevo vencimiento: ${fechaLarga(fin)}`); qc.invalidateQueries({ queryKey: ["membresia"] }); },
    onError: (e) => toast.error(e.message),
  });

  const estado = m?.estado();
  const total = m ? Math.max(1, (new Date(m.fechaFin).getTime() - new Date(m.fechaInicio).getTime()) / 86400000) : 1;

  return (
    <AppShell title="Mi Membresía">
      <div className="grid gap-6 lg:grid-cols-5">
        <Panel className="lg:col-span-2">
          {isLoading ? <p className="text-muted-foreground">Cargando…</p> : m ? (
            <>
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold">Plan {m.plan}</h2>
                <Badge variant={estado === "Activa" ? "success" : "danger"}>{estado}</Badge>
              </div>
              <dl className="mt-5 grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-muted-foreground">Inicio</dt><dd className="font-semibold">{fechaLarga(m.fechaInicio)}</dd></div>
                <div><dt className="text-muted-foreground">Finalización</dt><dd className="font-semibold">{fechaLarga(m.fechaFin)}</dd></div>
              </dl>
              <p className="mt-6 text-4xl font-extrabold text-primary">{m.diasRestantes()}<span className="ml-2 text-base font-medium text-muted-foreground">días restantes</span></p>
              <Progress className="mt-3" value={(m.diasRestantes() / total) * 100} aria-label="Tiempo restante" />
            </>
          ) : <p>No tienes membresía registrada.</p>}
        </Panel>

        <Panel className="lg:col-span-3">
          <h2 className="text-lg font-bold">Simular renovación</h2>
          <p className="text-sm text-muted-foreground">Sin pagos reales: solo calculamos el costo y la nueva fecha.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3" role="radiogroup" aria-label="Plan">
            {(Object.keys(PLANES) as PlanNombre[]).map((p) => (
              <button key={p} role="radio" aria-checked={plan === p} onClick={() => setPlan(p)}
                className={cn("rounded-lg border-2 p-4 text-left transition-colors", plan === p ? "border-primary bg-secondary" : "border-border hover:border-primary/40")}>
                <p className="font-bold">{p}</p>
                <p className="text-sm text-muted-foreground">{formatoCOP(PLANES[p].precioMensual)}/mes</p>
                <ul className="mt-2 space-y-0.5 text-xs text-muted-foreground">{PLANES[p].beneficios.map((b) => <li key={b}>• {b}</li>)}</ul>
              </button>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2" role="radiogroup" aria-label="Duración">
            {MESES.map((n) => (
              <Button key={n} variant={meses === n ? "default" : "outline"} size="sm" onClick={() => setMeses(n)} role="radio" aria-checked={meses === n}>
                {n} {n === 1 ? "mes" : "meses"}
              </Button>
            ))}
          </div>
          <div className="mt-5 grid gap-3 rounded-lg bg-muted p-4 text-sm sm:grid-cols-3">
            <div><p className="text-muted-foreground">Subtotal</p><p className="font-semibold">{formatoCOP(sim.bruto)}</p></div>
            <div><p className="text-muted-foreground">Costo estimado {sim.descuento > 0 && `(-${sim.descuento * 100}%)`}</p><p className="text-lg font-bold text-primary">{formatoCOP(sim.costo)}</p></div>
            <div><p className="text-muted-foreground">Nuevo vencimiento</p><p className="font-semibold">{fechaLarga(sim.nuevaFechaFin)}</p></div>
          </div>
          <Button className="mt-4 w-full bg-success text-success-foreground hover:bg-success/90 sm:w-auto" onClick={() => renovar.mutate()} disabled={renovar.isPending}>
            Confirmar renovación simulada
          </Button>
        </Panel>
      </div>
    </AppShell>
  );
}
