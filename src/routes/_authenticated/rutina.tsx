import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell, Empty, Panel } from "@/components/AppShell";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { rutinaQuery } from "@/services/queries";
import type { Rutina } from "@/domain/models";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/rutina")({
  head: () => seo("Mi Rutina", "Tu rutina de entrenamiento asignada."),
  component: RutinaPage,
});

function RutinaPage() {
  const { data = [], isLoading } = useQuery(rutinaQuery);
  const grupos = data.reduce<Record<string, Rutina[]>>((a, r) => ((a[r.nombreRutina] ??= []).push(r), a), {});

  return (
    <AppShell title="Mi Rutina">
      {isLoading ? <p className="text-muted-foreground">Cargando…</p> : data.length === 0 ? (
        <Empty>No tienes rutinas asignadas actualmente</Empty>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {Object.entries(grupos).map(([nombre, items]) => (
            <Panel key={nombre}>
              <h2 className="mb-3 text-lg font-bold text-primary">{nombre}</h2>
              <Table>
                <TableHeader>
                  <TableRow><TableHead>Ejercicio</TableHead><TableHead>Series</TableHead><TableHead>Reps</TableHead><TableHead>Observaciones</TableHead></TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.ejercicio}</TableCell>
                      <TableCell>{r.series}</TableCell>
                      <TableCell>{r.repeticiones}</TableCell>
                      <TableCell className="text-muted-foreground">{r.observaciones}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Panel>
          ))}
        </div>
      )}
    </AppShell>
  );
}
