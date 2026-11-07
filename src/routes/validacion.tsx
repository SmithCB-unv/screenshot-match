import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, CircleDashed, Loader } from "lucide-react";
import { Panel, Logo } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { FUNCIONALIDADES, HISTORIAS, type EstadoHU } from "@/domain/historias";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/validacion")({
  head: () => seo("Validación del MVP", "Trazabilidad de historias de usuario y métricas del MVP de ArmonGym."),
  component: Validacion,
});

const ESTADO: Record<EstadoHU, { v: "success" | "warning" | "danger"; icon: typeof CheckCircle2 }> = {
  Completada: { v: "success", icon: CheckCircle2 },
  "En Desarrollo": { v: "warning", icon: Loader },
  Pendiente: { v: "danger", icon: CircleDashed },
};

function Validacion() {
  const total = HISTORIAS.length;
  const hechas = HISTORIAS.filter((h) => h.estado === "Completada").length;
  const pct = Math.round((hechas / total) * 100);
  const metricas = [
    ["Total de historias", total], ["Completadas", hechas], ["Pendientes", total - hechas],
    ["Avance", `${pct}%`], ["Funcionalidades", FUNCIONALIDADES.length],
  ] as const;

  return (
    <div className="min-h-screen">
      <header className="bg-hero px-5 py-6 text-primary-foreground">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link to="/"><Logo /></Link>
          <Link to="/dashboard" className="text-sm font-semibold underline">Ir a la app</Link>
        </div>
        <div className="mx-auto max-w-6xl pb-6 pt-10">
          <h1 className="text-3xl font-bold sm:text-4xl">Validación del MVP</h1>
          <p className="mt-2 opacity-85">Trazabilidad de las historias de usuario implementadas.</p>
        </div>
      </header>
      <main className="mx-auto max-w-6xl space-y-8 px-5 py-8">
        <section className="grid grid-cols-2 gap-3 md:grid-cols-5" aria-label="Métricas">
          {metricas.map(([l, v]) => (
            <Panel key={l} className="p-4"><p className="text-sm text-muted-foreground">{l}</p><p className="text-3xl font-extrabold text-primary">{v}</p></Panel>
          ))}
        </section>
        <Panel><div className="mb-2 flex justify-between text-sm font-semibold"><span>Progreso general</span><span>{pct}%</span></div><Progress value={pct} aria-label="Progreso" /></Panel>

        <section className="grid gap-4 lg:grid-cols-2">
          {HISTORIAS.map((h) => {
            const E = ESTADO[h.estado];
            return (
              <Panel key={h.id}>
                <div className="flex items-start justify-between gap-3">
                  <div><p className="text-xs font-bold text-muted-foreground">{h.id}</p><h2 className="text-lg font-bold">{h.titulo}</h2></div>
                  <Badge variant={E.v} className="gap-1"><E.icon className="size-3" />{h.estado}</Badge>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{h.descripcion}</p>
                <p className="mt-3 text-sm"><span className="font-semibold">Implementado: </span>{h.funcionalidad}</p>
                <ul className="mt-3 space-y-1 text-sm">
                  {h.criterios.map((c) => <li key={c} className="flex gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" />{c}</li>)}
                </ul>
                <a href={h.evidencia.ruta} className="mt-4 inline-block text-sm font-semibold text-primary underline">Evidencia: {h.evidencia.texto} →</a>
              </Panel>
            );
          })}
        </section>

        <Panel>
          <h2 className="mb-3 font-bold">Funcionalidades implementadas</h2>
          <div className="flex flex-wrap gap-2">{FUNCIONALIDADES.map((f) => <Badge key={f} variant="success">{f}</Badge>)}</div>
        </Panel>
      </main>
    </div>
  );
}
