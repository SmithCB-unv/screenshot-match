import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell, Empty, Panel } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ReservaRepository } from "@/repositories";
import { reservasQuery } from "@/services/queries";
import { fechaLarga, seo } from "@/lib/seo";

export const Route = createFileRoute("/_authenticated/reservas")({
  head: () => seo("Mis Reservas", "Consulta y cancela tus reservas activas."),
  component: Reservas,
});

function Reservas() {
  const qc = useQueryClient();
  const { data = [], isLoading } = useQuery(reservasQuery);
  const cancelar = useMutation({
    mutationFn: (id: string) => ReservaRepository.cancelar(id),
    onSuccess: () => {
      toast.success("Reserva cancelada. El cupo fue liberado.");
      qc.invalidateQueries({ queryKey: ["reservas"] });
      qc.invalidateQueries({ queryKey: ["clases"] });
    },
    onError: (e) => toast.error(e.message),
  });

  return (
    <AppShell title="Mis Reservas">
      {isLoading ? <p className="text-muted-foreground">Cargando…</p> : data.length === 0 ? (
        <Empty>No tienes reservas activas. <Link to="/clases" className="font-semibold text-primary underline">Ver clases</Link></Empty>
      ) : (
        <div className="space-y-3">
          {data.map((r) => (
            <Panel key={r.id} className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-bold">{r.clase.nombre}</h2>
                <p className="text-sm text-muted-foreground capitalize">{fechaLarga(r.clase.fecha)} · {r.clase.hora} · {r.clase.instructor}</p>
              </div>
              <AlertDialog>
                <AlertDialogTrigger asChild><Button variant="outline" disabled={cancelar.isPending}>Cancelar reserva</Button></AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>¿Cancelar {r.clase.nombre}?</AlertDialogTitle>
                    <AlertDialogDescription>Tu cupo quedará disponible para otros usuarios.</AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Volver</AlertDialogCancel>
                    <AlertDialogAction onClick={() => cancelar.mutate(r.id)}>Sí, cancelar</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </Panel>
          ))}
        </div>
      )}
    </AppShell>
  );
}
