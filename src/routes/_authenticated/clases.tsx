import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CalendarDays, Clock, LayoutGrid, User } from "lucide-react";
import { toast } from "sonner";
import { AppShell, Empty, Panel } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { Clase } from "@/domain/models";
import { ReservaRepository } from "@/repositories";
import { clasesQuery, reservasQuery } from "@/services/queries";
import { fechaLarga, seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/clases")({
  head: () => seo("Clases grupales", "Consulta y reserva clases grupales."),
  component: ClasesPage,
});

function useReservar() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (c: Clase) => ReservaRepository.reservar(c.id),
    onSuccess: (_d, c) => {
      toast.success(`Reserva confirmada: ${c.nombre}, ${fechaLarga(c.fecha)} ${c.hora}`);
      qc.invalidateQueries({ queryKey: ["clases"] });
      qc.invalidateQueries({ queryKey: ["reservas"] });
    },
    onError: (e) => toast.error(e.message),
  });
}

function Cupos({ c }: { c: Clase }) {
  if (!c.tieneCupos()) return <Badge variant="danger">Sin cupos</Badge>;
  return <Badge variant={c.cuposDisponibles <= 3 ? "warning" : "success"}>{c.cuposDisponibles}/{c.capacidadMaxima} cupos</Badge>;
}

function ClasesPage() {
  const { data: clases = [], isLoading } = useQuery(clasesQuery);
  const { data: reservas = [] } = useQuery(reservasQuery);
  const reservadas = new Set(reservas.map((r) => r.clase.id));
  const reservar = useReservar();

  const accion = (c: Clase) =>
    reservadas.has(c.id) ? <Badge variant="secondary">Reservada</Badge> : (
      <Button size="sm" disabled={!c.tieneCupos() || reservar.isPending} onClick={() => reservar.mutate(c)}>Reservar</Button>
    );

  const porDia = clases.reduce<Record<string, Clase[]>>((acc, c) => ((acc[c.fecha] ??= []).push(c), acc), {});

  return (
    <AppShell title="Clases grupales">
      {isLoading ? <p className="text-muted-foreground">Cargando…</p> : clases.length === 0 ? <Empty>No hay clases programadas.</Empty> : (
        <Tabs defaultValue="tarjetas">
          <TabsList>
            <TabsTrigger value="tarjetas"><LayoutGrid className="mr-1.5 size-4" />Tarjetas</TabsTrigger>
            <TabsTrigger value="calendario"><CalendarDays className="mr-1.5 size-4" />Calendario</TabsTrigger>
          </TabsList>
          <TabsContent value="tarjetas" className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {clases.map((c) => (
              <Panel key={c.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2"><h2 className="text-lg font-bold">{c.nombre}</h2><Cupos c={c} /></div>
                <ul className="mt-3 flex-1 space-y-1.5 text-sm text-muted-foreground">
                  <li className="flex items-center gap-2"><User className="size-4" />{c.instructor}</li>
                  <li className="flex items-center gap-2"><CalendarDays className="size-4" />{fechaLarga(c.fecha)}</li>
                  <li className="flex items-center gap-2"><Clock className="size-4" />{c.hora}</li>
                </ul>
                <div className="mt-4">{accion(c)}</div>
              </Panel>
            ))}
          </TabsContent>
          <TabsContent value="calendario" className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            {Object.entries(porDia).map(([fecha, lista]) => (
              <Panel key={fecha} className="p-4">
                <h2 className="mb-3 border-b pb-2 font-bold capitalize text-primary">{fechaLarga(fecha)}</h2>
                <ul className="space-y-3">
                  {lista.map((c) => (
                    <li key={c.id} className="rounded-lg bg-muted p-3 text-sm">
                      <div className="flex justify-between font-semibold"><span>{c.hora} · {c.nombre}</span></div>
                      <p className="text-muted-foreground">{c.instructor}</p>
                      <div className="mt-2 flex items-center justify-between gap-2"><Cupos c={c} />{accion(c)}</div>
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}
          </TabsContent>
        </Tabs>
      )}
    </AppShell>
  );
}
